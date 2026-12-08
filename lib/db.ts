import { randomBytes } from 'crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

declare global {
  // eslint-disable-next-line no-var
  var _neonSql: NeonQueryFunction<false, false> | undefined;
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Missing DATABASE_URL in environment variables.');
  }
  return url;
}

let sqlClient: NeonQueryFunction<false, false> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  if (sqlClient) {
    return sqlClient;
  }

  const url = getDatabaseUrl();

  if (process.env.NODE_ENV === 'development') {
    if (!global._neonSql) {
      global._neonSql = neon(url);
    }
    sqlClient = global._neonSql;
  } else {
    sqlClient = neon(url);
  }

  return sqlClient;
}

export async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const sql = getSql();
  const rows = await sql.query(text, params);
  return rows as T[];
}

export function generateObjectId(): string {
  return randomBytes(12).toString('hex');
}

export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object'
    && error !== null
    && 'code' in error
    && (error as { code?: string }).code === '23505'
  );
}

export function toDate(value: unknown, fallback = new Date()): Date {
  if (value instanceof Date) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return fallback;
}

export function toIsoString(value: unknown): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '';
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? trimmed : parsed.toISOString();
  }
  return '';
}

export function getDatabaseName(): string {
  const raw = process.env.DATABASE_URL;
  if (!raw) return 'neondb';
  try {
    const parsed = new URL(raw);
    const pathname = parsed.pathname.replace(/^\/+/, '');
    return pathname || 'neondb';
  } catch {
    return 'neondb';
  }
}
