export function Banner({ kind, children }: { kind: 'success' | 'error'; children: React.ReactNode }) {
  const style = kind === 'success' ? 'border-emerald-400 bg-emerald-100 text-emerald-900' : 'border-rose-400 bg-rose-100 text-rose-900';
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`animate-pop rounded-2xl border-2 px-4 py-3 font-medium ${style}`}>
      <span aria-hidden className="mr-2">{kind === 'success' ? '🎉' : '🙈'}</span>{children}
    </p>
  );
}
