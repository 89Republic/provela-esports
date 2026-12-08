const { neon } = require('@neondatabase/serverless');

async function testConnection() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    console.error('❌ DATABASE_URL not set (try: node --env-file=.env test-db.js)');
    process.exit(1);
  }

  const sql = neon(uri);
  try {
    console.log('Connecting to Neon PostgreSQL...');
    const ping = await sql`SELECT 1 AS ok, current_database() AS database`;
    console.log('✅ Connected successfully!', ping[0]);

    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name ASC
    `;
    console.log('✅ Tables:', tables.map((t) => t.table_name));
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
