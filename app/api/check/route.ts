import { handle, jsonBody, noStore } from '@/lib/http';
import { check } from '@/lib/store';

export function POST(request: Request) {
  return handle(async (db) => Response.json(await check(db, await jsonBody(request)), noStore));
}
