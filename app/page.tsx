'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { CandidateCard } from '@/components/CandidateCard';
import { Confetti } from '@/components/Party';
import { Preview } from '@/components/Preview';
import { postJson, usePartyData } from '@/lib/client';
import type { Candidate } from '@/lib/types';

export default function VotePage() {
  const { data, error, refresh } = usePartyData();
  const [input, setInput] = useState('');
  const [email, setEmail] = useState(''); // set once the registration check passes
  const [hasVoted, setHasVoted] = useState(false);
  const [busy, setBusy] = useState('');
  const [party, setParty] = useState(false);
  const [preview, setPreview] = useState<Candidate | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  async function enter(e: React.FormEvent) {
    e.preventDefault();
    const value = input.trim().toLowerCase();
    setBusy('check');
    setMessage(null);
    try {
      const res = await postJson<{ hasVoted: boolean }>('/api/check', { email: value });
      setEmail(value);
      setHasVoted(res.hasVoted);
      refresh();
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message });
    }
    setBusy('');
  }

  async function vote(c: Candidate) {
    setBusy(c.id);
    setMessage(null);
    try {
      await postJson('/api/vote', { email, choice: c.id });
      setHasVoted(true);
      setParty(true);
      setMessage({ kind: 'success', text: `Woohoo! Your vote for ${c.characterName} is in.` });
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message });
      refresh();
    }
    setPreview(null);
    setBusy('');
  }

  const candidates = data ? [...data.candidates].sort((a, b) => a.characterName.localeCompare(b.characterName)) : [];

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      {party && <Confetti />}
      <h1 className="text-center text-3xl font-black text-violet-900 sm:text-4xl">Who wore it best? <span aria-hidden className="animate-hop inline-block">🤩</span></h1>
      <p className="text-center text-violet-700">Vote for the most popular character. One vote each, no take-backs!</p>

      {!email ? (
        <form onSubmit={enter} className="card animate-pop mx-auto max-w-md space-y-4 p-5">
          <label htmlFor="email" className="block font-semibold">First, who goes there? 🕵️ Your registered @agilent.com email</label>
          <input id="email" type="email" required autoComplete="email" value={input} onChange={(e) => setInput(e.target.value)} placeholder="name@agilent.com" />
          <button disabled={busy === 'check'} className="btn w-full">
            {busy === 'check' ? 'Peeking at the guest list…' : "Let me vote! 🎟️"}
          </button>
          {message && <Banner kind={message.kind}>{message.text}</Banner>}
          <p className="text-sm text-violet-600">Not registered yet? <Link href="/register" className="underline">Join the party</Link>.</p>
        </form>
      ) : (
        <>
          <p className="text-sm text-violet-600">
            Voting as {email} ·{' '}
            <button className="underline" onClick={() => { setEmail(''); setInput(''); setMessage(null); }}>change</button>
          </p>
          <div className="sticky top-2 z-10 space-y-2 rounded-xl bg-white/90 empty:hidden">
            {message && <Banner kind={message.kind}>{message.text}</Banner>}
            {!message && hasVoted && <Banner kind="success">You have already voted. No double dipping! 😄</Banner>}
          </div>
          {error && <Banner kind="error">{error} <button className="underline" onClick={refresh}>Retry</button></Banner>}
          {!data && !error && <p className="text-violet-600">Summoning the characters… 🪄</p>}
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {candidates.map((c, i) => (
              <CandidateCard index={i} key={c.id} candidate={c} hasVoted={hasVoted} onOpen={() => setPreview(c)} />
            ))}
          </ul>
          {preview && (
            <Preview candidate={preview} hasVoted={hasVoted} sending={busy === preview.id} onVote={() => vote(preview)} onClose={() => setPreview(null)} />
          )}
        </>
      )}
    </main>
  );
}
