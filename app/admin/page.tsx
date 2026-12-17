'use client';
import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { Photo } from '@/components/Photo';
import { postJson } from '@/lib/client';
import { resizePhoto } from '@/lib/resize';

type Guest = { id: number; email: string; full_name: string; character_name: string; photo_version: number; voted: boolean; score: number };
type Result = { guests?: Guest[]; csv?: string; imported?: number; skipped?: number };

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [guests, setGuests] = useState<Guest[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [filter, setFilter] = useState('');

  async function run(action: string, extra: () => Promise<object> | object = () => ({}), success = '') {
    setBusy(true);
    setMessage(null);
    try {
      const res = await postJson<Result>('/api/admin', { password, action, ...(await extra()) });
      if (res.guests) setGuests(res.guests);
      if (res.csv) download(res.csv);
      const text = res.imported === undefined ? success : `Imported ${res.imported} rows, skipped ${res.skipped}.`;
      if (text) setMessage({ kind: 'success', text });
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message });
    }
    setBusy(false);
  }

  const picked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    return file;
  };

  if (!guests) {
    return (
      <main className="mx-auto max-w-md space-y-3 p-4">
        <h1 className="text-2xl font-black">Organiser</h1>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run('list'); }}>
          <label className="block">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button disabled={busy} className="w-full rounded-xl bg-amber-400 py-3 font-bold text-slate-950 disabled:opacity-50">Open</button>
        </form>
        {message && <Banner kind={message.kind}>{message.text}</Banner>}
      </main>
    );
  }

  const q = filter.trim().toLowerCase();
  const shown = guests.filter((g) => `${g.full_name} ${g.character_name} ${g.email}`.toLowerCase().includes(q));
  const button = 'cursor-pointer rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10';

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-black">Organiser</h1>
      <p className="text-slate-400">{guests.length} guests · {guests.filter((g) => g.voted).length} have voted · {guests.filter((g) => !g.photo_version).length} without photo</p>
      <fieldset disabled={busy} className="flex flex-wrap gap-2">
        <label className={button}>Import CSV
          <input type="file" accept=".csv,text/csv" hidden onChange={(e) => { const f = picked(e); if (f) run('import', async () => ({ csv: await f.text() })); }} />
        </label>
        <button className={button} onClick={() => run('export')}>Export results</button>
        <button className={button} onClick={() => run('list')}>Refresh</button>
        <button className={`${button} text-rose-300`} onClick={() => window.confirm('Delete ALL votes? This cannot be undone.') && run('clearVotes', undefined, 'All votes deleted.')}>Reset votes</button>
      </fieldset>
      {message && <Banner kind={message.kind}>{message.text}</Banner>}
      <input placeholder="Search name, character or email" aria-label="Search guests" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul className="space-y-2">
        {shown.map((g) => (
          <li key={g.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 p-3">
            <Photo url={g.photo_version ? `/api/photo/${g.id}?v=${g.photo_version}` : ''} name={g.character_name} className="size-12 rounded-full" />
            <div className="min-w-40 flex-1">
              <p className="font-semibold break-words">{g.character_name}</p>
              <p className="text-sm break-all text-slate-400">{g.full_name} · {g.email} · {g.score} votes</p>
            </div>
            <label className={button}>Photo
              <input type="file" accept="image/*" hidden disabled={busy} aria-label={`Photo for ${g.full_name}`} onChange={(e) => { const f = picked(e); if (f) run('photo', async () => ({ id: g.id, photo: await resizePhoto(f) }), `Photo saved for ${g.full_name}.`); }} />
            </label>
            <button disabled={busy} className={`${button} text-rose-300`} onClick={() => window.confirm(`Remove ${g.full_name}, their vote and the votes they received?`) && run('remove', () => ({ id: g.id }), 'Removed.')}>Remove</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function download(csv: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'party-results.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}
