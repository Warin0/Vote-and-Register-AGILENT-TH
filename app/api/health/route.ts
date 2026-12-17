import { handle, noStore } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Setup check: open /api/health after deploying. Shows no secrets. */
export function GET() {
  return handle(async (db) => {
    await db.query('SELECT 1');
    return Response.json({ database: 'ok', adminPassword: process.env.ADMIN_PASSWORD ? 'set' : 'missing' }, noStore);
  });
}
