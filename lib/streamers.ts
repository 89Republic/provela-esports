import { STREAMERS } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import { STREAMER_PLATFORMS, type SocialLink, type Streamer } from '@/lib/types';

export const STREAMERS_COLLECTION = 'streamers';

const STREAMER_STATUSES = ['live', 'offline'] as const;
const SOCIAL_PLATFORMS = ['x', 'instagram', 'youtube', 'twitch', 'tiktok', 'discord', 'facebook'] as const;

export interface StreamerDocument extends Streamer {
  createdAt: Date;
  updatedAt: Date;
}

export type StreamerInsert = StreamerDocument;

interface StreamerRow extends Record<string, unknown> {
  _id: string;
  id: string;
  name: string;
  game: string | null;
  avatar: string | null;
  status: string | null;
  platform: string | null;
  followers: number;
  bio: string | null;
  embedUrl: string | null;
  liveUrl: string | null;
  socialLinks: unknown;
  highlights: unknown;
  schedule: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function normalizeStatus(value: unknown): Streamer['status'] {
  if (typeof value === 'string' && STREAMER_STATUSES.includes(value as Streamer['status'])) {
    return value as Streamer['status'];
  }
  return 'offline';
}

function normalizePlatform(value: unknown): Streamer['platform'] {
  if (typeof value === 'string' && STREAMER_PLATFORMS.includes(value as Streamer['platform'])) {
    return value as Streamer['platform'];
  }
  return 'youtube';
}

function normalizeSocialLink(candidate: Partial<SocialLink>): SocialLink | null {
  const platform = candidate.platform;
  const url = candidate.url?.trim() ?? '';
  if (!url || typeof platform !== 'string' || !SOCIAL_PLATFORMS.includes(platform as SocialLink['platform'])) {
    return null;
  }
  return { platform: platform as SocialLink['platform'], url };
}

function normalizeStreamer(candidate: Partial<Streamer>): Streamer {
  return {
    id: typeof candidate.id === 'string' ? candidate.id.trim() : '',
    name: typeof candidate.name === 'string' ? candidate.name.trim() : '',
    game: typeof candidate.game === 'string' ? candidate.game.trim() : '',
    avatar: typeof candidate.avatar === 'string' ? candidate.avatar.trim() : '',
    status: normalizeStatus(candidate.status),
    platform: normalizePlatform(candidate.platform),
    followers: typeof candidate.followers === 'number' ? candidate.followers : 0,
    bio: typeof candidate.bio === 'string' ? candidate.bio.trim() : '',
    embedUrl: typeof candidate.embedUrl === 'string' ? candidate.embedUrl.trim() : '',
    liveUrl: typeof candidate.liveUrl === 'string' ? candidate.liveUrl.trim() : '',
    socialLinks: Array.isArray(candidate.socialLinks)
      ? candidate.socialLinks.map(normalizeSocialLink).filter((link): link is SocialLink => link !== null)
      : [],
    highlights: Array.isArray(candidate.highlights)
      ? candidate.highlights.map((line) => String(line).trim()).filter(Boolean)
      : [],
    schedule: Array.isArray(candidate.schedule)
      ? candidate.schedule.map((line) => String(line).trim()).filter(Boolean)
      : [],
  };
}

export function toStreamer(row: StreamerRow | (StreamerDocument & { _id?: unknown })): Streamer {
  return normalizeStreamer({
    id: row.id,
    name: row.name,
    game: row.game ?? '',
    avatar: row.avatar ?? '',
    status: normalizeStatus(row.status),
    platform: normalizePlatform(row.platform),
    followers: typeof row.followers === 'number' ? row.followers : Number(row.followers ?? 0),
    bio: row.bio ?? '',
    embedUrl: row.embedUrl ?? '',
    liveUrl: row.liveUrl ?? '',
    socialLinks: Array.isArray(row.socialLinks) ? (row.socialLinks as SocialLink[]) : [],
    highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
    schedule: Array.isArray(row.schedule) ? row.schedule.map(String) : [],
  });
}

async function insertStreamerRow(streamer: Streamer, createdAt: Date, updatedAt: Date) {
  await query(
    `INSERT INTO streamers (
       _id, id, name, game, avatar, status, platform, followers, bio, "embedUrl", "liveUrl",
       "socialLinks", highlights, schedule, "createdAt", "updatedAt"
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
       $12::jsonb, $13::jsonb, $14::jsonb, $15, $16
     )`,
    [
      generateObjectId(),
      streamer.id,
      streamer.name,
      streamer.game,
      streamer.avatar,
      streamer.status,
      streamer.platform,
      streamer.followers,
      streamer.bio,
      streamer.embedUrl,
      streamer.liveUrl,
      JSON.stringify(streamer.socialLinks),
      JSON.stringify(streamer.highlights),
      JSON.stringify(streamer.schedule),
      createdAt,
      updatedAt,
    ],
  );
}

export async function ensureStreamersSeeded() {
  const countRows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM streamers`,
  );
  if ((countRows[0]?.count ?? 0) > 0) return;

  const now = new Date();
  for (const raw of STREAMERS) {
    try {
      await insertStreamerRow(normalizeStreamer(raw), now, now);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function listStreamers(): Promise<Streamer[]> {
  await ensureStreamersSeeded();
  const rows = await query<StreamerRow>(
    `SELECT _id, id, name, game, avatar, status, platform, followers, bio, "embedUrl", "liveUrl",
            "socialLinks", highlights, schedule, "createdAt", "updatedAt"
     FROM streamers
     ORDER BY name ASC`,
  );
  return rows.map(toStreamer);
}

export async function findStreamerById(id: string): Promise<Streamer | null> {
  await ensureStreamersSeeded();
  const rows = await query<StreamerRow>(
    `SELECT _id, id, name, game, avatar, status, platform, followers, bio, "embedUrl", "liveUrl",
            "socialLinks", highlights, schedule, "createdAt", "updatedAt"
     FROM streamers
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toStreamer(rows[0]) : null;
}

export async function createStreamer(input: Partial<Streamer>): Promise<Streamer> {
  const streamer = normalizeStreamer(input);
  if (!streamer.name || !streamer.liveUrl) {
    throw new Error('Name and live URL are required.');
  }

  if (!streamer.id) {
    streamer.id = `str-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM streamers WHERE id = $1 LIMIT 1`,
    [streamer.id],
  );
  if (existing.length > 0) {
    throw new Error('A streamer with this ID already exists.');
  }

  const now = new Date();
  try {
    await insertStreamerRow(streamer, now, now);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('A streamer with this ID already exists.');
    }
    throw error;
  }

