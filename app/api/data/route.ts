import { handle } from '@/lib/http';
import { getData } from '@/lib/store';

export const dynamic = 'force-dynamic';

export function GET() {
  // Vercel's CDN shares one database read between all screens for a few seconds.
  return handle(async (db) => Response.json(await getData(db), {
    headers: { 'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=5' },
  }));
}
