'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Photo } from '@/components/Photo';
import { Floaters } from '@/components/Party';
import { usePartyData } from '@/lib/client';

/** 16:9 slideshow of everyone registered. ?s=10 sets the seconds per slide. */
export default function ShowcasePage() {
  const { data, error } = usePartyData(30_000);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const people = data ? [...data.candidates].sort((a, b) => a.characterName.localeCompare(b.characterName)) : [];
  const count = people.length;
  const current = count ? index % count : 0;
  const person = people[current];
  const next = people[(current + 1) % (count || 1)];

  const go = useCallback((step: number) => setIndex((i) => (count ? ((i % count) + step + count) % count : 0)), [count]);

  const fullScreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stage.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    if (!playing || count < 2) return;
    const seconds = Number(new URLSearchParams(window.location.search).get('s'));
    const timer = setTimeout(() => go(1), (seconds >= 2 ? seconds : 6) * 1000);
    return () => clearTimeout(timer);
  }, [playing, count, index, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p); }
      else if (e.key.toLowerCase() === 'f') fullScreen();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [go, fullScreen]);

  const control = 'cursor-pointer rounded-full bg-white/90 px-4 py-2 font-bold text-violet-950 shadow';

  return (
    <main ref={stage} className="fixed inset-0 z-40 grid place-items-center bg-violet-950">
      <div className="@container relative aspect-video w-[min(100vw,177.78vh)] overflow-hidden bg-linear-to-br from-amber-100 via-pink-200 to-sky-200 text-violet-950">
        <div className="absolute inset-0 isolate"><div className="absolute inset-0"><Floaters /></div></div>
        {!person ? (
          <p className="absolute inset-0 grid place-content-center text-[3cqw] font-bold">{error || (data ? 'Waiting for the first guest… 🎈' : 'Warming up… 🪩')}</p>
        ) : (
          <div key={person.id} className="relative flex h-full items-center gap-[5cqw] px-[6cqw]">
            <div className="animate-pop h-[86%] shrink-0 -rotate-2">
              <Photo url={person.photoUrl} name={person.characterName} className="aspect-[3/4] h-full w-auto rounded-[2cqw] shadow-2xl ring-[0.8cqw] ring-white" />
            </div>
            <div className="animate-slide-in min-w-0 flex-1 space-y-[2cqw]">
              <p className="text-[2.2cqw] font-bold text-pink-700">✨ Tonight starring ✨</p>
              <h1 className="text-[6.5cqw] font-black leading-[1.15] break-words">{person.characterName}</h1>
              <p className="text-[3cqw] text-violet-700 break-words">played by {person.fullName}</p>
              <p className="text-[1.8cqw] font-semibold text-violet-500">{current + 1} / {count}</p>
            </div>
          </div>
        )}
        {next && <div aria-hidden className="hidden">{next.photoUrl && <img src={next.photoUrl} alt="" />}</div>}
        <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2 text-sm opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100">
          <button className={control} onClick={() => go(-1)} aria-label="Previous">◀</button>
          <button className={control} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
          <button className={control} onClick={() => go(1)} aria-label="Next">▶</button>
          <button className={control} onClick={fullScreen}>Full screen</button>
          <Link className={control} href="/">Exit</Link>
        </div>
      </div>
    </main>
  );
}
