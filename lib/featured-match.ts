import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';
import { FEATURED_MATCH } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import type { FeaturedMatch } from '@/lib/types';

export const FEATURED_MATCH_COLLECTION = 'featuredMatch';
export const FEATURED_MATCH_DOC_ID = 'default';

const CONTENT_FILE_PATH = path.join(process.cwd(), 'data', 'site-content.override.json');

export interface FeaturedMatchDocument {
  id: string;
  match: FeaturedMatch;
  createdAt: Date;
  updatedAt: Date;
}

interface FeaturedMatchRow extends Record<string, unknown> {
  _id: string;
  id: string;
  match: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseEnabled(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 0 || value === '0' || value === 'false' || value === 'off') return false;
  if (value === 1 || value === '1' || value === 'true' || value === 'on') return true;
  return fallback;
}

export function normalizeFeaturedMatch(candidate: unknown): FeaturedMatch {
  const source = candidate && typeof candidate === 'object' ? (candidate as Partial<FeaturedMatch>) : {};
  const fallback = FEATURED_MATCH;

  return {
    teamA: asString(source.teamA) || fallback.teamA,
    teamB: asString(source.teamB) || fallback.teamB,
    division: asString(source.division) || fallback.division,
    when: asString(source.when) || fallback.when,
    streamUrl: asString(source.streamUrl) || fallback.streamUrl,
    enabled: parseEnabled(source.enabled, fallback.enabled),
  };
}

function matchFromRow(row: FeaturedMatchRow | undefined): FeaturedMatch {
  if (!row) return normalizeFeaturedMatch(FEATURED_MATCH);
  if (row.match && typeof row.match === 'object') {
    return normalizeFeaturedMatch(row.match);
  }
  return normalizeFeaturedMatch(row);
}

function validateFeaturedMatch(input: Partial<FeaturedMatch>, fallbackEnabled = true): FeaturedMatch {
  const teamA = asString(input.teamA);
  const teamB = asString(input.teamB);
  const division = asString(input.division);
  const when = asString(input.when);
  const streamUrl = asString(input.streamUrl);

  if (!teamA || !teamB || !division || !when || !streamUrl) {
    throw new Error('Team A, Team B, division, when, and stream URL are required.');
  }

  return {
    teamA,
    teamB,
    division,
    when,
    streamUrl,
    enabled: parseEnabled(input.enabled, fallbackEnabled),
  };
}

async function syncOverrideJsonFeaturedMatch(match: FeaturedMatch) {
  try {
    const raw = await fs.readFile(CONTENT_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    parsed.featuredMatch = match;
    await fs.writeFile(CONTENT_FILE_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
  } catch {
    // Override file is optional.
  }
}

export async function ensureFeaturedMatchSeeded() {
  const existing = await query<{ id: string }>(
    `SELECT id FROM "featuredMatch" WHERE id = $1 LIMIT 1`,
    [FEATURED_MATCH_DOC_ID],
  );
  if (existing.length > 0) return;

  const now = new Date();
  try {
    await query(
      `INSERT INTO "featuredMatch" (_id, id, match, "createdAt", "updatedAt")
       VALUES ($1, $2, $3::jsonb, $4, $5)`,
      [
        generateObjectId(),
        FEATURED_MATCH_DOC_ID,
        JSON.stringify(normalizeFeaturedMatch(FEATURED_MATCH)),
        now,
        now,
      ],
    );
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }
}

export async function getFeaturedMatch(): Promise<FeaturedMatch> {
  noStore();
  await ensureFeaturedMatchSeeded();
  const rows = await query<FeaturedMatchRow>(
    `SELECT _id, id, match, "createdAt", "updatedAt"
     FROM "featuredMatch"
     WHERE id = $1
     LIMIT 1`,
    [FEATURED_MATCH_DOC_ID],
  );
  return matchFromRow(rows[0]);
}

export async function saveFeaturedMatch(input: Partial<FeaturedMatch>): Promise<FeaturedMatch> {
  const current = await getFeaturedMatch();
  const match = validateFeaturedMatch({ ...current, ...input }, current.enabled);
  await ensureFeaturedMatchSeeded();

  const now = new Date();
  await query(
    `INSERT INTO "featuredMatch" (_id, id, match, "createdAt", "updatedAt")
     VALUES ($1, $2, $3::jsonb, $4, $5)
     ON CONFLICT (id) DO UPDATE
     SET match = EXCLUDED.match,
         "updatedAt" = EXCLUDED."updatedAt"`,
    [generateObjectId(), FEATURED_MATCH_DOC_ID, JSON.stringify(match), now, now],
  );

  await syncOverrideJsonFeaturedMatch(match);
  return match;
}

export async function setFeaturedMatchEnabled(enabled: boolean): Promise<FeaturedMatch> {
  const current = await getFeaturedMatch();
  return saveFeaturedMatch({ ...current, enabled });
}

export async function resetFeaturedMatchToDefaults(): Promise<FeaturedMatch> {
  return saveFeaturedMatch(normalizeFeaturedMatch(FEATURED_MATCH));
}
