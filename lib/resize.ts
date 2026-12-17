'use client';
const WIDTH = 600;
const HEIGHT = 800;

/**
 * Shrinks a phone photo in the browser to a 600×800 (3:4) JPEG, typically under 150 KB,
 * so uploads stay well inside Vercel's 4.5 MB request limit. Returns base64.
 */
export async function resizePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error('This file cannot be opened as a photo. Please choose a JPG or PNG.');
    });
    // Centre crop, keeping a little more of the top where faces usually are.
    const scale = Math.max(WIDTH / img.naturalWidth, HEIGHT / img.naturalHeight);
    const w = WIDTH / scale;
    const h = HEIGHT / scale;
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) * 0.3, w, h, 0, 0, WIDTH, HEIGHT);
    return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}
