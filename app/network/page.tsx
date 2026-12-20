// The network: the sites vdibart.polis.pub follows, and what each wrote last.
// getFollowing() reads the site's signed follow list; network.at(site) is the
// same reader on another site. Content trees, plural.

import type { Metadata } from 'next';
import { network, formatDate, SITE_HOST } from '@/lib/polis';

export const metadata: Metadata = { title: 'Network', description: `The polis sites ${SITE_HOST} follows.` };

// Rebuilt at most hourly: these are other people's sites, with no webhook here.
// The reader (lib/polis.ts) asks for their files again on the same schedule.
export const revalidate = 3600;

const SHOWN = 12;

export default async function Network() {
  const following = (await network.getFollowing()).filter((f) => !/^https:\/\/discover\./.test(f.url));
  const sites = await Promise.all(
    following.slice(0, SHOWN).map(async (f) => {
      try {
        return { url: f.url, posts: (await network.at(f.url).getPosts()).slice(0, 3) };
      } catch {
        return { url: f.url, posts: null };
      }
    }),
  );

  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">network.getFollowing() · network.at(site)</span>
        <h1>Network</h1>
        <p>
          Who {SITE_HOST} follows, from its signed follow list, and the latest from each, read straight from their own
          sites. No platform sits in between: every site here publishes the same plain files.
        </p>
      </header>
      <div className="sites">
        {sites.map((s) => (
          <section className="site-card" key={s.url}>
            <h3><a href={s.url}>{new URL(s.url).host}</a></h3>
            {s.posts === null ? (
              <p className="quiet">not answering right now</p>
            ) : s.posts.length === 0 ? (
              <p className="quiet">no posts yet</p>
            ) : (
              <ul>
                {s.posts.map((p) => (
                  <li key={p.path}>
                    <a href={p.url}>{p.title || 'Untitled'}</a>
                    <div className="quiet">{formatDate(p.published)}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      {following.length > SHOWN && (
        <p className="eyebrow" style={{ marginTop: 24 }}>and {following.length - SHOWN} more</p>
      )}
    </div>
  );
}