  return streamer;
}

export async function updateStreamer(
  id: string,
  input: Partial<Streamer>,
): Promise<Streamer | null> {
  const existingRows = await query<StreamerRow>(
    `SELECT _id, id, name, game, avatar, status, platform, followers, bio, "embedUrl", "liveUrl",
            "socialLinks", highlights, schedule, "createdAt", "updatedAt"
     FROM streamers
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeStreamer({ ...toStreamer(existingRows[0]), ...input, id });
  if (!merged.name || !merged.liveUrl) {
    throw new Error('Name and live URL are required.');
  }

  await query(
    `UPDATE streamers
     SET name = $2,
         game = $3,
         avatar = $4,
         status = $5,
         platform = $6,
         followers = $7,
         bio = $8,
         "embedUrl" = $9,
         "liveUrl" = $10,
         "socialLinks" = $11::jsonb,
         highlights = $12::jsonb,
         schedule = $13::jsonb,
         "updatedAt" = $14
     WHERE id = $1`,
    [
      id,
      merged.name,
      merged.game,
      merged.avatar,
      merged.status,
      merged.platform,
      merged.followers,
      merged.bio,
      merged.embedUrl,
      merged.liveUrl,
      JSON.stringify(merged.socialLinks),
      JSON.stringify(merged.highlights),
      JSON.stringify(merged.schedule),
      new Date(),
    ],
  );
  return merged;
}

export async function deleteStreamerById(id: string): Promise<Streamer | null> {
  const rows = await query<StreamerRow>(
    `DELETE FROM streamers
     WHERE id = $1
     RETURNING _id, id, name, game, avatar, status, platform, followers, bio, "embedUrl", "liveUrl",
               "socialLinks", highlights, schedule, "createdAt", "updatedAt"`,
    [id],
  );
  return rows[0] ? toStreamer(rows[0]) : null;
}
