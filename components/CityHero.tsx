'use client';

// The hero: the words over the city (lib/design/draw-city.ts), and driving through it.
// The names it draws are links in The neighbours, further down, so nothing here
// is only in the picture.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { shortName, type City, type Neighbour } from '@/lib/neighbour';
import { startCity, type CityView, type Direction } from '@/lib/design/draw-city';

const KEYS: Record<string, Direction> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const PAD: [Direction, string, string][] = [[[0, 1], 'Away', '↑'], [[-1, 0], 'Left', '←'], [[0, -1], 'Closer', '↓'], [[1, 0], 'Right', '→']];
const DAY = 864e5;
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/** What the corner of the picture says about how current it is. Older than a day isn't live. */
function freshness(city: City): { live: boolean; age: string } {
  const now = Date.now();
  const live = city.readAt !== null && now - Date.parse(city.readAt) < DAY;
  const d = Math.floor((now - Date.parse(city.sites[0].at)) / DAY);
  return { live, age: d > 7 ? '' : ` Newest post ${d < 1 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`}.` };
}

type Props = { home: string; city: City; title: string; start?: string; children: ReactNode };

export function CityHero({ home, city, title, start, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<CityView | null>(null);
  const [driving, setDriving] = useState(false);
  const [passed, setPassed] = useState<{ site: Neighbour; everyone: boolean } | null>(null);
  const [fresh, setFresh] = useState<ReturnType<typeof freshness> | null>(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setFresh(freshness(city)); // here, not on the server: the page may have been drawn a while ago
    setTouch(matchMedia('(pointer: coarse)').matches);
    const v = startCity(canvas.current!, home, city.sites, {
      pass: (site, everyone) => setPassed({ site, everyone }),
      park: () => setDriving(false),
    });
    view.current = v;
    return () => { v.stop(); view.current = null; };
  }, [home, city]);

  useEffect(() => {
    view.current?.drive(driving);
    if (!driving) return;
    setPassed(null);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDriving(false);
      else if (KEYS[e.key]) { view.current?.steer(KEYS[e.key]); e.preventDefault(); }
    };
    addEventListener('keydown', key);
    // Scrolled away: the arrow keys go back to being the page's.
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setDriving(false); });
    seen.observe(canvas.current!);
    return () => { removeEventListener('keydown', key); seen.disconnect(); };
  }, [driving]);

  const names = city.sites.slice(0, 5).map((s) => s.domain).join(', ');
  return (
    <section className={driving ? 'hero driving' : 'hero'}>
      <canvas ref={canvas} role="img" aria-label={`A small city on a bright grid at sunrise. Each building is a polis site: ${home}, and its neighbours ${names}. A winged craft has drawn a coral ribbon past them.`} />
      <div className="say">
        <h1>{title}</h1>
        <div className="stack">
          {children}
          {driving && (
            <p className="how" role="status">
              {passed ? (
                <>
                  <b>{shortName(passed.site.domain)}</b> wrote <a href={passed.site.url}>{passed.site.title}</a> on {day(passed.site.at)}
                  {passed.everyone && <><br />That’s everyone. Thanks for driving.</>}
                </>
              ) : (
                `Steer with ${touch ? 'the arrows' : 'your arrow keys'}. Pass a neighbour to see what they wrote.`
              )}
            </p>
          )}
        </div>
        <div className="acts">
          {start && <a className="btn main" href={start}>Read how it started</a>}
          <button className="btn" type="button" onClick={() => setDriving(!driving)}>{driving ? 'Stop driving' : 'Take it for a drive'}</button>
        </div>
      </div>
      {fresh && !driving && (
        <p className={fresh.live ? 'live' : 'live held'}>
          {fresh.live ? <>Live from <i>the </i>polis<i> network</i>.{fresh.age}</> : <>The neighbourhood on {day(city.readAt ?? '2026-12-26')}.</>}
        </p>
      )}
      <div className="pad" role="group" aria-label="Steering">
        {PAD.map(([to, name, arrow]) => (
          <button type="button" key={name} aria-label={name} onPointerDown={() => view.current?.steer(to)} onClick={() => view.current?.steer(to)}>{arrow}</button>
        ))}
      </div>
    </section>
  );
}
