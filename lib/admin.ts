// Organiser actions, used by /admin.
import { parseCsv, toCsv } from './csv.ts';
import { type Db, UserError, decodePhoto, getData } from './store.ts';

export async function listGuests(db: Db) {
  const { rows } = await db.query<{ id: number; email: string; full_name: string; character_name: string; photo_version: number; voted: boolean; score: number }>(
    `SELECT g.id, g.email, g.full_name, g.character_name, g.photo_version,
       EXISTS (SELECT 1 FROM votes WHERE voter_email = g.email) AS voted,
       (SELECT count(*)::int FROM votes WHERE guest_id = g.id) AS score
     FROM guests g ORDER BY lower(g.full_name)`,
  );
  return rows;
}

export async function setPhoto(db: Db, id: number, photo: unknown) {
  const bytes = decodePhoto(photo);
  if (!bytes) throw new UserError('Choose a photo.');
  await db.query('UPDATE guests SET photo = $2, photo_version = photo_version + 1 WHERE id = $1', [id, bytes]);
}

/** Also removes the guest's own vote and the votes they received. */
export async function removeGuest(db: Db, id: number) {
  await db.query('DELETE FROM guests WHERE id = $1', [id]);
}

export async function clearVotes(db: Db) {
  await db.query('DELETE FROM votes');
}

/** Imports the "Form Responses 1" tab saved as CSV. Later rows win for the same email. */
export async function importCsv(db: Db, text: unknown) {
  const [headers = [], ...rows] = parseCsv(String(text ?? ''));
  const find = (re: RegExp) => headers.findIndex((h) => re.test(h.trim().toLowerCase()));
  const name = find(/full\s*name/);
  const character = find(/character/);
  const email = find(/e-?mail/);
  if (name < 0 || character < 0 || email < 0) {
    throw new UserError('The CSV needs columns for Full Name, Character Name and Email.');
  }
  let imported = 0;
  let skipped = 0;
  for (const row of rows) {
    const values = [email, name, character].map((i) => (row[i] ?? '').replace(/\s+/g, ' ').trim().slice(0, 120));
    values[0] = values[0].toLowerCase();
    if (!/^[^@\s,;]+@agilent\.com$/.test(values[0]) || !values[1] || !values[2]) {
      if (row.some((c) => c.trim())) skipped++;
      continue;
    }
    await db.query(
      `INSERT INTO guests (email, full_name, character_name) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET full_name = $2, character_name = $3`,
      values,
    );
    imported++;
  }
  return { imported, skipped };
}

export async function exportResults(db: Db) {
  const [{ candidates }, guests] = await Promise.all([getData(db), listGuests(db)]);
  const emails = new Map(guests.map((g) => [String(g.id), g.email]));
  return toCsv([
    ['Rank', 'Character Name', 'Full Name', 'Email', 'Votes'],
    ...candidates.map((c) => [c.rank, c.characterName, c.fullName, emails.get(c.id) ?? '', c.score]),
  ]);
}
