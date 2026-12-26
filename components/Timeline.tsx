// Every post, by month, hung from the ribbon (components/Ribbon.tsx draws it).

import { Ribbon } from './Ribbon';
import { postHref, longDate } from '@/lib/polis';
import type { Month, Stop } from '@/lib/design/timeline';

const STEP = [0, 2, 1, 3]; // how far in each month sits; the oldest comes back to the edge
const BALLOONS = ['#ff6b4a', '#a6dde8', '#fffef9', '#bdb2f2'];
const NUMBERS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

function Party({ posts }: { posts: Extract<Stop, { kind: 'party' }>['posts'] }) {
  const from = posts[0].published, to = posts[posts.length - 1].published;
  const n = posts.length, sameDay = from.slice(0, 10) === to.slice(0, 10);
  return (
    <div className="stop big party">
      <h3>The party</h3>
      <p>
        {NUMBERS[n] ?? n} photo{n === 1 ? '' : 's'}, {sameDay ? longDate(to) : `${Number(from.slice(8, 10))} to ${longDate(to)}`}. Each was public for 24
        hours, then became a line in the story.
      </p>
      <ul>
        {posts.map((p, i) => (
          <li key={p.path}>
            <a href={postHref(p)} style={{ '--c': BALLOONS[i % BALLOONS.length] } as React.CSSProperties}>{p.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Timeline({ months }: { months: Month[] }) {
  return (
    <section className="route" aria-label="Writing">
      <Ribbon />
      {months.map((m, i) => (
        <section className="month" key={m.name} style={{ '--in': i === months.length - 1 ? 0 : STEP[i % STEP.length] } as React.CSSProperties}>
          <h2>{m.name}</h2>
          {m.stops.map((s) =>
            s.kind === 'party' ? (
              <Party key="party" posts={s.posts} />
            ) : (
              <a className={s.line ? 'stop big' : 'stop'} href={postHref(s.post)} key={s.post.path}>
                <h3>{s.post.title}</h3>
                {s.line && <p>{s.line}</p>}
                <time dateTime={s.post.published}>{longDate(s.post.published)}</time>
              </a>
            ),
          )}
        </section>
      ))}
    </section>
  );
}
