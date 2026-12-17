'use client';
import { useEffect, useRef } from 'react';
import type { Candidate } from '@/lib/types';
import { Photo } from './Photo';

/** Big look at one character, with the vote button. */
export function Preview({ candidate: c, onClose, onVote, hasVoted, sending }: {
  candidate: Candidate; onClose: () => void; onVote: () => void; hasVoted: boolean; sending: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={`Preview of ${c.characterName}`}
      className="m-auto w-[min(92vw,26rem)] bg-transparent backdrop:bg-violet-950/70"
    >
      <div className="card animate-pop space-y-3 bg-white! p-4 text-center text-violet-950">
        <Photo url={c.photoUrl} name={c.characterName} className="mx-auto aspect-[3/4] w-full max-w-[min(100%,45vh)] rounded-2xl" />
        <div>
          <h2 className="text-2xl font-black break-words">{c.characterName}</h2>
          <p className="text-violet-600 break-words">{c.fullName}</p>
        </div>
        <button onClick={onVote} disabled={hasVoted || sending} className="btn w-full">
          {sending ? 'Flying… 🚀' : hasVoted ? 'You already voted 😄' : 'Yes, this one! 💖'}
        </button>
        {!hasVoted && <p className="text-sm text-violet-600">One vote only, no take-backs.</p>}
        <button onClick={onClose} className="cursor-pointer font-semibold underline">Keep looking</button>
      </div>
    </dialog>
  );
}
