import { promises as fs } from 'fs';
import path from 'path';
import { SPONSORS } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import type { Sponsor } from '@/lib/types';

export const SPONSORS_COLLECTION = 'sponsors';

const CONTENT_FILE_PATH = path.join(process.cwd(), 'data', 'site-content.override.json');

export interface SponsorDocument extends Sponsor {
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export type SponsorInsert = SponsorDocument;

interface SponsorRow extends Record<string, unknown> {
  _id: string;
  id: string;
  name: string;
  logo: string | null;
  sortOrder: number;
  description: string | null;
  website: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function normalizeSponsor(candidate: Partial<Sponsor>): Sponsor {
  return {
    id: typeof candidate.id === 'string' ? candidate.id.trim() : '',
    name: typeof candidate.name === 'string' ? candidate.name.trim() : '',
    logo: typeof candidate.logo === 'string' ? candidate.logo.trim() : '',
    website: typeof candidate.website === 'string' ? candidate.website.trim() : '',
    description: typeof candidate.description === 'string' ? candidate.description.trim() : '',
  };
}

export function toSponsor(row: SponsorRow | (SponsorDocument & { _id?: unknown })): Sponsor {
  return normalizeSponsor({
    id: row.id,
    name: row.name,
    logo: row.logo ?? '',
    website: row.website ?? '',
    description: row.description ?? '',
  });
}

async function getSeedSponsors(): Promise<Sponsor[]> {
  try {
    const raw = await fs.readFile(CONTENT_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as { sponsors?: Partial<Sponsor>[] };
    if (Array.isArray(parsed.sponsors) && parsed.sponsors.length > 0) {
      return parsed.sponsors.map((sponsor, index) =>
        normalizeSponsor({
          ...sponsor,
          id: sponsor.id?.trim() || `sponsor-${index}`,
        }),
      );
    }
  } catch {
    // Fall back to bundled defaults.
  }

  return SPONSORS;
}

async function insertSponsorRow(
  sponsor: Sponsor,
  sortOrder: number,
  createdAt: Date,
  updatedAt: Date,
) {
  await query(
    `INSERT INTO sponsors (
       _id, id, name, logo, "sortOrder", description, website, "createdAt", "updatedAt"
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      generateObjectId(),
      sponsor.id,
      sponsor.name,
      sponsor.logo,
      sortOrder,
      sponsor.description ?? '',
      sponsor.website ?? '',
      createdAt,
      updatedAt,
    ],
  );
}

export async function ensureSponsorsSeeded() {
  const countRows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM sponsors`,
  );
  if ((countRows[0]?.count ?? 0) > 0) return;

  const seedSponsors = await getSeedSponsors();
  const now = new Date();

  for (let index = 0; index < seedSponsors.length; index += 1) {
    try {
      await insertSponsorRow(normalizeSponsor(seedSponsors[index]), index, now, now);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function listSponsors(): Promise<Sponsor[]> {
  await ensureSponsorsSeeded();
  const rows = await query<SponsorRow>(
    `SELECT _id, id, name, logo, "sortOrder", description, website, "createdAt", "updatedAt"
     FROM sponsors
     ORDER BY "sortOrder" ASC, "createdAt" ASC`,
  );
  return rows.map(toSponsor);
}

export async function findSponsorById(id: string): Promise<Sponsor | null> {
  await ensureSponsorsSeeded();
  const rows = await query<SponsorRow>(
    `SELECT _id, id, name, logo, "sortOrder", description, website, "createdAt", "updatedAt"
     FROM sponsors
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toSponsor(rows[0]) : null;
}

async function nextSortOrder(): Promise<number> {
  const rows = await query<{ maxOrder: number | null }>(
    `SELECT MAX("sortOrder") AS "maxOrder" FROM sponsors`,
  );
  return (rows[0]?.maxOrder ?? -1) + 1;
}

export async function createSponsor(input: Partial<Sponsor>): Promise<Sponsor> {
  const sponsor = normalizeSponsor(input);
  if (!sponsor.name || !sponsor.logo) {
    throw new Error('Name and logo are required.');
  }

  if (!sponsor.id) {
    sponsor.id = `sponsor-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM sponsors WHERE id = $1 LIMIT 1`,
    [sponsor.id],
  );
  if (existing.length > 0) {
    throw new Error('A sponsor with this ID already exists.');
  }

  const now = new Date();
  const sortOrder = await nextSortOrder();
  try {
    await insertSponsorRow(sponsor, sortOrder, now, now);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('A sponsor with this ID already exists.');
    }
    throw error;
  }

  return sponsor;
}

export async function updateSponsor(id: string, input: Partial<Sponsor>): Promise<Sponsor | null> {
  const existingRows = await query<SponsorRow>(
    `SELECT _id, id, name, logo, "sortOrder", description, website, "createdAt", "updatedAt"
     FROM sponsors
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeSponsor({ ...toSponsor(existingRows[0]), ...input, id });
  if (!merged.name || !merged.logo) {
    throw new Error('Name and logo are required.');
  }

  await query(
    `UPDATE sponsors
     SET name = $2,
         logo = $3,
         description = $4,
         website = $5,
         "updatedAt" = $6
     WHERE id = $1`,
    [
      id,
      merged.name,
      merged.logo,
      merged.description ?? '',
      merged.website ?? '',
      new Date(),
    ],
  );
  return merged;
}

export async function deleteSponsorById(id: string): Promise<Sponsor | null> {
  const rows = await query<SponsorRow>(
    `DELETE FROM sponsors
     WHERE id = $1
     RETURNING _id, id, name, logo, "sortOrder", description, website, "createdAt", "updatedAt"`,
    [id],
  );
  return rows[0] ? toSponsor(rows[0]) : null;
}
