import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

export function CandidateCard({ candidate, onVote, disabled, sending, index }: {
  candidate: Candidate; onVote: () => void; disabled: boolean; sending: boolean; index: number;
}) {
  return (
    <li className="card animate-pop flex flex-col overflow-hidden transition-transform duration-300 odd:-rotate-1 even:rotate-1 hover:z-10 hover:scale-105 hover:rotate-0" style={{ animationDelay: `${Math.min(index, 12) * 60}ms` }}>
      <Photo url={candidate.photoUrl} name={candidate.characterName} className="aspect-[3/4] w-full" />
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-tight break-words">{candidate.characterName}</h2>
        <p className="text-sm text-violet-600 break-words">{candidate.fullName}</p>
        <button
          onClick={onVote}
          disabled={disabled}
          aria-label={`Vote for ${candidate.characterName}`}
          className="btn mt-auto mb-1 py-2.5"
        >
          {sending ? 'Flying… 🚀' : 'Vote 💖'}
        </button>
      </div>
    </li>
  );
}
