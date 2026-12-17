'use client';
import { useCallback, useEffect, useState } from 'react';
import type { PartyData } from './types';

export async function postJson<T = Record<string, unknown>>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(data?.error ?? 'Network problem. Please try again.');
  return data as T;
}

/** Candidates and scores, optionally polled. Keeps the last good data if a refresh fails. */
export function usePartyData(intervalMs?: number) {
  const [data, setData] = useState<PartyData | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/data');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
      setError('');
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Could not load data.');
    }
  }, []);

  useEffect(() => {
    refresh();
    if (!intervalMs) return;
    const timer = setInterval(refresh, intervalMs);
    return () => clearInterval(timer);
  }, [refresh, intervalMs]);

  return { data, error, refresh };
}
