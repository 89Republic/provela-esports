import { TOURNAMENTS } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query, toDate, toIsoString } from '@/lib/db';
import type {
  Tournament,
  TournamentParticipant,
  TournamentScheduleItem,
  TournamentStandingsEntry,
} from '@/lib/types';

export const FCX_COLLECTION = 'fcx';
const LEGACY_TOURNAMENTS_TABLE = 'tournaments';

const FCX_STATUSES = ['upcoming', 'active', 'past'] as const;

export interface FcxDocument extends Tournament {
  createdAt: Date;
  updatedAt: Date;
  /** When true, skip auto-expiring to `past` after endDate. Set if an admin saves a non-past status on an already-ended event. */
  statusManuallySet?: boolean;
}

export type FcxInsert = FcxDocument;

interface FcxRow extends Record<string, unknown> {
  _id: string;
  id: string;
  name: string;
  game: string;
  division: string | null;
  status: string | null;
  overview: string | null;
  format: string | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  prizePool: string | null;
  registrationOpen: boolean | null;
  capacity: number | null;
  image: string | null;
  participants: unknown;
  standings: unknown;
  schedule: unknown;
  results: unknown;
  statusManuallySet?: boolean | null;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
}

function normalizeStatus(value: unknown): Tournament['status'] {
  if (typeof value === 'string' && FCX_STATUSES.includes(value as Tournament['status'])) {
    return value as Tournament['status'];
  }
  return 'upcoming';
}

export function isFcxEndDatePast(endDate: string, now = new Date()): boolean {
  if (!endDate.trim()) return false;
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return false;
  return end.getTime() < now.getTime();
}

function resolveManualStatusFlag(status: Tournament['status'], endDate: string): boolean {
  return isFcxEndDatePast(endDate) && status !== 'past';
}

function applyAutoPastStatus(event: Tournament, statusManuallySet: boolean): Tournament {
  if (statusManuallySet || !isFcxEndDatePast(event.endDate) || event.status === 'past') {
    return event;
  }
  return { ...event, status: 'past' };
}

function normalizeParticipant(candidate: Partial<TournamentParticipant>): TournamentParticipant {
  return {
    id: candidate.id?.trim() ?? '',
    name: candidate.name?.trim() ?? '',
    type: candidate.type === 'player' ? 'player' : 'team',
    record: candidate.record?.trim() || undefined,
  };
}

function normalizeStanding(candidate: Partial<TournamentStandingsEntry>): TournamentStandingsEntry {
  return {
    rank: typeof candidate.rank === 'number' ? candidate.rank : 0,
    name: candidate.name?.trim() ?? '',
    played: typeof candidate.played === 'number' ? candidate.played : 0,
    points: typeof candidate.points === 'number' ? candidate.points : 0,
  };
}

function normalizeScheduleItem(candidate: Partial<TournamentScheduleItem>): TournamentScheduleItem {
  return {
    id: candidate.id?.trim() ?? '',
    label: candidate.label?.trim() ?? '',
    stage: candidate.stage?.trim() ?? '',
    date: candidate.date?.trim() ?? '',
  };
}

function normalizeCapacity(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : undefined;
}

