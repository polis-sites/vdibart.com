// The content tree: everything vdibart.polis.pub publishes, not just posts.
// polis.getIndex() reads the site's index once and groups it by type; a
// website can shape any of it (this page simply draws it as a tree).

import type { Metadata } from 'next';
import type { Entry } from '@polis-pub/sdk';
import { polis, postHref, SITE_HOST } from '@/lib/polis';

export const metadata: Metadata = { title: 'The tree', description: `Everything ${SITE_HOST} publishes, as one tree.` };

const ORDER = ['post', 'comment', 'tag', 'attestation'];
const ABOUT: Record<string, string> = {
  post: 'signed markdown, the writing itself',
  comment: 'replies, published on this site, pointing at someone else’s post',
  tag: 'signed labels on addresses anywhere on polis',
  attestation: 'signed statements: same-as, projections, grants',
};

function label(e: Entry): string {
  if (e.type === 'attestation') return e.title.replace(/^pub\.polis\.attestation\./, '');
  return e.title || e.path.split('/').pop() || e.path;
}

function href(e: Entry): string {
  if (e.type === 'post') return postHref(e as unknown as import('@polis-pub/sdk').PostSummary);
  return e.url || e.source;
}

export default async function Tree() {
  const tree = await polis.getIndex();
  const types = [...ORDER.filter((t) => tree.byType[t]), ...Object.keys(tree.byType).filter((t) => !ORDER.includes(t))];

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">polis.getIndex()</span>
        <h1>The tree</h1>
        <p>
          A polis site is more than its posts. This is everything {SITE_HOST} publishes, read from its own index in
          one request: each entry a signed file anyone can fetch. The front page is one branch of it, shaped as a blog.
        </p>
      </header>

      <ul className="counts">
        {types.map((t) => (
          <li key={t}><b>{tree.byType[t].length}</b> {t}{tree.byType[t].length === 1 ? '' : 's'}</li>
        ))}
      </ul>

      <div className="tree" role="tree" aria-label={`The content tree of ${SITE_HOST}`}>
        <div className="row"><span className="arrow">◆</span> {SITE_HOST}</div>
        {types.map((t, ti) => {
          const last = ti === types.length - 1;
          const list = tree.byType[t];
          return (
            <details key={t} open={t === 'post'} role="treeitem">
              <summary className="row">
                <span className="branch">{last ? '└── ' : '├── '}</span>
                <span className="type">{t}/</span> <span className="date">{list.length} · {ABOUT[t] ?? ''}</span>
              </summary>
              {list.map((e, i) => (
                <div className="row" key={e.path}>
                  <span className="branch">{last ? '    ' : '│   '}{i === list.length - 1 ? '└── ' : '├── '}</span>
                  <span className="date">{e.published.slice(0, 10)} </span>
                  <a href={href(e)}>{label(e)}</a>
                  {e.inReplyTo && (
                    <span className="date"> <span className="arrow">→</span> {new URL(e.inReplyTo).host}</span>
                  )}
                </div>
              ))}
            </details>
          );
        })}
      </div>
    </div>
  );
}
