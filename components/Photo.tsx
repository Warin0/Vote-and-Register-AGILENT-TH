'use client';
import { useState } from 'react';

export function Photo({ url, name, className }: { url: string; name: string; className: string }) {
  const src = url;
  const [broken, setBroken] = useState<string | null>(null);

  if (!src || broken === src) {
    return (
      <div role="img" aria-label={`No photo for ${name}`} className={`@container grid place-items-center bg-linear-to-br from-amber-300 via-pink-400 to-violet-500 font-bold text-white ${className}`}>
        <span className="text-[40cqw]">{Array.from(name)[0]?.toUpperCase()}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} loading="lazy" onError={() => setBroken(src)} className={`object-cover ${className}`} />
  );
}
