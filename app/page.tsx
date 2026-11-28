// The home page: the polis site's posts, newest first, grouped by year.
// One SDK call (getPosts) reads the site's published index.

import { polis, ourPath, formatDate, SITE, SITE_HOST } from '@/lib/polis';

export default async function Home() {
  const [posts, profile] = await Promise.all([polis.getPosts(), polis.getProfile().catch(() => ({}) as Record<string, any>)]);

  const years = new Map<string, typeof posts>();
  for (const p of posts) {
    const y = p.published.slice(0, 4) || '—';
    years.set(y, [...(years.get(y) ?? []), p]);
  }
  // The name the site itself publishes (its profile, .well-known/polis).
  const name = String(profile.author_name || SITE_HOST.split('.')[0]);

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Writing · polis · the open web</span>
          <h1>
            {name}
            <span className="soft">.com</span>
          </h1>
          <p>
            Notes on building polis: a protocol for owning what you write and who you talk to. Every word here is
            written and signed on my own polis site, then shown here, in a shape of my choosing.
          </p>
        </div>
        <div className="circuit" aria-label="How this page is made">
          <div><span className="k">source </span><span className="t">{SITE_HOST}</span></div>
          <div><span className="k">  ├─ </span>signed markdown, an index, a profile</div>
          <div><span className="k">  └─ </span><span className="w">webhook</span> on publish</div>
          <div><span className="k">render </span><span className="t">vdibart.com</span></div>
          <div><span className="k">  └─ </span>@polis-pub/sdk · Next.js · Vercel</div>
        </div>
      </section>

      <div className="section-head">
        <h2>Writing</h2>
        <a className="eyebrow" href={SITE}>{posts.length} posts on {SITE_HOST} ↗</a>
      </div>
      {[...years].map(([year, list]) => (
        <section className="year" key={year} aria-label={year}>
          <div className="label">{year}</div>
          <ul className="posts">
            {list.map((p) => (
              <li key={p.path}>
                <a href={ourPath(p.url) ?? p.url}>
                  <span className="d">{formatDate(p.published)}</span>
                  <span className="t">{p.title}</span>
                  <span className="m">→</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
