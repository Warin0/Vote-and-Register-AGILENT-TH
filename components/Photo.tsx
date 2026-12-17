'use client';
import { useState } from 'react';
import { toDirectImageUrl } from '@/lib/media';

export function Photo({ url, name, className }: { url: string; name: string; className: string }) {
  const src = toDirectImageUrl(url);
  const [broken, setBroken] = useState<string | null>(null);

  if (!src || broken === src) {
    return (
      <div role="img" aria-label={`No photo for ${name}`} className={`@container grid place-items-center bg-linear-to-br from-indigo-900 to-fuchsia-900 font-bold text-white/70 ${className}`}>
        <span className="text-[40cqw]">{Array.from(name)[0]?.toUpperCase()}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(src)} className={`object-cover ${className}`} />
  );
}
