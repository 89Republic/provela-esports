import { MANAGEMENT } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query, toDate } from '@/lib/db';
import type { ManagementMember, SocialLink } from '@/lib/types';

export const MANAGEMENT_COLLECTION = 'management';

const SOCIAL_PLATFORMS = ['x', 'instagram', 'youtube', 'twitch', 'tiktok', 'discord', 'facebook'] as const;

export interface ManagementDocument extends ManagementMember {
  createdAt: Date;
  updatedAt: Date;
}

export type ManagementInsert = ManagementDocument;

interface ManagementRow extends Record<string, unknown> {
  _id: string;
  id: string;
  name: string;
  role: string | null;
  photo: string | null;
  bio: string | null;
  socialLinks: unknown;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function normalizeSocialLink(candidate: Partial<SocialLink>): SocialLink | null {
  const platform = candidate.platform;
  const url = candidate.url?.trim() ?? '';
  if (!url || typeof platform !== 'string' || !SOCIAL_PLATFORMS.includes(platform as SocialLink['platform'])) {
    return null;
  }
  return { platform: platform as SocialLink['platform'], url };
}

function normalizeMember(candidate: Partial<ManagementMember>): ManagementMember {
  const order = Number(candidate.order);
  return {
    id: candidate.id?.trim() ?? '',
    name: candidate.name?.trim() ?? '',
    role: candidate.role?.trim() ?? '',
    photo: candidate.photo?.trim() ?? '',
    bio: candidate.bio?.trim() ?? '',
    socialLinks: Array.isArray(candidate.socialLinks)
      ? candidate.socialLinks.map(normalizeSocialLink).filter((link): link is SocialLink => link !== null)
      : [],
    order: Number.isFinite(order) ? order : 0,
  };
}

export function toManagementMember(row: ManagementRow | (ManagementDocument & { _id?: unknown })): ManagementMember {
  return normalizeMember({
    id: row.id,
    name: row.name,
    role: row.role ?? '',
    photo: row.photo ?? '',
    bio: row.bio ?? '',
    socialLinks: Array.isArray(row.socialLinks) ? (row.socialLinks as SocialLink[]) : [],
    order: typeof row.order === 'number' ? row.order : Number(row.order ?? 0),
  });
}

/**
 * Seeds the placeholder team only when the table didn't exist yet, so an
 * admin who deletes every placeholder doesn't see them come back.
 */
export async function ensureManagementSeeded() {
  const check = await query<{ exists: boolean }>(
    `SELECT to_regclass('public.management') IS NOT NULL AS exists`,
  );
  if (check[0]?.exists) return;

  const now = new Date();
  for (const raw of MANAGEMENT) {
    const member = normalizeMember(raw);
    try {
      await query(
        `INSERT INTO management (_id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10)`,
        [
          generateObjectId(),
          member.id,
          member.name,
          member.role,
          member.photo,
          member.bio,
          JSON.stringify(member.socialLinks),
          member.order,
          now,
          now,
        ],
      );
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function listManagement(): Promise<ManagementMember[]> {
  await ensureManagementSeeded();
  const rows = await query<ManagementRow>(
    `SELECT _id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt"
     FROM management
     ORDER BY "order" ASC, "createdAt" ASC`,
  );
  return rows.map(toManagementMember);
}

export async function findManagementMemberById(id: string): Promise<ManagementMember | null> {
  await ensureManagementSeeded();
  const rows = await query<ManagementRow>(
    `SELECT _id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt"
     FROM management
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toManagementMember(rows[0]) : null;
}

export async function createManagementMember(input: Partial<ManagementMember>): Promise<ManagementMember> {
  const member = normalizeMember(input);
  if (!member.name || !member.role) {
    throw new Error('Name and role are required.');
  }

  if (!member.id) {
    member.id = `mgmt-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM management WHERE id = $1 LIMIT 1`,
    [member.id],
  );
  if (existing.length > 0) {
    throw new Error('A management member with this ID already exists.');
  }

  const now = toDate(new Date());
  try {
    await query(
      `INSERT INTO management (_id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10)`,
      [
        generateObjectId(),
        member.id,
        member.name,
        member.role,
        member.photo,
        member.bio,
        JSON.stringify(member.socialLinks),
        member.order,
        now,
        now,
      ],
    );
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('A management member with this ID already exists.');
    }
    throw error;
  }

  return member;
}

export async function updateManagementMember(
  id: string,
  input: Partial<ManagementMember>,
): Promise<ManagementMember | null> {
  const existingRows = await query<ManagementRow>(
    `SELECT _id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt"
     FROM management
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeMember({ ...toManagementMember(existingRows[0]), ...input, id });
  if (!merged.name || !merged.role) {
    throw new Error('Name and role are required.');
  }

  await query(
    `UPDATE management
     SET name = $2,
         role = $3,
         photo = $4,
         bio = $5,
         "socialLinks" = $6::jsonb,
         "order" = $7,
         "updatedAt" = $8
     WHERE id = $1`,
    [
      id,
      merged.name,
      merged.role,
      merged.photo,
      merged.bio,
      JSON.stringify(merged.socialLinks),
      merged.order,
      new Date(),
    ],
  );
  return merged;
}

export async function deleteManagementMemberById(id: string): Promise<ManagementMember | null> {
  const rows = await query<ManagementRow>(
    `DELETE FROM management
     WHERE id = $1
     RETURNING _id, id, name, role, photo, bio, "socialLinks", "order", "createdAt", "updatedAt"`,
    [id],
  );
  return rows[0] ? toManagementMember(rows[0]) : null;
}
