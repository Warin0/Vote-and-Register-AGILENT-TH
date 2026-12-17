import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

export function CandidateCard({ candidate, onVote, disabled, sending }: {
  candidate: Candidate; onVote: () => void; disabled: boolean; sending: boolean;
}) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <Photo url={candidate.photoUrl} name={candidate.characterName} className="aspect-[3/4] w-full" />
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-tight break-words">{candidate.characterName}</h2>
        <p className="text-sm text-slate-400 break-words">{candidate.fullName}</p>
        <button
          onClick={onVote}
          disabled={disabled}
          aria-label={`Vote for ${candidate.characterName}`}
          className="mt-auto rounded-xl bg-amber-400 py-2.5 font-bold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? 'Sending…' : 'Vote'}
        </button>
      </div>
    </li>
  );
}
