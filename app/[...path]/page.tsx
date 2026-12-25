// One post, at its address. Read from its signed source on the polis site,
// rendered here.
//
// polis.pub links to a post at its address on this website, with no
// redirect: the post's own path when its author chose one
// (/writing/boogie-woogier), else /posts/<date>/<slug>.html. This catch-all
// asks polis.route which post a path is (lib/polis.ts maps each post to its
// path here); an address the post moved away from answers one permanent
// redirect to where it is now. The site's other pages (/build, /tree, …) are
// routes of their own and win over this one.
//
// THE PROJECTION CONTRACT, which every page showing a post carries:
//   · a canonical link to this page (this is the authorised display);
//   · a link to the signed source, and a way to verify it;
//   · the post's own licence: <link rel="license">, a content-usage signal
//     for crawlers, and the terms notice, visibly;
//   · comments addressed by the post's signed source, never this page's.

import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PolisComments } from '@polis-pub/next/comments';
import { CommentList } from '@/components/CommentList';
import { polis, postHref, formatDate, readingTime, validateURL, SITE_HOST } from '@/lib/polis';
import { renderMarkdown } from '@/lib/markdown';

type Params = { path: string[] };

// Every post is built ahead of time, at its path; the webhook refreshes one
// when it changes.
export async function generateStaticParams(): Promise<Params[]> {
  return (await polis.getPosts()).map((p) => ({ path: postHref(p).split('/').filter(Boolean) }));
}

async function load(params: Promise<Params>) {
  const { path } = await params;
  const r = await polis.route('/' + path.join('/'));
  if (!r) notFound();
  if (r.status === 308) permanentRedirect(r.location);
  try {
    return { post: await polis.getPost(r.post), canonical: r.canonical };
  } catch {
    notFound();
  }
}

/** The crawler signal from the post's own terms: AIPREF's two keys, as stated. */
function contentUsage(license: Record<string, string> | null): string | undefined {
  if (!license) return undefined;
  const parts = (['train-ai', 'search'] as const).filter((k) => license[k]).map((k) => `${k}=${license[k]}`);
  return parts.length ? parts.join(', ') : undefined;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { post, canonical } = await load(params);
  const usage = contentUsage(post.license);
  return {
    title: post.title,
    // Page metadata replaces the layout's alternates, so the feed is named again.
    alternates: { canonical, types: { 'application/atom+xml': '/feed.xml' } },
    other: usage ? { 'content-usage': usage } : undefined,
  };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { post } = await load(params);
  const [html, all] = await Promise.all([renderMarkdown(post.markdown), polis.getPosts()]);
  const i = all.findIndex((p) => p.path === post.path);
  const newer = i > 0 ? all[i - 1] : null;
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : null;
  const notice = polis.licenseNotice(post);
  const short = post.version.replace(/^sha256:/, '');

  return (
    <article className="post">
      {post.license?.terms && <link rel="license" href={post.license.terms} />}
      <header className="post-head">
        <div className="crumbs">
          <a href="/">writing</a>
          <span>/</span>
          <span>{post.published.slice(0, 10)}</span>
        </div>
        <h1>{post.title}</h1>
        <div className="meta">
          <span>{formatDate(post.published)}</span>
          <span>{readingTime(post.markdown)} min read</span>
          <span className="sig">● signed by {SITE_HOST}</span>
        </div>
      </header>

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      <aside className="provenance" aria-label="Where this post lives">
        <div className="bar">Provenance</div>
        <dl>
          <dt>written on</dt>
          <dd><a href={post.url}>{post.url.replace(/^https:\/\//, '')}</a></dd>
          <dt>signed file</dt>
          <dd><a href={post.source}>{post.path}</a></dd>
          <dt>version</dt>
          <dd title={post.version}>sha256:{short.slice(0, 12)}…{short.slice(-6)}</dd>
          <dt>check it</dt>
          <dd><a href={validateURL(post.source)}>validate.polis.pub ↗</a></dd>
        </dl>
        {notice && <div className="terms">{notice}</div>}
      </aside>

      <section className="conversation" aria-label="Conversation">
        <div className="section-head">
          <h2>Conversation</h2>
          <span className="eyebrow">reply from your own polis site</span>
        </div>
        <CommentList post={post} />
        <PolisComments className="widget" author={SITE_HOST} post={post.source} />
        <p className="elsewhere">
          Comments are published on each reader’s own polis site. The whole conversation is also at{' '}
          <a href={post.url}>{SITE_HOST}</a>.
        </p>
      </section>

      <nav className="pager" aria-label="More writing">
        {older && (
          <a href={postHref(older)}>
            <span className="eyebrow">← Older</span>
            <span className="t">{older.title}</span>
          </a>
        )}
        {newer && (
          <a className="next" href={postHref(newer)}>
            <span className="eyebrow">Newer →</span>
            <span className="t">{newer.title}</span>
          </a>
        )}
      </nav>
    </article>
  );
}
