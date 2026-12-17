import { createHash, timingSafeEqual } from 'node:crypto';
import { clearVotes, exportResults, importCsv, listGuests, removeGuest, setPhoto } from '@/lib/admin';
import { fail, handle, jsonBody, noStore } from '@/lib/http';

const hash = (s: string) => createHash('sha256').update(s).digest();

export const maxDuration = 60;

export function POST(request: Request) {
  return handle(async (db) => {
    const body = await jsonBody(request);
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) return fail(503, 'Set ADMIN_PASSWORD in Vercel to use this page.');
    if (!timingSafeEqual(hash(String(body.password ?? '')), hash(expected))) return fail(401, 'Wrong password.');

    const id = Number(body.id);
    let result: object = {};
    if (body.action === 'photo') await setPhoto(db, id, body.photo);
    else if (body.action === 'remove') await removeGuest(db, id);
    else if (body.action === 'clearVotes') await clearVotes(db);
    else if (body.action === 'import') result = await importCsv(db, body.csv);
    else if (body.action === 'export') return Response.json({ csv: await exportResults(db) }, noStore);
    else if (body.action !== 'list') return fail(400, 'Unknown action.');
    return Response.json({ ...result, guests: await listGuests(db) }, noStore);
  });
}
