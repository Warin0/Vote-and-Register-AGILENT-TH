'use client';
import { useEffect, useRef } from 'react';
import { type Crop, drawPhoto } from '@/lib/resize';

/** Drag to move, slide to zoom. The canvas shows exactly what will be uploaded. */
export function PhotoEditor({ source, crop, onChange, canvasRef }: {
  source: HTMLCanvasElement; crop: Crop; onChange: (crop: Crop) => void; canvasRef: React.RefObject<HTMLCanvasElement | null>;
}) {
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (canvasRef.current) drawPhoto(canvasRef.current, source, crop);
  }, [source, crop, canvasRef]);

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!last.current || crop.whole) return;
    const box = e.currentTarget.getBoundingClientRect();
    const scale = Math.max(box.width / source.width, box.height / source.height) * crop.zoom;
    const shift = (position: number, delta: number, spare: number) =>
      spare > 1 ? Math.min(1, Math.max(0, position - delta / spare)) : position;
    onChange({
      ...crop,
      x: shift(crop.x, e.clientX - last.current.x, source.width * scale - box.width),
      y: shift(crop.y, e.clientY - last.current.y, source.height * scale - box.height),
    });
    last.current = { x: e.clientX, y: e.clientY };
  }

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        aria-label="Your selfie as it will appear"
        onPointerDown={(e) => { last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={move}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
        className={`card mx-auto aspect-[3/4] w-56 touch-none select-none ${crop.whole ? '' : 'cursor-grab active:cursor-grabbing'}`}
      />
      {!crop.whole && (
        <label className="flex items-center gap-3 text-sm font-semibold">
          Zoom
          <input type="range" min={1} max={3} step={0.01} value={crop.zoom} onChange={(e) => onChange({ ...crop, zoom: Number(e.target.value) })} className="accent-pink-600 p-0!" />
        </label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-violet-600">{crop.whole ? 'Showing the whole photo' : 'Drag the photo to centre your face'}</span>
        <button type="button" onClick={() => onChange({ ...crop, whole: !crop.whole })} className="cursor-pointer font-semibold text-pink-700 underline">
          {crop.whole ? 'Crop instead' : 'Show whole photo'}
        </button>
      </div>
    </div>
  );
}
