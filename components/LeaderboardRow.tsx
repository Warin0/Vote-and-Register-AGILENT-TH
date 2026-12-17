import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

export function LeaderboardRow({ candidate: c, topScore }: { candidate: Candidate; topScore: number }) {
  const leader = c.rank === 1 && c.score > 0;
  return (
    <li data-id={c.id} className={`card mb-3 flex break-inside-avoid items-center gap-3 p-3 ${leader ? 'border-amber-400! bg-amber-100!' : ''}`}>
      <span className={`w-12 shrink-0 text-center text-xl font-black tabular-nums ${leader ? 'text-amber-700' : 'text-violet-500'}`}>#{c.rank}</span>
      <div className="relative shrink-0">
        {leader && <span aria-hidden className="animate-hop absolute -top-5 left-1/2 z-10 -ml-3 text-2xl">👑</span>}
        <Photo url={c.photoUrl} name={c.characterName} className={`size-14 rounded-full ring-4 ${leader ? 'animate-wiggle ring-amber-400' : 'ring-violet-200'}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold leading-tight">{c.characterName}</p>
        <p className="truncate text-sm text-violet-600">{c.fullName}</p>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-violet-100">
          <div className={`animate-stripes h-full rounded-full transition-[width] duration-700 bg-[linear-gradient(45deg,rgb(255_255_255/0.35)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.35)_50%,rgb(255_255_255/0.35)_75%,transparent_75%)] bg-size-[24px_24px] ${leader ? 'bg-amber-500' : 'bg-pink-500'}`} style={{ width: `${topScore ? (c.score / topScore) * 100 : 0}%` }} />
        </div>
      </div>
      <span key={c.score} className="animate-pop w-12 shrink-0 text-right text-2xl font-black tabular-nums">{c.score}</span>
    </li>
  );
}
