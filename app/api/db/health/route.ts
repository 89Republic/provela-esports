import { NextResponse } from 'next/server';
import { getDatabaseName, query } from '@/lib/db';

export async function GET() {
  try {
    await query(`SELECT 1 AS ok`);

    const dbRows = await query<{ database: string }>(`SELECT current_database() AS database`);
    const tableRows = await query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
       ORDER BY table_name ASC`,
    );

    return NextResponse.json({
      ok: true,
      database: dbRows[0]?.database ?? getDatabaseName(),
      tables: tableRows.map((row) => row.table_name),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'PostgreSQL connection failed.',
      },
      { status: 500 },
    );
  }
}
