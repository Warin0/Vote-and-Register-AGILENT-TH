// Server only.
import { Pool } from 'pg';
import { findDatabaseUrl } from './database-url';
import { type Db, SCHEMA, UserError } from './store';

let ready: Promise<Db> | undefined;

async function connect(): Promise<Db> {
  const url = findDatabaseUrl(process.env);
  if (!url && process.env.NODE_ENV === 'production') {
    throw new UserError('No database is connected. In Vercel: Storage > connect a Neon Postgres database, then Redeploy.', 503);
  }
  try {
    let db: Db;
    if (url) {
      const pool = new Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 8000 });
      pool.on('error', (err) => console.error('Database connection dropped:', err.message));
      db = { query: (sql, params) => pool.query(sql, params) as never, exec: (sql) => pool.query(sql) };
    } else {
      // Local development without a database server: data is kept in .data/
      const { PGlite } = await import('@electric-sql/pglite');
      db = new PGlite('.data') as unknown as Db;
    }
    await db.exec(SCHEMA);
    return db;
  } catch (err) {
    console.error('Database setup failed:', err);
    // Only the short error code is shown: full messages can contain the server address.
    const code = (err as { code?: string }).code;
    throw new UserError(`The database is connected but not responding${code ? ` (${code})` : ''}. Check the Vercel logs.`, 503);
  }
}

export function getDb(): Promise<Db> {
  ready ??= connect().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
}
