import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

export function LeaderboardRow({ candidate: c, topScore }: { candidate: Candidate; topScore: number }) {
  const leader = c.rank === 1 && c.score > 0;
  return (
    <li className={`flex break-inside-avoid items-center gap-3 rounded-2xl border p-3 mb-3 ${leader ? 'border-amber-400 bg-amber-400/15' : 'border-white/10 bg-white/5'}`}>
      <span className={`w-12 shrink-0 text-center text-xl font-black tabular-nums ${leader ? 'text-amber-300' : 'text-slate-400'}`}>#{c.rank}</span>
      <Photo url={c.photoUrl} name={c.characterName} className="size-14 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-semibold leading-tight">{c.characterName}</p>
        <p className="truncate text-sm text-slate-400">{c.fullName}</p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-[width] duration-700 ${leader ? 'bg-amber-400' : 'bg-fuchsia-500'}`} style={{ width: `${topScore ? (c.score / topScore) * 100 : 0}%` }} />
        </div>
      </div>
      <span className="w-12 shrink-0 text-right text-2xl font-black tabular-nums">{c.score}</span>
    </li>
  );
}