function toTimestampParam(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function normalizeFcxEvent(candidate: Partial<Tournament>): Tournament {
  return {
    id: typeof candidate.id === 'string' ? candidate.id.trim() : '',
    name: typeof candidate.name === 'string' ? candidate.name.trim() : '',
    game: typeof candidate.game === 'string' ? candidate.game.trim() : '',
    division: 'FCX',
    status: normalizeStatus(candidate.status),
    overview: typeof candidate.overview === 'string' ? candidate.overview.trim() : '',
    format: typeof candidate.format === 'string' ? candidate.format.trim() : '',
    startDate: toIsoString(candidate.startDate),
    endDate: toIsoString(candidate.endDate),
    prizePool: typeof candidate.prizePool === 'string' ? candidate.prizePool.trim() : '',
    registrationOpen: Boolean(candidate.registrationOpen),
    capacity: normalizeCapacity(candidate.capacity),
    image: typeof candidate.image === 'string' ? candidate.image.trim() : '',
    participants: Array.isArray(candidate.participants)
      ? candidate.participants.map(normalizeParticipant)
      : [],
    standings: Array.isArray(candidate.standings)
      ? candidate.standings.map(normalizeStanding)
      : [],
    schedule: Array.isArray(candidate.schedule)
      ? candidate.schedule.map(normalizeScheduleItem)
      : [],
    results: Array.isArray(candidate.results)
      ? candidate.results.map((line) => String(line).trim()).filter(Boolean)
      : [],
  };
}

export function toFcxEvent(row: FcxRow | (FcxDocument & { _id?: unknown })): Tournament {
  return normalizeFcxEvent({
    id: row.id,
    name: row.name,
    game: row.game,
    division: 'FCX',
    status: normalizeStatus(row.status),
    overview: row.overview ?? '',
    format: row.format ?? '',
    startDate: toIsoString(row.startDate),
    endDate: toIsoString(row.endDate),
    prizePool: row.prizePool ?? '',
    registrationOpen: Boolean(row.registrationOpen),
    capacity: normalizeCapacity(row.capacity),
    image: row.image ?? '',
    participants: Array.isArray(row.participants) ? (row.participants as TournamentParticipant[]) : [],
    standings: Array.isArray(row.standings) ? (row.standings as TournamentStandingsEntry[]) : [],
    schedule: Array.isArray(row.schedule) ? (row.schedule as TournamentScheduleItem[]) : [],
    results: Array.isArray(row.results) ? row.results.map(String) : [],
  });
}

async function insertFcxRow(
  event: Tournament,
  statusManuallySet: boolean,
  createdAt: Date,
  updatedAt: Date,
) {
  await query(
    `INSERT INTO fcx (
       _id, id, name, game, division, status, overview, format, "startDate", "endDate",
       "prizePool", "registrationOpen", capacity, image, participants, standings, schedule,
       results, "statusManuallySet", "createdAt", "updatedAt"
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
       $11, $12, $13, $14, $15::jsonb, $16::jsonb, $17::jsonb,
       $18::jsonb, $19, $20, $21
     )`,
    [
      generateObjectId(),
      event.id,
      event.name,
      event.game,
      event.division,
      event.status,
      event.overview,
      event.format,
      toTimestampParam(event.startDate),
      toTimestampParam(event.endDate),
      event.prizePool,
      event.registrationOpen,
      event.capacity ?? null,
      event.image,
      JSON.stringify(event.participants),
      JSON.stringify(event.standings),
      JSON.stringify(event.schedule),
      JSON.stringify(event.results),
      statusManuallySet,
      createdAt,
      updatedAt,
    ],
  );
}

async function migrateLegacyTournamentsTable() {
  const regCheck = await query<{ exists: boolean }>(
    `SELECT to_regclass($1) IS NOT NULL AS exists`,
    [`public.${LEGACY_TOURNAMENTS_TABLE}`],
  );
  if (!regCheck[0]?.exists) return;

  const legacyRows = await query<FcxRow>(
    `SELECT _id, id, name, game, division, status, overview, format, "startDate", "endDate",
            "prizePool", "registrationOpen", image, participants, standings, schedule, results,
            "createdAt", "updatedAt"
     FROM tournaments`,
  );
  if (legacyRows.length === 0) return;

  const now = new Date();
  for (const row of legacyRows) {
    try {
      await insertFcxRow(
        toFcxEvent(row),
        false,
        toDate(row.createdAt, now),
        toDate(row.updatedAt, now),
      );
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function ensureFcxSeeded() {
  const countRows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM fcx`,
  );
  if ((countRows[0]?.count ?? 0) > 0) return;

  await migrateLegacyTournamentsTable();

  const afterMigration = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM fcx`,
  );
  if ((afterMigration[0]?.count ?? 0) > 0) return;

  const now = new Date();
  for (const raw of TOURNAMENTS) {
    try {
      await insertFcxRow(normalizeFcxEvent(raw), false, now, now);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

async function expireEndedFcxEvents() {
  await query(
    `UPDATE fcx
     SET status = 'past',
         "updatedAt" = $1
     WHERE COALESCE("statusManuallySet", false) = false
       AND status IS DISTINCT FROM 'past'
       AND "endDate" IS NOT NULL
       AND "endDate" < NOW()`,
    [new Date()],
  );
}

const FCX_SELECT_COLUMNS = `
  _id, id, name, game, division, status, overview, format, "startDate", "endDate",
  "prizePool", "registrationOpen", capacity, image, participants, standings, schedule,
  results, "statusManuallySet", "createdAt", "updatedAt"
`;

export async function listFcx(): Promise<Tournament[]> {
  await ensureFcxSeeded();
  await expireEndedFcxEvents();
  const rows = await query<FcxRow>(
    `SELECT ${FCX_SELECT_COLUMNS}
     FROM fcx
     ORDER BY "startDate" DESC NULLS LAST`,
  );
  return rows.map(toFcxEvent);
}

export async function findFcxById(id: string): Promise<Tournament | null> {
  await ensureFcxSeeded();
  await expireEndedFcxEvents();
  const rows = await query<FcxRow>(
    `SELECT ${FCX_SELECT_COLUMNS}
     FROM fcx
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toFcxEvent(rows[0]) : null;
}

export async function createFcxEvent(input: Partial<Tournament>): Promise<Tournament> {
  const event = normalizeFcxEvent(input);
  if (!event.name || !event.game) {
    throw new Error('Name and game are required.');
  }

  if (!event.id) {
    event.id = `fcx-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM fcx WHERE id = $1 LIMIT 1`,
    [event.id],
  );
  if (existing.length > 0) {
    throw new Error('An FCX event with this ID already exists.');
  }

  const statusManuallySet = resolveManualStatusFlag(event.status, event.endDate);
  const resolved = applyAutoPastStatus(event, statusManuallySet);
  const now = new Date();

  try {
    await insertFcxRow(resolved, statusManuallySet, now, now);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('An FCX event with this ID already exists.');
    }
    throw error;
  }

  return resolved;
}

export async function updateFcxEvent(
  id: string,
  input: Partial<Tournament>,
): Promise<Tournament | null> {
  const existingRows = await query<FcxRow>(
    `SELECT ${FCX_SELECT_COLUMNS}
     FROM fcx
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeFcxEvent({ ...toFcxEvent(existingRows[0]), ...input, id });
  if (!merged.name || !merged.game) {
    throw new Error('Name and game are required.');
  }

  const statusManuallySet = resolveManualStatusFlag(merged.status, merged.endDate);
  const resolved = applyAutoPastStatus(merged, statusManuallySet);

  await query(
    `UPDATE fcx
     SET name = $2,
         game = $3,
         division = $4,
         status = $5,
         overview = $6,
         format = $7,
         "startDate" = $8,
         "endDate" = $9,
         "prizePool" = $10,
         "registrationOpen" = $11,
         capacity = $12,
         image = $13,
         participants = $14::jsonb,
         standings = $15::jsonb,
         schedule = $16::jsonb,
         results = $17::jsonb,
         "statusManuallySet" = $18,
         "updatedAt" = $19
     WHERE id = $1`,
    [
      id,
      resolved.name,
      resolved.game,
      resolved.division,
      resolved.status,
      resolved.overview,
      resolved.format,
      toTimestampParam(resolved.startDate),
      toTimestampParam(resolved.endDate),
      resolved.prizePool,
      resolved.registrationOpen,
      resolved.capacity ?? null,
      resolved.image,
      JSON.stringify(resolved.participants),
      JSON.stringify(resolved.standings),
      JSON.stringify(resolved.schedule),
      JSON.stringify(resolved.results),
      statusManuallySet,
      new Date(),
    ],
  );

  return resolved;
}

export async function deleteFcxById(id: string): Promise<Tournament | null> {
  const rows = await query<FcxRow>(
    `DELETE FROM fcx
     WHERE id = $1
     RETURNING ${FCX_SELECT_COLUMNS}`,
    [id],
  );
  return rows[0] ? toFcxEvent(rows[0]) : null;
}
