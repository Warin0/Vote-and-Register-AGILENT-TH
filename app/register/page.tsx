'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { postJson } from '@/lib/client';
import { resizePhoto } from '@/lib/resize';

const empty = { fullName: '', characterName: '', email: '' };

export default function RegisterPage() {
  const [form, setForm] = useState(empty);
  const [photo, setPhoto] = useState('');
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<'' | 'registered' | 'photo'>('');
  const [error, setError] = useState('');

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function choose(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhoto('');
    setError('');
    if (!file) return;
    setPreparing(true);
    try {
      setPhoto(await resizePhoto(file));
    } catch (err) {
      setError((err as Error).message);
      e.target.value = '';
    }
    setPreparing(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await postJson<{ photoAdded: boolean }>('/api/register', { ...form, photo });
      setDone(res.photoAdded ? 'photo' : 'registered');
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <h1 className="text-2xl font-black">Register your character</h1>
      {done ? (
        <>
          <Banner kind="success">{done === 'photo' ? 'You were already registered. Your photo has been added.' : `You are registered as ${form.characterName}.`}</Banner>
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
            <label className="block">Selfie (optional)
              <input type="file" accept="image/*" onChange={choose} />
            </label>
            {preparing && <p className="text-sm text-slate-400">Preparing photo…</p>}
            {photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:image/jpeg;base64,${photo}`} alt="Your selfie as it will appear" className="mx-auto aspect-[3/4] w-40 rounded-xl" />
            )}
            <p className="text-sm text-slate-400">Your name, character and photo are shown to everyone who opens this site.</p>
            {error && <Banner kind="error">{error}</Banner>}
            <button disabled={busy || preparing} className="w-full rounded-xl bg-amber-400 py-3 font-bold text-slate-950 disabled:opacity-50">
              {busy ? 'Saving…' : 'Register'}
            </button>
          </form>
        </>
      )}
    </main>
  );
}
