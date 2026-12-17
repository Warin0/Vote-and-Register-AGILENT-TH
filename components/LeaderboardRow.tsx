import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

export function LeaderboardRow({ candidate: c, topScore }: { candidate: Candidate; topScore: number }) {
  return (
    <li data-id={c.id} className="card flex items-center gap-2 rounded-2xl! p-2">
      <span className="w-9 shrink-0 text-center font-black tabular-nums text-violet-500">#{c.rank}</span>
      <Photo url={c.photoUrl} name={c.characterName} className="size-11 shrink-0 rounded-full ring-2 ring-violet-200" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold leading-tight">{c.characterName}</p>
        <p className="truncate text-xs text-violet-600">{c.fullName}</p>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-violet-100">
          <div className="animate-stripes h-full rounded-full bg-pink-500 bg-[linear-gradient(45deg,rgb(255_255_255/0.35)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.35)_50%,rgb(255_255_255/0.35)_75%,transparent_75%)] bg-size-[24px_24px] transition-[width] duration-700" style={{ width: `${topScore ? (c.score / topScore) * 100 : 0}%` }} />
        </div>
      </div>
      <span key={c.score} className="animate-pop w-9 shrink-0 text-right text-xl font-black tabular-nums">{c.score}</span>
    </li>
  );
}
