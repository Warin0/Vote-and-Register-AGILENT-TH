import { handle, jsonBody, noStore } from '@/lib/http';
import { register } from '@/lib/store';

export function POST(request: Request) {
  return handle(async (db) => Response.json(await register(db, await jsonBody(request)), noStore));
}
