// Server only.
import { getDb } from './db';
import { type Db, UserError } from './store';

export function fail(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function handle(work: (db: Db) => Promise<Response>): Promise<Response> {
  try {
    return await work(await getDb());
  } catch (err) {
    if (err instanceof UserError) return fail(err.status, err.message);
    console.error(err);
    return fail(500, 'Something went wrong. Please try again.');
  }
}

export async function jsonBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new UserError('Invalid request.');
  return body as Record<string, unknown>;
}

export const noStore = { headers: { 'Cache-Control': 'no-store' } };
