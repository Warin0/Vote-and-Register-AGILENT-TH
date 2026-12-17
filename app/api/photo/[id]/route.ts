import { fail, handle } from '@/lib/http';
import { getPhoto } from '@/lib/store';

export function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async (db) => {
    const photo = await getPhoto(db, Number((await params).id));
    if (!photo) return fail(404, 'No photo.');
    // The address changes (?v=) whenever the photo does, so it can be cached for good.
    return new Response(new Uint8Array(photo), {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  });
}
