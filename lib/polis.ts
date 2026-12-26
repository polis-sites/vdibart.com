// Where this website's pages meet polis: the reader, its hooks and URL helpers.
//
// Everything below reads vdibart.polis.pub's own published files: its index,
// its signed markdown, its profile, its follow list. No API key, no account.
// polisFetch tags each read so the publish webhook (app/polis-webhook) can
// refresh exactly the pages a new post changes. What it reads from other
// people's sites (polis.at) it asks for again after an hour.

import { createPolis, type Post, type PostSummary } from '@polis-pub/sdk';
import { polisFetch } from '@polis-pub/next';

export const SITE = process.env.POLIS_SITE ?? 'https://vdibart.polis.pub';
export const DISPLAY = process.env.POLIS_DISPLAY ?? 'https://vdibart.com';
export const SITE_HOST = new URL(SITE).host;

/**
 * A post's path here, from its address (post.pagePath): the same path, with
 * no .html. A post its author put at /writing/boogie-woogier is at
 * /writing/boogie-woogier here; a post at /posts/<date>/<slug>.html is at
 * /posts/<date>/<slug>, as this website has always had it.
 */
const ourPath = (pagePath: string) => pagePath.replace(/\.html$/, '');

/**
 * polisFetch, asked again when a read fails in passing (no answer, 429, 5xx).
 * One dropped read while the site builds would otherwise be kept as the page.
 */
const steadyFetch: typeof fetch = async (input, init) => {
  for (let tries = 1; ; tries++) {
    try {
      const r = await polisFetch(input, init);
      if (tries === 3 || (r.status !== 429 && r.status < 500)) return r;
    } catch (e) {
      if (tries === 3) throw e;
    }
    await new Promise((next) => setTimeout(next, 400 * tries));
  }
};

/** Whether the polis site itself said a file isn't there, as opposed to not answering. */
export const isMissing = (e: unknown) => e instanceof Error && /answered (404|410)$/.test(e.message);

const options = {
  site: SITE,
  display: DISPLAY,
  fetch: steadyFetch,
  hooks: {
    // Each post's path here (see ourPath). polis.pub links to a post's
    // address; polis.route answers both forms with the post, no redirect.
    resolvePath: (pagePath: string) => ourPath(pagePath),
    // The posts carry their title as a leading "# Title" line; this design
    // sets the title itself, so it comes off the body.
    transformPost(post: Post) {
      const lines = post.markdown.split('\n');
      const first = lines.findIndex((l) => l.trim() !== '');
      if (first >= 0 && lines[first].replace(/^#\s+/, '').trim() === post.title.trim() && lines[first].startsWith('# ')) {
        post.markdown = lines.slice(first + 1).join('\n');
      }
      return post;
    },
    // A link to one of the site's own pages goes to the same path HERE, where
    // a post is at its own path (a post's address without its .html).
    resolveLink(href: string) {
      const abs = href.startsWith('/') ? SITE + href : href;
      if (!abs.startsWith(SITE + '/')) return abs;
      const [path, rest = ''] = abs.slice(SITE.length).split(/(?=[?#])/);
      return DISPLAY + ourPath(path) + rest;
    },
  },
};

export const polis = createPolis(options);

/**
 * The site's follow list, asked for again after an hour: the webhook announces
 * posts, not follows, so nothing else would refresh it.
 */
export const getFollowing = () =>
  createPolis({
    ...options,
    fetch: (input: RequestInfo | URL, init?: RequestInit) => steadyFetch(input, { ...init, next: { revalidate: 3600 } }),
  }).getFollowing();

/** A post's path on this website. */
export const postHref = (post: PostSummary) => polis.websitePath(post);

/** Reading time, at 230 words a minute. */
export function readingTime(markdown: string): number {
  return Math.max(1, Math.round(markdown.split(/\s+/).filter(Boolean).length / 230));
}

/** "2026-03-03T20:10:50Z" → "3 Mar 2026". */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** "2026-03-03T20:10:50Z" → "3 March", or "3 March 2026" with the year. */
export function longDate(iso: string, year = false): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: year ? 'numeric' : undefined, timeZone: 'UTC' });
}

/** The verification page for one of the site's files. */
export const validateURL = (source: string) => `https://validate.polis.pub/?url=${encodeURIComponent(source)}`;
