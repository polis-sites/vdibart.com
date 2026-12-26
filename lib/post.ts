// What every post page needs, whatever it looks like: which post an address is,
// the pages to build ahead, and the head's half of the projection contract (the
// canonical link and the crawler signal). A design draws the rest.

import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { polis, isMissing, postHref } from './polis';

export type PostParams = { path: string[] };

export async function postParams(): Promise<PostParams[]> {
  return (await polis.getPosts()).map((p) => ({ path: postHref(p).split('/').filter(Boolean) }));
}

export async function loadPost(params: Promise<PostParams>) {
  const { path } = await params;
  const r = await polis.route('/' + path.join('/'));
  if (!r) notFound();
  if (r.status === 308) permanentRedirect(r.location);
  try {
    return { post: await polis.getPost(r.post), canonical: r.canonical };
  } catch (e) {
    if (isMissing(e)) notFound();
    throw e; // not answering isn't "no such post": the last good page stays
  }
}

/** The crawler signal from the post's own terms: AIPREF's two keys, as stated. */
function contentUsage(license: Record<string, string> | null): string | undefined {
  if (!license) return undefined;
  const parts = (['train-ai', 'search'] as const).filter((k) => license[k]).map((k) => `${k}=${license[k]}`);
  return parts.length ? parts.join(', ') : undefined;
}

export async function postMetadata({ params }: { params: Promise<PostParams> }): Promise<Metadata> {
  const { post, canonical } = await loadPost(params);
  const usage = contentUsage(post.license);
  return {
    title: post.title,
    // Page metadata replaces the layout's alternates, so the feed is named again.
    alternates: { canonical, types: { 'application/atom+xml': '/feed.xml' } },
    other: usage ? { 'content-usage': usage } : undefined,
  };
}
