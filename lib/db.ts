// Server only.
import { Pool } from 'pg';
import { type Db, SCHEMA } from './store';

let ready: Promise<Db> | undefined;

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  let db: Db;
  if (url) {
    const pool = new Pool({ connectionString: url, max: 3 });
    pool.on('error', (err) => console.error('Database connection dropped:', err.message));
    db = { query: (sql, params) => pool.query(sql, params) as never, exec: (sql) => pool.query(sql) };
  } else if (process.env.VERCEL) {
    throw new Error('DATABASE_URL is not set. Add a Postgres database in the Vercel Storage tab and redeploy.');
  } else {
    // Local development without a database server: data is kept in .data/
    const { PGlite } = await import('@electric-sql/pglite');
    db = new PGlite('.data') as unknown as Db;
  }
  await db.exec(SCHEMA);
  return db;
}

export function getDb(): Promise<Db> {
  ready ??= connect().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
}
