'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { postJson } from '@/lib/client';

const uploadUrl = process.env.NEXT_PUBLIC_DROPBOX_UPLOAD_URL;
const empty = { fullName: '', characterName: '', email: '', selfieFilename: '' };
const clean = (s: string) => s.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

export default function RegisterPage() {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const suggested = `${clean(form.fullName) || 'FullName'}_${clean(form.characterName) || 'CharacterName'}.jpg`;
  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await postJson('/api/register', form);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  const upload = uploadUrl && (
    <section className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
      <h2 className="font-bold">Upload your selfie (optional)</h2>
      <p className="text-sm text-slate-300">No login needed. Please name the file <code className="break-all text-amber-300">{suggested}</code></p>
      <a href={uploadUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-amber-400 py-3 text-center font-bold text-amber-300">
        Open photo upload ↗
      </a>
    </section>
  );

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <h1 className="text-2xl font-black">Register your character</h1>
      {done ? (
        <>
          <Banner kind="success">You are registered as {form.characterName}.</Banner>
          {upload}
          <Link href="/" className="block rounded-xl bg-amber-400 py-3 text-center font-bold text-slate-950">Go to voting</Link>
        </>
      ) : (
        <>
          <form onSubmit={submit} className="space-y-3">
            <label className="block">Full name<input required maxLength={120} autoComplete="name" value={form.fullName} onChange={set('fullName')} /></label>
            <label className="block">Character name<input required maxLength={120} value={form.characterName} onChange={set('characterName')} /></label>
            <label className="block">Agilent email
              <input required type="email" autoComplete="email" pattern="\s*[^@\s]+@[Aa][Gg][Ii][Ll][Ee][Nn][Tt]\.[Cc][Oo][Mm]\s*" title="Use your @agilent.com email" placeholder="name@agilent.com" value={form.email} onChange={set('email')} />
            </label>
            <label className="block">Selfie filename (optional)<input maxLength={120} placeholder={suggested} value={form.selfieFilename} onChange={set('selfieFilename')} /></label>
            {error && <Banner kind="error">{error}</Banner>}
            <button disabled={busy} className="w-full rounded-xl bg-amber-400 py-3 font-bold text-slate-950 disabled:opacity-50">
              {busy ? 'Saving…' : 'Register'}
            </button>
          </form>
          {upload}
        </>
      )}
    </main>
  );
}
