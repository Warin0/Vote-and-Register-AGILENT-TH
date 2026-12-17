'use client';
import { useState } from 'react';

const FLOATERS = ['🎈', '🎉', '🪩', '✨', '🥳', '🍕', '🦄', '🎤', '🕺', '⭐'];

/** Decorations drifting behind the page. */
export function Floaters() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {FLOATERS.map((emoji, i) => (
        <span key={emoji} className="animate-float absolute text-3xl opacity-40 lg:text-5xl"
          style={{ left: `${(i * 37 + 4) % 92}%`, top: `${(i * 53 + 9) % 88}%`, animationDelay: `${-i * 1.3}s` }}>
          {emoji}
        </span>
      ))}
    </div>
  );
}

const COLOURS = ['#db2777', '#f59e0b', '#8b5cf6', '#06b6d4', '#22c55e'];

/** One burst of confetti, falling once. */
export function Confetti() {
  const [pieces] = useState(() => Array.from({ length: 90 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 500,
    time: 1800 + Math.random() * 1600,
    drift: (Math.random() - 0.5) * 200,
    colour: COLOURS[i % COLOURS.length],
  })));
  const drop = (el: HTMLSpanElement | null, p: (typeof pieces)[number]) => {
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate(
      [
        { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
        { transform: `translate(${p.drift}px, 105vh) rotate(${p.drift * 6}deg)`, opacity: 1 },
      ],
      { duration: p.time, delay: p.delay, easing: 'cubic-bezier(0.3, 0.2, 0.7, 1)', fill: 'forwards' },
    );
  };
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <span key={i} ref={(el) => drop(el, p)} className="absolute -top-4 h-3 w-2 rounded-sm opacity-0"
          style={{ left: `${p.left}%`, background: p.colour }} />
      ))}
    </div>
  );
}
