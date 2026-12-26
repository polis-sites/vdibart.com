// The front page's shape: the posts by month, newest first. Essays are large,
// with a line of their own; notes are small; the posts an app made from one
// party are a single stop. Edit it to give your own posts a shape.

import type { PostSummary } from '@polis-pub/sdk';
import { polis, isMissing } from '../polis';

export type Stop = { kind: 'post'; post: PostSummary; line?: string } | { kind: 'party'; posts: PostSummary[] };
export type Month = { name: string; stops: Stop[] };

/** Posts worth stopping at, each with the sentence that says why. Any other long post opens with its own. */
const LINES: Record<string, string> = {
  'building-a-social-app-on-polis': '24hours2party.live is the first app built on polis. I made it with Claude for a holiday party: first commit December 8, party December 15.',
  'the-social-network-of-the-future-is-not-one-social': 'This week, for the first time, a polis user (me, under a test account) embedded a photo in the content stream.',
  'how-this-post-got-here': 'If you’re reading this on vdibart.com, it took a longer road than it looks.',
  'written-by-an-agent-signed-by-me': 'This post was written by Claude. A few minutes ago I connected it to my site through polis.pub’s MCP server.',
  'this-post-carries-its-own-terms': 'There is a short block that says what you may do with it. It travels with the file.',
  'the-simplest-architecture-that-could-work': 'Complexity and fragmentation endure because lock-in is the design.',
  'they-need-us-more-than-we-need-them': 'We traded the freedom of the open web for convenience so gradually that most people barely noticed.',
  'it-s-not-beyond-our-reach': 'We did lose something, but it’s not beyond our reach.',
};
const LONG = 500; // words

/** A long post's opening sentence, as plain text; undefined when it isn't one that reads well alone. */
function opening(markdown: string): string | undefined {
  const para = markdown.split(/\n\s*\n/).map((p) => p.trim()).find((p) => /^[\p{L}\p{N}“"*_[]/u.test(p));
  const text = para?.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>|[*_`]/g, '').replace(/\s+/g, ' ');
  const first = text?.match(/^.*?[.!?](?=\s|$)/)?.[0];
  return first && first.length >= 30 && first.length <= 200 ? first : undefined;
}

export async function getTimeline(): Promise<{ posts: PostSummary[]; months: Month[] }> {
  const posts = await polis.getPosts();
  // The index has titles and dates; how long a post is, and which app made it, is in the post itself.
  const texts = await Promise.all(posts.map((p) => polis.getPost(p).then((full) => full.markdown, (e) => { if (isMissing(e)) return ''; throw e; })));

  const newest = posts[0]?.published.slice(0, 4);
  const months = new Map<string, Month>();
  posts.forEach((post, i) => {
    const key = post.published.slice(0, 7);
    let month = months.get(key);
    if (!month) {
      const name = new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
      months.set(key, (month = { name: key.startsWith(newest) ? name : `${name} ${key.slice(0, 4)}`, stops: [] }));
    }
    if (/Posted from \[24hours2party\.live\]/.test(texts[i])) {
      const party = month.stops.find((s) => s.kind === 'party');
      if (party) party.posts.unshift(post); // told in the order it happened
      else month.stops.push({ kind: 'party', posts: [post] });
      return;
    }
    const slug = post.path.split('/').pop()!.replace(/\.md$/, '');
    const long = texts[i].split(/\s+/).length >= LONG;
    month.stops.push({ kind: 'post', post, line: LINES[slug] ?? (long ? opening(texts[i]) : undefined) });
  });
  const all = [...months.values()];
  if (all.length > 1) all[all.length - 1].name += ', where it began';
  return { posts, months: all };
}
