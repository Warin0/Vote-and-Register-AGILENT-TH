'use client';
import { useEffect } from 'react';
import { Banner } from '@/components/Banner';
import { LeaderboardRow } from '@/components/LeaderboardRow';
import { usePartyData } from '@/lib/client';

export default function DashboardPage() {
  const { data, error } = usePartyData(10_000);
  const topScore = data?.candidates[0]?.score ?? 0;
  useAutoScroll();

  return (
    <main className="space-y-4 p-4 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-black lg:text-5xl">Live leaderboard</h1>
        <dl className="flex gap-3 text-center">
          {[['Votes cast', data?.totalVotes], ['Registered guests', data?.totalRegistered]].map(([label, value]) => (
            <div key={label} className="min-w-36 rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
              <dt className="text-sm text-slate-400">{label}</dt>
              <dd className="text-4xl font-black tabular-nums text-amber-300">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </header>
      {error && <Banner kind="error">{error} Retrying every 10 seconds.</Banner>}
      {!data && !error && <p className="text-slate-400">Loading…</p>}
      {/* Columns fill top-to-bottom, so ranking reads down the left column first. */}
      <ol className="gap-3 md:columns-2 2xl:columns-3">
        {data?.candidates.map((c) => <LeaderboardRow key={c.id} candidate={c} topScore={topScore} />)}
      </ol>
    </main>
  );
}

/** Open /dashboard?scroll on a big screen: pans down the whole list, pauses, returns to the top. */
function useAutoScroll() {
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('scroll')) return;
    let pause = 100; // ticks of 50 ms
    const timer = setInterval(() => {
      if (pause > 0) return void pause--;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        window.scrollTo(0, 0);
        pause = 100;
      } else {
        window.scrollBy(0, 2);
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) pause = 100;
      }
    }, 50);
    return () => clearInterval(timer);
  }, []);
}
