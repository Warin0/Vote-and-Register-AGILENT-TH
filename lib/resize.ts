'use client';
export const WIDTH = 900;
export const HEIGHT = 1200;
const MAX_BYTES = 480_000; // the server accepts up to 500,000

/** x and y (0–1) say which part to keep; whole shows the entire picture on a blurred backdrop. */
export type Crop = { zoom: number; x: number; y: number; whole: boolean };
export const DEFAULT_CROP: Crop = { zoom: 1, x: 0.5, y: 0.3, whole: false };

export async function loadPhoto(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error('This file cannot be opened as a photo. Please choose a JPG or PNG.');
    });
    // Halve huge camera photos step by step: sharper than one big jump, and quicker to drag around.
    let source = copy(img, img.naturalWidth, img.naturalHeight, Math.min(1, 4096 / Math.max(img.naturalWidth, img.naturalHeight)));
    while (Math.min(source.width / WIDTH, source.height / HEIGHT) >= 2.5 && Math.max(source.width, source.height) > 2400) {
      source = copy(source, source.width, source.height, 0.5);
    }
    return source;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function copy(from: CanvasImageSource, width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(from, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function drawPhoto(canvas: HTMLCanvasElement, source: HTMLCanvasElement, crop: Crop) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const place = (target: CanvasRenderingContext2D, w: number, h: number, scale: number, x: number, y: number) =>
    target.drawImage(source, (w - source.width * scale) * x, (h - source.height * scale) * y, source.width * scale, source.height * scale);
  const cover = Math.max(WIDTH / source.width, HEIGHT / source.height);

  if (crop.whole) {
    // A tiny copy stretched back up makes a blur that works in every browser.
    const small = document.createElement('canvas');
    small.width = 30;
    small.height = 40;
    place(small.getContext('2d')!, 30, 40, cover / 30, 0.5, 0.5);
    ctx.drawImage(small, 0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = 'rgb(0 0 0 / 0.25)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    place(ctx, WIDTH, HEIGHT, Math.min(WIDTH / source.width, HEIGHT / source.height), 0.5, 0.5);
  } else {
    place(ctx, WIDTH, HEIGHT, cover * crop.zoom, crop.x, crop.y);
  }
}

/** JPEG as base64, lowering quality only if a very detailed photo would be too big. */
export function encodePhoto(canvas: HTMLCanvasElement): string {
  let data = '';
  for (const quality of [0.86, 0.78, 0.68, 0.55, 0.4]) {
    data = canvas.toDataURL('image/jpeg', quality).split(',')[1];
    if (data.length * 0.75 <= MAX_BYTES) break;
  }
  return data;
}

/** Automatic crop, used where there is no editor (organiser uploads). */
export async function resizePhoto(file: File): Promise<string> {
  const canvas = document.createElement('canvas');
  drawPhoto(canvas, await loadPhoto(file), DEFAULT_CROP);
  return encodePhoto(canvas);
}
