'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Banner } from '@/components/Banner';
import { Confetti } from '@/components/Party';
import { PhotoEditor } from '@/components/PhotoEditor';
import { postJson } from '@/lib/client';
import { DEFAULT_CROP, encodePhoto, loadPhoto } from '@/lib/resize';

const empty = { fullName: '', characterName: '', email: '' };

export default function RegisterPage() {
  const [form, setForm] = useState(empty);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [preparing, setPreparing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<'' | 'registered' | 'photo'>('');
  const [error, setError] = useState('');

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function choose(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhoto(null);
    setCrop(DEFAULT_CROP);
    setError('');
    if (!file) return;
    setPreparing(true);
    try {
      setPhoto(await loadPhoto(file));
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
      const res = await postJson<{ photoAdded: boolean }>('/api/register', { ...form, photo: photo && canvas.current ? encodePhoto(canvas.current) : '' });
      setDone(res.photoAdded ? 'photo' : 'registered');
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <h1 className="text-center text-3xl font-black text-violet-900">Who are you tonight? <span aria-hidden className="animate-wiggle inline-block">🎭</span></h1>
      {done ? (
        <>
          <Confetti />
          <Banner kind="success">{done === 'photo' ? 'You were already registered. Your photo has been added.' : `You are registered as ${form.characterName}.`}</Banner>
          <Link href="/" className="btn block">Go vote! 🗳️</Link>
        </>
      ) : (
        <>
          <form onSubmit={submit} className="card animate-pop space-y-4 p-5">
            <label className="block">Full name (the boring one)<input required maxLength={120} autoComplete="name" value={form.fullName} onChange={set('fullName')} /></label>
            <label className="block">Character name (the fabulous one)<input required maxLength={120} value={form.characterName} onChange={set('characterName')} /></label>
            <label className="block">Agilent email
              <input required type="email" autoComplete="email" pattern="\s*[^@\s]+@[Aa][Gg][Ii][Ll][Ee][Nn][Tt]\.[Cc][Oo][Mm]\s*" title="Use your @agilent.com email" placeholder="name@agilent.com" value={form.email} onChange={set('email')} />
            </label>
            <label className="block">Selfie (optional, duck face allowed 🦆)
              <input type="file" accept="image/*" onChange={choose} />
            </label>
            {preparing && <p className="text-sm text-violet-600">Making you look good… ✨</p>}
            {photo && <PhotoEditor source={photo} crop={crop} onChange={setCrop} canvasRef={canvas} />}
            <p className="text-sm text-violet-600">Your name, character and photo are shown to everyone who opens this site.</p>
            {error && <Banner kind="error">{error}</Banner>}
            <button disabled={busy || preparing} className="btn w-full">
              {busy ? 'Rolling out the red carpet…' : 'Count me in! 🎉'}
            </button>
          </form>
        </>
      )}
    </main>
  );
}
