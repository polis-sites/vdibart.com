// The four people who wrote most recently, each a block as tall as they have written.

import { shortName, type Neighbour } from '@/lib/neighbour';
import { longDate } from '@/lib/polis';
import { PAINT } from '@/lib/design/paint';

export function Neighbours({ sites }: { sites: Neighbour[] }) {
  return (
    <section className="people">
      <div>
        <h2>The neighbours</h2>
        <p>They’re people I follow, each with a site of their own. These four wrote most recently.</p>
        <div className="towers">
          {sites.slice(0, 4).map((s, i) => (
            <a
              key={s.domain}
              className="tower"
              href={s.url}
              style={{ '--h': `${Math.round(150 + 34 * Math.log2(1 + s.posts))}px`, '--f': PAINT[i + 1][0], '--s': PAINT[i + 1][1] } as React.CSSProperties}
            >
              <b>{shortName(s.domain)}</b>
              <span>{s.title}</span>
              <time dateTime={s.at}>{longDate(s.at)}</time>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
