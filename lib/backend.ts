// Server only: talks to the Apps Script web app. The URL and secret never reach the browser.
const STATUS: Record<string, number> = {
  bad_email: 400, bad_request: 400, bad_choice: 400, not_registered: 403, duplicate: 409, busy: 503,
};

export async function callBackend(payload?: Record<string, unknown>): Promise<Response> {
  const url = process.env.APPS_SCRIPT_API_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) return fail(500, 'The server is not configured yet.');

  try {
    const target = new URL(url);
    if (!payload) target.searchParams.set('secret', secret);
    const res = await fetch(target, {
      method: payload ? 'POST' : 'GET',
      body: payload ? JSON.stringify({ ...payload, secret }) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
    });
    const { ok, code, error, ...data } = await res.json();
    if (!ok) {
      const status = STATUS[code] ?? 502;
      if (status === 502) console.error('Apps Script error:', code, error);
      return fail(status, error);
    }
    // Let Vercel's CDN share one leaderboard read between all screens for a few seconds.
    const cache = payload ? 'no-store' : 'public, s-maxage=5, stale-while-revalidate=5';
    return Response.json(data, { headers: { 'Cache-Control': cache } });
  } catch (err) {
    console.error('Apps Script unreachable:', err instanceof Error ? err.message : err);
    return fail(502, 'Could not reach the Google Sheet. Please try again.');
  }
}

function fail(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function forward(request: Request, action: string, fields: string[]) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail(400, 'Invalid request.');
  const payload: Record<string, unknown> = { action };
  for (const f of fields) payload[f] = String((body as Record<string, unknown>)[f] ?? '').slice(0, 200);
  return callBackend(payload);
}
