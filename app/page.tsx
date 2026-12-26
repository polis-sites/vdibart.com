// The front page: a city of the people this site follows, then every post,
// newest first, along one ribbon.
// Two reads: the posts, by month (lib/design/timeline.ts), and the city (lib/city.ts).

import { CityHero } from '@/components/CityHero';
import { Neighbours } from '@/components/Neighbours';
import { Timeline } from '@/components/Timeline';
import { postHref, SITE, SITE_HOST } from '@/lib/polis';
import { getTimeline } from '@/lib/design/timeline';
import { getCity } from '@/lib/city';

// The webhook refreshes the posts. The city is other people's sites, which
// announce nothing here, so the page is drawn again after fifteen minutes.
export const revalidate = 900;

export default async function Home() {
  const [{ posts, months }, city] = await Promise.all([getTimeline(), getCity()]);
  const first = posts[posts.length - 1];

  return (
    <>
      <CityHero home={SITE_HOST} city={city} title="We can make the open web fun again." start={first && postHref(first)}>
        <p>
          I’m Vincent. I’m building polis, so that what you write and who you talk to belong to you. These are my posts
          from <a href={SITE}>{SITE_HOST}</a>.
        </p>
      </CityHero>
      <Timeline months={months} />
      <Neighbours sites={city.sites} />
      <section className="make">
        <div>
          <h2>Make one of these</h2>
          <p>
            I write and sign everything on my polis site. This page reads it from there and draws it the way I like.
            Yours can look like anything.
          </p>
          <a className="btn" href="/build">See how it’s built</a>
        </div>
      </section>
    </>
  );
}
