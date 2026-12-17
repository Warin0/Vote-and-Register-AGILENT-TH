/**
 * Vercel's database integrations can add a prefix (STORAGE_DATABASE_URL, STORAGE_URL, ...),
 * so fall back to any variable ending in _URL that holds a Postgres address.
 */
export function findDatabaseUrl(env: Record<string, string | undefined>): string | undefined {
  const usable = (key: string) => /^postgres(ql)?:\/\//.test(env[key] ?? '');
  const others = Object.keys(env)
    .filter((key) => key.endsWith('_URL'))
    // Pooled addresses first: serverless functions open many short connections.
    .sort((a, b) => Number(/UNPOOLED|NON_POOLING/.test(a)) - Number(/UNPOOLED|NON_POOLING/.test(b)) || a.localeCompare(b));
  const key = ['DATABASE_URL', 'POSTGRES_URL', ...others].find(usable);
  return key ? env[key] : undefined;
}
