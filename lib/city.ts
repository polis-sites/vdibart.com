// The city on the front page: the people this site follows, whoever wrote most
// recently first, each with their newest post.
//
// Two public reads, no key: the site's own follow list, and the discovery
// service's list of sites by activity. Only followed sites are shown, because
// an open network's newest posts, unfiltered, are mostly spam.
//
// Nobody announces somebody else's post to this website, so the page asks again
// every fifteen minutes (its own revalidate). When that fails or takes too
// long, the last good answer stands in; if there has never been one, HOLD
// does. The page only calls the city live when it was read within the day.

import { unstable_cache } from 'next/cache';
import { createPolis } from '@polis-pub/sdk';
import { SITE, SITE_HOST } from './polis';
import type { City, Neighbour } from './neighbour';

const DISCOVERY = 'https://ds.polis.pub';
const CITY_SECONDS = 900;
const PATIENCE = 4000;
const SHOWN = 7;
const ENOUGH = 5;

/** The static city: a real answer, read on 26 December 2026. */
const HOLD: City = {
  readAt: null,
  sites: [
    { domain: 'mayoinmotion.polis.pub', posts: 23, title: 'Am I the last to realize that fusion reactors can also manuf…', at: '2026-12-21T16:40:55Z', url: 'https://mayoinmotion.polis.pub/posts/20261221/am-i-the-last-to-realize-that-fusion-reactors-can.html' },
    { domain: 'jtubert.polis.pub', posts: 7, title: 'Bobby g in tha house', at: '2026-12-17T03:26:34Z', url: 'https://jtubert.polis.pub/posts/20261216/bobby-g-in-tha-house.html' },
    { domain: 'ridenhour.polis.pub', posts: 7, title: 'Merry Vinnymas', at: '2026-12-16T22:15:11Z', url: 'https://ridenhour.polis.pub/posts/20261215/merry-vinnymas.html' },
    { domain: 'random.polis.pub', posts: 11, title: '#1 puggle in the world', at: '2026-12-14T23:32:42Z', url: 'https://random.polis.pub/posts/20261213/1-puggle-in-the-world.html' },
    { domain: 'scott.polis.pub', posts: 3, title: 'Roast this Bobby G', at: '2026-12-14T13:21:39Z', url: 'https://scott.polis.pub/posts/20261213/roast-this-bobby-g.html' },
  ],
};

type Row = { domain: string; post_count: number | string; recent_post_title?: string; recent_post_url?: string; recent_post_published_at?: string };

const read = (input: RequestInfo | URL, init?: RequestInit) =>
  fetch(input, { ...init, cache: 'no-store', signal: AbortSignal.timeout(PATIENCE) });

/** The page of a post, from its signed file's address; undefined when it isn't one on that site. */
function pageOf(source: string, domain: string): string | undefined {
  const m = source.match(/^https:\/\/([^/]+)\/content\/pub\.polis\.core\/post\/(.+)\.md$/);
  if (!m || m[1] !== domain) return undefined;
  const own = m[2].includes('/') && !/^\d{8}\//.test(m[2]);
  return `https://${domain}/${own ? m[2] : `posts/${m[2]}.html`}`;
}

/** A title as a reader should see it: no markdown marks, and an ellipsis where the list cut it at 60. */
function tidy(title: string): string {
  const t = title.replace(/\\(.)/g, '$1').replace(/^#+\s+/, '').replace(/[*_]{2,}|`/g, '').trim();
  return [...title].length >= 60 && !/[.!?"”…]$/.test(t) ? t + '…' : t;
}

async function readNetwork(): Promise<City> {
  const [following, list] = await Promise.all([
    createPolis({ site: SITE, fetch: read }).getFollowing(),
    read(`${DISCOVERY}/v1/sites/list?sort=activity&limit=100`).then((r) => {
      if (!r.ok) throw new Error(`the discovery service answered ${r.status}`);
      return r.json() as Promise<{ rows: Row[] }>;
    }),
  ]);
  // discover.polis.pub is an automated feed, not a neighbour.
  const followed = new Set(following.map((f) => new URL(f.url).host).filter((h) => h !== SITE_HOST && !h.startsWith('discover.')));
  const sites = list.rows
    .filter((r) => followed.has(r.domain))
    .flatMap((r): Neighbour[] => {
      const url = pageOf(r.recent_post_url ?? '', r.domain);
      const title = tidy(r.recent_post_title ?? '');
      const at = r.recent_post_published_at ?? '';
      return url && title && !Number.isNaN(Date.parse(at)) ? [{ domain: r.domain, posts: Number(r.post_count) || 1, title, at, url }] : [];
    })
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, SHOWN);
  if (sites.length < ENOUGH) throw new Error(`only ${sites.length} neighbours have posts`);
  return { readAt: new Date().toISOString(), sites };
}

/** The answer for this quarter of an hour. A new key each time, so an old answer is never served while a new one is fetched. */
const current = () => unstable_cache(readNetwork, ['city', SITE, String(Math.floor(Date.now() / (CITY_SECONDS * 1000)))], { revalidate: CITY_SECONDS })();

/** The last good answer: asked for again after an hour, and kept as it was when that fails. */
const lastGood = unstable_cache(readNetwork, ['city', SITE, 'last good'], { revalidate: 3600 });

export async function getCity(): Promise<City> {
  const [now, last] = await Promise.allSettled([current(), lastGood()]);
  if (now.status === 'fulfilled') return now.value;
  console.error('the network could not be read', now.reason);
  return last.status === 'fulfilled' ? last.value : HOLD;
}
