import { handle, jsonBody, noStore } from '@/lib/http';
import { vote } from '@/lib/store';

export function POST(request: Request) {
  return handle(async (db) => Response.json(await vote(db, await jsonBody(request)), noStore));
}
