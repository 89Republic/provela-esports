import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';
import { BRAND_SOCIALS } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import type { SocialLink } from '@/lib/types';

export const BRAND_SOCIALS_COLLECTION = 'brandSocials';
export const BRAND_SOCIALS_DOC_ID = 'default';

const CONTENT_FILE_PATH = path.join(process.cwd(), 'data', 'site-content.override.json');

const SOCIAL_PLATFORMS = ['x', 'instagram', 'youtube', 'twitch', 'tiktok', 'discord', 'facebook'] as const;

export interface BrandSocialsDocument {
  id: string;
  links: SocialLink[];
  createdAt: Date;
  updatedAt: Date;
}

interface BrandSocialsRow extends Record<string, unknown> {
  _id: string;
  id: string;
  links: unknown;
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

function normalizeBrandSocials(links: unknown): SocialLink[] {
  if (!Array.isArray(links)) return [];
  return links
    .map((link) => normalizeSocialLink(link as Partial<SocialLink>))
    .filter((link): link is SocialLink => link !== null);
}

async function syncOverrideJsonBrandSocials(links: SocialLink[]) {
  try {
    const raw = await fs.readFile(CONTENT_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    parsed.brandSocials = links;
    await fs.writeFile(CONTENT_FILE_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
  } catch {
    // Override file is optional.
  }
}

export async function ensureBrandSocialsSeeded() {
  const existing = await query<{ id: string }>(
    `SELECT id FROM "brandSocials" WHERE id = $1 LIMIT 1`,
    [BRAND_SOCIALS_DOC_ID],
  );
  if (existing.length > 0) return;

  const now = new Date();
  const links = normalizeBrandSocials(BRAND_SOCIALS);

  try {
    await query(
      `INSERT INTO "brandSocials" (_id, id, links, "createdAt", "updatedAt")
       VALUES ($1, $2, $3::jsonb, $4, $5)`,
      [generateObjectId(), BRAND_SOCIALS_DOC_ID, JSON.stringify(links), now, now],
    );
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }
}

export async function listBrandSocials(): Promise<SocialLink[]> {
  noStore();
  await ensureBrandSocialsSeeded();
  const rows = await query<BrandSocialsRow>(
    `SELECT _id, id, links, "createdAt", "updatedAt"
     FROM "brandSocials"
     WHERE id = $1
     LIMIT 1`,
    [BRAND_SOCIALS_DOC_ID],
  );
  return rows[0] ? normalizeBrandSocials(rows[0].links) : normalizeBrandSocials(BRAND_SOCIALS);
}

export async function replaceBrandSocials(links: SocialLink[]): Promise<SocialLink[]> {
  const normalized = normalizeBrandSocials(links);
  await ensureBrandSocialsSeeded();

  const now = new Date();
  await query(
    `INSERT INTO "brandSocials" (_id, id, links, "createdAt", "updatedAt")
     VALUES ($1, $2, $3::jsonb, $4, $5)
     ON CONFLICT (id) DO UPDATE
     SET links = EXCLUDED.links,
         "updatedAt" = EXCLUDED."updatedAt"`,
    [generateObjectId(), BRAND_SOCIALS_DOC_ID, JSON.stringify(normalized), now, now],
  );

  await syncOverrideJsonBrandSocials(normalized);
  return normalized;
}

export async function resetBrandSocialsToDefaults(): Promise<SocialLink[]> {
  return replaceBrandSocials(normalizeBrandSocials(BRAND_SOCIALS));
}

export async function deleteBrandSocialLink(platform: string, url: string): Promise<SocialLink[]> {
  const trimmedUrl = url.trim();
  if (!trimmedUrl || !SOCIAL_PLATFORMS.includes(platform as SocialLink['platform'])) {
    throw new Error('Platform and URL are required.');
  }

  const current = await listBrandSocials();
  const next = current.filter(
    (link) => !(link.platform === platform && link.url === trimmedUrl),
  );

  if (next.length === current.length) {
    throw new Error('Social link not found.');
  }

  return replaceBrandSocials(next);
}
