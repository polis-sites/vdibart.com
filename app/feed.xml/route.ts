// The feed is the polis site's own feed, served here: Atom, the newest posts
// in full, each entry linking its post on this website and its signed source.
//
// Only the feed's "self" link changes, to the address it is served at. The ids
// stay as polis wrote them, so a reader sees the same feed and the same posts.
import { TAG_ALL, TAG_POSTS } from '@polis-pub/next';
import { SITE, DISPLAY } from '@/lib/polis';

export const dynamic = 'force-static';

const selfLink = (origin: string) => `<link rel="self" type="application/atom+xml" href="${origin}/feed.xml">`;

export async function GET() {
  // Tagged like the post list, so the publish webhook refreshes it too. polis
  // writes its feed before it sends the webhook.
  const res = await fetch(`${SITE}/feed.xml`, { cache: 'force-cache', next: { tags: [TAG_ALL, TAG_POSTS] } });
  // Some polis sites publish no feed (older designs don't): then this has none either.
  if (res.status === 404) return new Response(null, { status: 404 });
  if (!res.ok) throw new Error(`${SITE}/feed.xml answered ${res.status}`);
  const feed = (await res.text()).replace(selfLink(SITE), () => selfLink(DISPLAY));
  return new Response(feed, { headers: { 'content-type': 'application/atom+xml; charset=utf-8' } });
}
