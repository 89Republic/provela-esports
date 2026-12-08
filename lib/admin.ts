import { generateObjectId, query, toDate } from '@/lib/db';

export const ADMIN_TABLE = 'admin';

export interface AdminUser {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminPublic {
  _id: string;
  email: string;
  name: string;
  role: 'admin';
  createdAt: string;
}

export type AdminUserInsert = Omit<AdminUser, '_id'>;

interface AdminRow extends Record<string, unknown> {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function toAdminUser(row: AdminRow): AdminUser {
  return {
    _id: String(row._id),
    email: row.email,
    passwordHash: row.passwordHash,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'admin',
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

export function toAdminPublic(user: AdminUser): AdminPublic {
  return {
    _id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: toDate(user.createdAt).toISOString(),
  };
}

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  const rows = await query<AdminRow>(
    `SELECT _id, email, "passwordHash", name, role, "createdAt", "updatedAt"
     FROM admin
     WHERE email = $1
     LIMIT 1`,
    [email.trim().toLowerCase()],
  );
  return rows[0] ? toAdminUser(rows[0]) : null;
}

export async function findAdminById(id: string): Promise<AdminUser | null> {
  const trimmed = id.trim();
  if (!trimmed) return null;
  const rows = await query<AdminRow>(
    `SELECT _id, email, "passwordHash", name, role, "createdAt", "updatedAt"
     FROM admin
     WHERE _id = $1
     LIMIT 1`,
    [trimmed],
  );
  return rows[0] ? toAdminUser(rows[0]) : null;
}

export async function listAdmins(): Promise<AdminUser[]> {
  const rows = await query<AdminRow>(
    `SELECT _id, email, "passwordHash", name, role, "createdAt", "updatedAt"
     FROM admin
     ORDER BY "createdAt" ASC`,
  );
  return rows.map(toAdminUser);
}

export async function countAdmins(): Promise<number> {
  const rows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM admin`,
  );
  return rows[0]?.count ?? 0;
}

export async function createAdmin(input: {
  email: string;
  passwordHash: string;
  name: string;
  role?: 'admin';
}): Promise<AdminUser | null> {
  const id = generateObjectId();
  const now = new Date();
  const rows = await query<AdminRow>(
    `INSERT INTO admin (_id, email, "passwordHash", name, role, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING _id, email, "passwordHash", name, role, "createdAt", "updatedAt"`,
    [
      id,
      input.email.trim().toLowerCase(),
      input.passwordHash,
      input.name.trim(),
      input.role ?? 'admin',
      now,
      now,
    ],
  );
  return rows[0] ? toAdminUser(rows[0]) : null;
}

export async function deleteAdminById(id: string): Promise<AdminUser | null> {
  const trimmed = id.trim();
  if (!trimmed) return null;
  const rows = await query<AdminRow>(
    `DELETE FROM admin
     WHERE _id = $1
     RETURNING _id, email, "passwordHash", name, role, "createdAt", "updatedAt"`,
    [trimmed],
  );
  return rows[0] ? toAdminUser(rows[0]) : null;
}
