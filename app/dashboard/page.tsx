'use client';
import { useEffect } from 'react';
import { Banner } from '@/components/Banner';
import { LeaderboardRow } from '@/components/LeaderboardRow';
import { Podium } from '@/components/Podium';
import { usePartyData } from '@/lib/client';
import { useSlide } from '@/lib/useSlide';

export default function DashboardPage() {
  const { data, error } = usePartyData(10_000);
  const topScore = data?.candidates[0]?.score ?? 0;
  useAutoScroll();
  // The podium appears with the first vote; until then everyone is in the list.
  const top = topScore ? (data?.candidates.slice(0, 3).filter((c) => c.score > 0) ?? []) : [];
  const rest = data?.candidates.slice(top.length) ?? [];
  const list = useSlide<HTMLOListElement>(data);

  return (
    <main className="space-y-4 p-4 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-black text-violet-900 lg:text-5xl">Hall of Fame <span aria-hidden className="animate-hop inline-block">🏆</span></h1>
        <dl className="flex gap-3 text-center">
          {[['Votes cast', data?.totalVotes], ['Registered guests', data?.totalRegistered]].map(([label, value]) => (
            <div key={label} className="card min-w-36 px-4 py-2 odd:-rotate-2 even:rotate-2">
              <dt className="text-sm text-violet-600">{label}</dt>
              <dd key={value} className="animate-pop text-4xl font-black tabular-nums text-pink-600">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </header>
      {error && <Banner kind="error">{error} Retrying every 10 seconds.</Banner>}
      {!data && !error && <p className="text-violet-600">Loading…</p>}
      <div className={top.length ? 'grid items-start gap-6 xl:grid-cols-[2fr_3fr]' : ''}>
        {top.length > 0 && <div className="xl:sticky xl:top-4"><Podium top={top} /></div>}
        <ol ref={list} className="relative grid content-start gap-3 pt-3 sm:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
          {rest.map((c) => <LeaderboardRow key={c.id} candidate={c} topScore={topScore} />)}
        </ol>
      </div>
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
