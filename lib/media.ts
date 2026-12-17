/**
 * Turns a Dropbox or Google Drive share link into one an <img> can display.
 * Returns null for anything that is not a single image (empty, not https, a folder link).
 */
export function toDirectImageUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;

  if (url.hostname === 'dropbox.com' || url.hostname === 'www.dropbox.com') {
    if (/^\/(scl\/fo|sh|request)\//.test(url.pathname)) return null;
    url.searchParams.delete('dl');
    url.searchParams.set('raw', '1');
    return url.toString();
  }

  if (url.hostname === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get('id');
    return id && /^[\w-]+$/.test(id) ? `https://lh3.googleusercontent.com/d/${id}` : null;
  }

  return url.toString();
}
