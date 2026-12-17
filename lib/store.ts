// All reads and writes. Takes any Postgres connection, so tests can use an in-memory one.
import type { PartyData } from './types.ts';

export type Db = {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
  exec(sql: string): Promise<unknown>;
};

export class UserError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const MAX_PHOTO_BYTES = 500_000;

// The advisory lock stops two cold starts creating the tables at the same moment.
export const SCHEMA = `
  SELECT pg_advisory_xact_lock(20261218);
  CREATE TABLE IF NOT EXISTS guests (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    character_name TEXT NOT NULL,
    photo BYTEA,
    photo_version INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS votes (
    voter_email TEXT PRIMARY KEY REFERENCES guests(email) ON DELETE CASCADE,
    guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );`;

const clean = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

function validEmail(v: unknown): string {
  const email = clean(v).toLowerCase();
  if (!/^[^@\s,;]+@agilent\.com$/.test(email)) throw new UserError('Please use your @agilent.com email.');
  return email;
}

/** Accepts the small JPEG the browser produces (base64), nothing else. */
export function decodePhoto(v: unknown): Buffer | null {
  if (!v) return null;
  const bytes = Buffer.from(String(v), 'base64');
  if (bytes.length > MAX_PHOTO_BYTES) throw new UserError('That photo is too large.', 413);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new UserError('The photo could not be read.');
  return bytes;
}

export async function getData(db: Db): Promise<PartyData> {
  const { rows } = await db.query<{ id: number; full_name: string; character_name: string; photo_version: number; score: number }>(
    `SELECT g.id, g.full_name, g.character_name, g.photo_version, count(v.voter_email)::int AS score
     FROM guests g LEFT JOIN votes v ON v.guest_id = g.id GROUP BY g.id`,
  );
  const candidates = rows.map((r) => ({
    id: String(r.id),
    characterName: r.character_name,
    fullName: r.full_name,
    photoUrl: r.photo_version ? `/api/photo/${r.id}?v=${r.photo_version}` : '',
    score: r.score,
    rank: 0,
  }));
  candidates.sort((a, b) => b.score - a.score || a.characterName.localeCompare(b.characterName) || a.fullName.localeCompare(b.fullName));
  // Tied scores share a rank (1, 1, 3, ...).
  candidates.forEach((c, i) => {
    c.rank = i > 0 && candidates[i - 1].score === c.score ? candidates[i - 1].rank : i + 1;
  });
  return { candidates, totalRegistered: candidates.length, totalVotes: candidates.reduce((n, c) => n + c.score, 0) };
}

export async function register(db: Db, input: Record<string, unknown>) {
  const email = validEmail(input.email);
  const fullName = clean(input.fullName);
  const character = clean(input.characterName);
  if (!fullName || !character) throw new UserError('Full name and character name are required.');
  const photo = decodePhoto(input.photo);

  const added = await db.query(
    `INSERT INTO guests (email, full_name, character_name, photo, photo_version) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [email, fullName, character, photo, photo ? 1 : 0],
  );
  if (added.rows.length) return { photoAdded: false };

  // Already registered (for example imported): a first photo may be added, nothing is overwritten.
  if (photo) {
    const updated = await db.query(
      'UPDATE guests SET photo = $2, photo_version = 1 WHERE email = $1 AND photo IS NULL RETURNING id',
      [email, photo],
    );
    if (updated.rows.length) return { photoAdded: true };
  }
  throw new UserError('This email is already registered. Ask the organiser if you need a change.', 409);
}

export async function check(db: Db, input: Record<string, unknown>) {
  const email = validEmail(input.email);
  const { rows } = await db.query<{ voted: boolean }>(
    'SELECT EXISTS (SELECT 1 FROM votes WHERE voter_email = g.email) AS voted FROM guests g WHERE email = $1',
    [email],
  );
  if (!rows.length) throw new UserError('This email is not registered for the party. Register first.', 403);
  return { hasVoted: rows[0].voted };
}

export async function vote(db: Db, input: Record<string, unknown>) {
  if ((await check(db, input)).hasVoted) throw new UserError('This email has already voted.', 409);
  const id = Number(input.choice);
  const found = Number.isInteger(id) && id > 0 && id < 2 ** 31
    && (await db.query('SELECT 1 FROM guests WHERE id = $1', [id])).rows.length;
  if (!found) throw new UserError('That character was not found. Refresh the page and try again.');
  // The primary key makes a second vote impossible, even if two requests arrive together.
  const added = await db.query(
    'INSERT INTO votes (voter_email, guest_id) VALUES ($1, $2) ON CONFLICT (voter_email) DO NOTHING RETURNING guest_id',
    [validEmail(input.email), id],
  );
  if (!added.rows.length) throw new UserError('This email has already voted.', 409);
  return {};
}

export async function getPhoto(db: Db, id: number): Promise<Uint8Array | null> {
  if (!Number.isInteger(id) || id < 1 || id >= 2 ** 31) return null;
  const { rows } = await db.query<{ photo: Uint8Array | null }>('SELECT photo FROM guests WHERE id = $1', [id]);
  return rows[0]?.photo ?? null;
}
