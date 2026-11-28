// RSS, from the same index the front page reads.
import { polis, ourPath, DISPLAY, SITE_HOST } from '@/lib/polis';

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export const dynamic = 'force-static';

export async function GET() {
  const posts = await polis.getPosts();
  const items = posts
    .map((p) => {
      const link = DISPLAY + (ourPath(p.url) ?? '');
      return `<item><title>${esc(p.title)}</title><link>${esc(link)}</link><guid isPermaLink="false">${esc(p.source)}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>vdibart</title><link>${DISPLAY}</link><description>Writing signed on ${SITE_HOST}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
