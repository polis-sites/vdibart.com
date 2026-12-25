// The comments already on a post, drawn on the server from the polis site's own
// answer (polis.getComments), above the widget's reply box.
//
// Other people write these, on their own sites. So their words arrive as HTML
// this website did not make: they go through renderCommentHTML, which keeps
// plain formatting and links and drops everything else, images included (one
// would tell the commenter's server who reads this page). Every name links to
// the commenter's site, and the date to the comment itself.

import { polis, formatDate } from '@/lib/polis';
import { renderCommentHTML } from '@/lib/markdown';
import type { Post } from '@polis-pub/sdk';

type Comment = { url?: string; author_domain?: string; published?: string; comment_body_html?: string };

const web = (u?: string) => (u && /^https:\/\//i.test(u) ? u : undefined);

/** The comments, oldest first; none, too, when the polis site does not answer: the post still shows. */
async function read(post: Post): Promise<Comment[]> {
  try {
    const all: Comment[] = await polis.getComments(post);
    return all
      .filter((c) => c.author_domain && c.comment_body_html)
      .sort((a, b) => (a.published ?? '').localeCompare(b.published ?? ''));
  } catch (e) {
    console.error('comments not read for', post.source, e);
    return [];
  }
}

export async function CommentList({ post }: { post: Post }) {
  const comments = await read(post);
  if (!comments.length) return null;
  const words = await Promise.all(comments.map((c) => renderCommentHTML(c.comment_body_html!)));
  return (
    <ol className="comments" id="comments">
      {comments.map((c, i) => (
        <li key={c.url ?? i}>
          <div className="by">
            <a href={`https://${c.author_domain}`} rel="nofollow ugc">{c.author_domain}</a>
            {c.published && (web(c.url)
              ? <a className="when" href={web(c.url)} rel="nofollow ugc">{formatDate(c.published)}</a>
              : <span className="when">{formatDate(c.published)}</span>)}
          </div>
          <div className="words" dangerouslySetInnerHTML={{ __html: words[i] }} />
        </li>
      ))}
    </ol>
  );
}
