'use client';
import { useLayoutEffect, useRef } from 'react';

/** When a list is re-ranked, slides each [data-id] child from its old spot to its new one. */
export function useSlide<T extends HTMLElement>(dependency: unknown) {
  const ref = useRef<T>(null);
  const last = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.querySelectorAll<HTMLElement>(':scope > [data-id]').forEach((el) => {
      const id = el.dataset.id!;
      const now = { x: el.offsetLeft, y: el.offsetTop };
      const old = last.current.get(id);
      if (old && !calm && (old.x !== now.x || old.y !== now.y)) {
        el.animate([{ transform: `translate(${old.x - now.x}px, ${old.y - now.y}px) scale(1.04)` }, { transform: 'none' }],
          { duration: 900, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)' });
      }
      last.current.set(id, now);
    });
  }, [dependency]);
  return ref;
}
