import { DIVISIONS } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import type {
  Division,
  DivisionAchievement,
  DivisionMediaItem,
  DivisionStaff,
  MatchScheduleItem,
  MatchScore,
  PlayerProfile,
  StaffMember,
} from '@/lib/types';

export const DIVISIONS_COLLECTION = 'divisions';

export interface DivisionDocument extends Division {
  createdAt: Date;
  updatedAt: Date;
}

export type DivisionInsert = DivisionDocument;

interface DivisionRow extends Record<string, unknown> {
  _id: string;
  id: string;
  name: string;
  game: string;
  tagline: string | null;
  description: string | null;
  icon: string | null;
  teams: number;
  players: number;
  featured: boolean;
  roster: unknown;
  achievements: unknown;
  media: unknown;
  schedule: unknown;
  staff: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** A staff entry needs a name; one without is dropped so the page never shows an empty tile. */
function normalizeStaffMember(candidate: unknown): StaffMember | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const { name, photo } = candidate as Partial<StaffMember>;
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName) return null;
  const trimmedPhoto = typeof photo === 'string' ? photo.trim() : '';
  return trimmedPhoto ? { name: trimmedName, photo: trimmedPhoto } : { name: trimmedName };
}

// Keys are only set when filled, so DB never stores nulls for empty roles.
function normalizeStaff(candidate: unknown): DivisionStaff {
  const source = candidate && typeof candidate === 'object' ? (candidate as DivisionStaff) : {};
  const staff: DivisionStaff = {};
  const headCoach = normalizeStaffMember(source.headCoach);
  const teamManager = normalizeStaffMember(source.teamManager);
  if (headCoach) staff.headCoach = headCoach;
  if (teamManager) staff.teamManager = teamManager;
  return staff;
}

function normalizeMatchScore(candidate: unknown): MatchScore | undefined {
  if (!candidate || typeof candidate !== 'object') return undefined;
  const { us, them } = candidate as Partial<MatchScore>;
  if (
    typeof us !== 'number'
    || typeof them !== 'number'
    || !Number.isFinite(us)
    || !Number.isFinite(them)
    || us < 0
    || them < 0
  ) {
    return undefined;
  }
  return { us: Math.trunc(us), them: Math.trunc(them) };
}

function normalizeScheduleItem(candidate: unknown, index: number): MatchScheduleItem | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const raw = candidate as Partial<MatchScheduleItem>;
  const opponent = typeof raw.opponent === 'string' ? raw.opponent.trim() : '';
  const competition = typeof raw.competition === 'string' ? raw.competition.trim() : '';
  const date = typeof raw.date === 'string' ? raw.date.trim() : '';
  const streamUrl = typeof raw.streamUrl === 'string' ? raw.streamUrl.trim() : '';
  if (!opponent && !competition && !date && !streamUrl) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `sch-${Date.now()}-${index}`;
  const score = normalizeMatchScore(raw.score);
  const status: MatchScheduleItem['status'] = raw.status === 'completed' || score ? 'completed' : 'upcoming';

  const item: MatchScheduleItem = { id, opponent, competition, date, status };
  if (score && status === 'completed') item.score = score;
  if (streamUrl) item.streamUrl = streamUrl;
  return item;
}

function normalizeSchedule(candidate: unknown): MatchScheduleItem[] {
  if (!Array.isArray(candidate)) return [];
  return candidate
    .map((item, index) => normalizeScheduleItem(item, index))
    .filter((item): item is MatchScheduleItem => item !== null);
}

function normalizeDivision(candidate: Partial<Division>): Division {
  return {
    id: typeof candidate.id === 'string' ? candidate.id.trim() : '',
    name: typeof candidate.name === 'string' ? candidate.name.trim() : '',
    game: typeof candidate.game === 'string' ? candidate.game.trim() : '',
    tagline: typeof candidate.tagline === 'string' ? candidate.tagline.trim() : '',
    description: typeof candidate.description === 'string' ? candidate.description.trim() : '',
    icon: typeof candidate.icon === 'string' ? candidate.icon.trim() : '',
    teams: typeof candidate.teams === 'number' ? candidate.teams : 1,
    players: typeof candidate.players === 'number' ? candidate.players : 0,
    featured: Boolean(candidate.featured),
    roster: Array.isArray(candidate.roster) ? candidate.roster : [],
    achievements: Array.isArray(candidate.achievements) ? candidate.achievements : [],
    media: Array.isArray(candidate.media) ? candidate.media : [],
    schedule: normalizeSchedule(candidate.schedule),
    staff: normalizeStaff(candidate.staff),
  };
}

