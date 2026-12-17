'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { CandidateCard } from '@/components/CandidateCard';
import { postJson, usePartyData } from '@/lib/client';
import type { Candidate } from '@/lib/types';

export default function VotePage() {
  const { data, error, refresh } = usePartyData();
  const [input, setInput] = useState('');
  const [email, setEmail] = useState(''); // set once the registration check passes
  const [hasVoted, setHasVoted] = useState(false);
  const [busy, setBusy] = useState('');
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
    if (!window.confirm(`Vote for ${c.characterName}? You can only vote once.`)) return;
    setBusy(c.id);
    setMessage(null);
    try {
      await postJson('/api/vote', { email, choice: c.id });
      setHasVoted(true);
      setMessage({ kind: 'success', text: `Thank you! Your vote for ${c.characterName} is in.` });
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message });
      refresh();
    }
    setBusy('');
  }

  const candidates = data ? [...data.candidates].sort((a, b) => a.characterName.localeCompare(b.characterName)) : [];

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      <h1 className="text-2xl font-black">Vote for the most popular character</h1>

      {!email ? (
        <form onSubmit={enter} className="mx-auto max-w-md space-y-3 pt-4">
          <label htmlFor="email" className="block text-slate-300">Enter your registered @agilent.com email</label>
          <input id="email" type="email" required autoComplete="email" value={input} onChange={(e) => setInput(e.target.value)} placeholder="name@agilent.com" />
          <button disabled={busy === 'check'} className="w-full rounded-xl bg-amber-400 py-3 font-bold text-slate-950 disabled:opacity-50">
            {busy === 'check' ? 'Checking…' : 'Start voting'}
          </button>
          {message && <Banner kind={message.kind}>{message.text}</Banner>}
          <p className="text-sm text-slate-400">Not registered yet? <Link href="/register" className="underline">Register here</Link>.</p>
        </form>
      ) : (
        <>
          <p className="text-sm text-slate-400">
            Voting as {email} ·{' '}
            <button className="underline" onClick={() => { setEmail(''); setInput(''); setMessage(null); }}>change</button>
          </p>
          <div className="sticky top-2 z-10 space-y-2 rounded-xl bg-slate-950/95 empty:hidden">
            {message && <Banner kind={message.kind}>{message.text}</Banner>}
            {!message && hasVoted && <Banner kind="success">You have already voted. Thank you!</Banner>}
          </div>
          {error && <Banner kind="error">{error} <button className="underline" onClick={refresh}>Retry</button></Banner>}
          {!data && !error && <p className="text-slate-400">Loading characters…</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {candidates.map((c) => (
              <CandidateCard key={c.id} candidate={c} onVote={() => vote(c)} disabled={hasVoted || busy !== ''} sending={busy === c.id} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
