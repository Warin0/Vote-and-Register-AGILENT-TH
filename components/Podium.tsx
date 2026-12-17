import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

// Screen order: second, first, third.
const PLACES = [
  { index: 1, medal: '🥈', step: 'h-20 bg-slate-300', size: 'w-[30%]' },
  { index: 0, medal: '👑', step: 'h-32 bg-amber-300', size: 'w-[38%]' },
  { index: 2, medal: '🥉', step: 'h-14 bg-orange-300', size: 'w-[30%]' },
];

export function Podium({ top }: { top: Candidate[] }) {
  return (
    <ol className="flex items-end justify-center gap-[1%] pt-8">
      {PLACES.map(({ index, medal, step, size }) => {
        const c = top[index];
        if (!c) return <li key={medal} className={size} aria-hidden />;
        return (
          <li key={c.id} className={`animate-pop flex min-w-0 flex-col items-center text-center ${size}`}>
            <span aria-hidden className="animate-hop text-4xl lg:text-5xl">{medal}</span>
            <Photo url={c.photoUrl} name={c.characterName} className="aspect-[3/4] w-full rounded-2xl ring-4 ring-white" />
            <p className="mt-2 w-full truncate text-lg font-black lg:text-2xl">{c.characterName}</p>
            <p className="w-full truncate text-sm text-violet-600">{c.fullName}</p>
            <div className={`mt-2 grid w-full place-content-center rounded-t-2xl ${step}`}>
              <span key={c.score} className="animate-pop text-3xl font-black tabular-nums">{c.score}</span>
              <span className="text-sm font-semibold">#{c.rank}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