export function toDivision(row: DivisionRow | (DivisionDocument & { _id?: unknown })): Division {
  return normalizeDivision({
    id: row.id,
    name: row.name,
    game: row.game,
    tagline: row.tagline ?? '',
    description: row.description ?? '',
    icon: row.icon ?? '',
    teams: typeof row.teams === 'number' ? row.teams : Number(row.teams ?? 1),
    players: typeof row.players === 'number' ? row.players : Number(row.players ?? 0),
    featured: Boolean(row.featured),
    roster: Array.isArray(row.roster) ? (row.roster as PlayerProfile[]) : [],
    achievements: Array.isArray(row.achievements) ? (row.achievements as DivisionAchievement[]) : [],
    media: Array.isArray(row.media) ? (row.media as DivisionMediaItem[]) : [],
    schedule: Array.isArray(row.schedule) ? (row.schedule as MatchScheduleItem[]) : [],
    staff: row.staff && typeof row.staff === 'object' ? (row.staff as DivisionStaff) : {},
  });
}

async function insertDivisionRow(division: Division, createdAt: Date, updatedAt: Date) {
  await query(
    `INSERT INTO divisions (
       _id, id, name, game, tagline, description, icon, teams, players, featured,
       roster, achievements, media, schedule, staff, "createdAt", "updatedAt"
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
       $11::jsonb, $12::jsonb, $13::jsonb, $14::jsonb, $15::jsonb, $16, $17
     )`,
    [
      generateObjectId(),
      division.id,
      division.name,
      division.game,
      division.tagline,
      division.description,
      division.icon,
      division.teams,
      division.players,
      Boolean(division.featured),
      JSON.stringify(division.roster),
      JSON.stringify(division.achievements),
      JSON.stringify(division.media),
      JSON.stringify(division.schedule),
      JSON.stringify(division.staff ?? {}),
      createdAt,
      updatedAt,
    ],
  );
}

export async function ensureDivisionsSeeded() {
  const countRows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM divisions`,
  );
  if ((countRows[0]?.count ?? 0) > 0) return;

  const now = new Date();
  for (const raw of DIVISIONS) {
    try {
      await insertDivisionRow(normalizeDivision(raw), now, now);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function listDivisions(): Promise<Division[]> {
  await ensureDivisionsSeeded();
  const rows = await query<DivisionRow>(
    `SELECT _id, id, name, game, tagline, description, icon, teams, players, featured,
            roster, achievements, media, schedule, staff, "createdAt", "updatedAt"
     FROM divisions
     ORDER BY name ASC`,
  );
  return rows.map(toDivision);
}

export async function findDivisionById(id: string): Promise<Division | null> {
  await ensureDivisionsSeeded();
  const rows = await query<DivisionRow>(
    `SELECT _id, id, name, game, tagline, description, icon, teams, players, featured,
            roster, achievements, media, schedule, staff, "createdAt", "updatedAt"
     FROM divisions
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toDivision(rows[0]) : null;
}

export async function createDivision(input: Partial<Division>): Promise<Division> {
  const division = normalizeDivision(input);
  if (!division.name || !division.game || !division.icon) {
    throw new Error('Name, game, and icon are required.');
  }

  if (!division.id) {
    division.id = `div-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM divisions WHERE id = $1 LIMIT 1`,
    [division.id],
  );
  if (existing.length > 0) {
    throw new Error('A division with this ID already exists.');
  }

  division.players = division.roster.length || division.players;
  const now = new Date();
  try {
    await insertDivisionRow(division, now, now);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('A division with this ID already exists.');
    }
    throw error;
  }

  return division;
}

export async function updateDivision(id: string, input: Partial<Division>): Promise<Division | null> {
  const existingRows = await query<DivisionRow>(
    `SELECT _id, id, name, game, tagline, description, icon, teams, players, featured,
            roster, achievements, media, schedule, staff, "createdAt", "updatedAt"
     FROM divisions
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeDivision({ ...toDivision(existingRows[0]), ...input, id });
  if (!merged.name || !merged.game || !merged.icon) {
    throw new Error('Name, game, and icon are required.');
  }

  merged.players = merged.roster.length || merged.players;

  await query(
    `UPDATE divisions
     SET name = $2,
         game = $3,
         tagline = $4,
         description = $5,
         icon = $6,
         teams = $7,
         players = $8,
         featured = $9,
         roster = $10::jsonb,
         achievements = $11::jsonb,
         media = $12::jsonb,
         schedule = $13::jsonb,
         staff = $14::jsonb,
         "updatedAt" = $15
     WHERE id = $1`,
    [
      id,
      merged.name,
      merged.game,
      merged.tagline,
      merged.description,
      merged.icon,
      merged.teams,
      merged.players,
      Boolean(merged.featured),
      JSON.stringify(merged.roster),
      JSON.stringify(merged.achievements),
      JSON.stringify(merged.media),
      JSON.stringify(merged.schedule),
      JSON.stringify(merged.staff ?? {}),
      new Date(),
    ],
  );
  return merged;
}

export async function deleteDivisionById(id: string): Promise<Division | null> {
  const rows = await query<DivisionRow>(
    `DELETE FROM divisions
     WHERE id = $1
     RETURNING _id, id, name, game, tagline, description, icon, teams, players, featured,
               roster, achievements, media, schedule, staff, "createdAt", "updatedAt"`,
    [id],
  );
  return rows[0] ? toDivision(rows[0]) : null;
}
