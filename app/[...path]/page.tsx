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
//     for crawlers, and its terms in plain words, linked to the full ones,
//     in the "I signed this" box;
//   · comments addressed by the post's signed source, never this page's.

import { PolisComments } from '@polis-pub/next/comments';
import { CommentList } from '@/components/CommentList';
import { ReadingRail } from '@/components/ReadingRail';
import { polis, postHref, longDate, readingTime, validateURL, SITE_HOST } from '@/lib/polis';
import { renderMarkdown } from '@/lib/markdown';
import { loadPost, postMetadata, postParams, type PostParams } from '@/lib/post';
import { plainTerms } from '@/lib/terms';

// Every post is built ahead of time, at its path; the webhook refreshes one
// when it changes.
export const generateStaticParams = postParams;
export const generateMetadata = postMetadata;

/** "hours", "five days", "three months": how far apart two posts are. */
function apart(from: string, to: string): string {
  const days = Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 864e5);
  const say = (n: number, unit: string) => `${['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n} ${unit}${n === 1 ? '' : 's'}`;
  if (days < 1) return 'hours';
  if (days < 14) return say(days, 'day');
  return days < 60 ? say(Math.round(days / 7), 'week') : say(Math.round(days / 30.4), 'month');
}

export default async function PostPage({ params }: { params: Promise<PostParams> }) {
  const { post } = await loadPost(params);
  const [html, all] = await Promise.all([renderMarkdown(post.markdown), polis.getPosts()]);
  const i = all.findIndex((p) => p.path === post.path);
  const newer = i > 0 ? all[i - 1] : null;
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : null;
  const short = post.version.replace(/^sha256:/, '');

  const minutes = readingTime(post.markdown);

  return (
    <>
      {post.license?.terms && <link rel="license" href={post.license.terms} />}
      <header className="top">
        <div>
          <h1>{post.title}</h1>
          <p>
            <time dateTime={post.published}>{longDate(post.published, true)}</time>, {/^(8|11|18|8\d)$/.test(String(minutes)) ? 'an' : 'a'} {minutes}-minute read
          </p>
        </div>
      </header>

      <article className="body">
        <ReadingRail />
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

        <details className="signed">
          <summary><h2>I signed this</h2><span>The details</span></summary>
          <p>The original is on {SITE_HOST}. Anyone can check that these are my words and that nothing has changed since.</p>
          <a className="btn" href={validateURL(post.source)}>Check it yourself</a>
          {post.license && (
            <>
              <h3>What you can do with it</h3>
              <p>
                {plainTerms(post.license)}
                {post.license.terms && <> <a href={post.license.terms}>Read the full terms</a></>}
              </p>
            </>
          )}
          <dl>
            <dt>Written on</dt>
            <dd><a href={post.url}>{post.url.replace(/^https:\/\//, '')}</a></dd>
            <dt>Signed file</dt>
            <dd><a href={post.source}>{post.path}</a></dd>
            {post.license?.profile && (
              <>
                <dt>Licence</dt>
                <dd>{post.license.profile}</dd>
              </>
            )}
            <dt>Version</dt>
            <dd title={post.version}>sha256: {short.slice(0, 12)} … {short.slice(-6)}</dd>
          </dl>
        </details>
      </article>

      <section className="talk" aria-labelledby="talk">
        <div>
          <h2 id="talk">Let’s start a conversation</h2>
          <p>Your reply is published on your own polis site and shown here. It stays yours.</p>
          <CommentList post={post} />
          <PolisComments className="widget" author={SITE_HOST} post={post.source} />
          <p className="elsewhere">
            The whole conversation is also at <a href={post.url}>{SITE_HOST}</a>. No polis site yet?{' '}
            <a href="https://polis.pub">Get one</a>.
          </p>
        </div>
      </section>

      <nav className="next" aria-label="More writing">
        {newer && <div>Next, {apart(post.published, newer.published)} later<a href={postHref(newer)}>{newer.title}</a></div>}
        {older && <div>Before this, {apart(older.published, post.published)} earlier<a href={postHref(older)}>{older.title}</a></div>}
      </nav>
    </>
  );
}
