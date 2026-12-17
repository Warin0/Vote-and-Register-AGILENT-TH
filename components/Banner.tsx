export function Banner({ kind, children }: { kind: 'success' | 'error'; children: React.ReactNode }) {
  const style = kind === 'success' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100' : 'border-rose-400 bg-rose-500/20 text-rose-100';
  return <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 ${style}`}>{children}</p>;
}
