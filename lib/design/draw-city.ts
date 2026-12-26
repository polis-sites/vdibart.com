// The drawing behind the front page's hero: a small city in one-point
// perspective, on a canvas, with no library. Every building is somebody's
// polis site (lib/city.ts): a stack of toy blocks picked from its address, so
// a neighbour usually keeps the same one. They start as outlines; a craft lays
// a ribbon through the streets, and each building it passes is inked in.
//
// components/CityHero.tsx is the page around it: the words, the buttons and
// the keys. World units: x runs left to right, z away from the reader, y up.

import { shortName, type Neighbour } from '../neighbour';
import { PAINT, INK, CORAL, SUN } from './paint';

type Point = [x: number, y: number];
type Spot = [number, number, number];
type Step = [x0: number, z0: number, x1: number, z1: number];
export type Direction = [dx: number, dz: number];
type Kind = 'home' | 'rocket' | 'house' | 'cake' | 'slide' | 'wobble' | 'gate';
type Building = {
  name: string; site: Neighbour | null; home: boolean; kind: Kind;
  x: number; x0: number; x1: number; z0: number; z1: number; h: number;
  face: string; side: string; on: boolean; lit: number; // on: the ribbon has been past; lit: how far the ink has come up
};

const EYE = 6, NEAR = 22, FAR = 54, NARROW = 820;
/* where a building can stand: x, front z, width, depth. The first is this site's own. None overlaps another. */
const WIDE = [[6, 44, 7.6, 5], [-10.2, 34, 3.8, 3.2], [-3, 31, 3.8, 3.2], [10.6, 32, 3.8, 3.2], [21.8, 46, 4.6, 3.8], [18.1, 29, 3.8, 3.2]];
const SLIM = [[0, 46, 6.6, 5], [-3.6, 30, 3, 2.6], [5.4, 36, 3.2, 2.8]];
/* the streets the craft takes as the page opens, corner to corner */
const WIDE_ROUTE: Point[] = [[6, 42], [6, 38], [-7, 38], [-7, 28], [4, 28], [4, 25], [5, 25]];
const SLIM_ROUTE: Point[] = [[0, 44], [0, 26], [3, 26]];
const KINDS: Kind[] = ['rocket', 'house', 'cake', 'slide', 'wobble', 'gate'];
const TALL: Record<Kind, number> = { home: 9.6, rocket: 7.4, wobble: 6.8, gate: 5, house: 5.7, cake: 5.6, slide: 6.4 };

export type CityView = {
  /** Start or stop driving. */
  drive(on: boolean): void;
  /** Turn at the next corner. */
  steer(to: Direction): void;
  stop(): void;
};

/**
 * Draws the city in `canvas` and plays the opening once.
 * onPass: the craft went by a neighbour while driving; everyone: whether that was the last of them.
 * onPark: driving ended by itself (the window changed shape).
 */
export function startCity(canvas: HTMLCanvasElement, home: string, sites: Neighbour[], on: { pass(site: Neighbour, everyone: boolean): void; park(): void }): CityView {
  const g = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const font = getComputedStyle(canvas).fontFamily;
  let W = 0, H = 0, F = 0, HX = 0, HY = 0;
  let city: Building[] = [], route: Step[] = [], trail: Step[] = [];
  let ship = { x: 0, z: 40, dx: 0, dz: -1 };
  let mode: 'intro' | 'rest' | 'drive' = calm ? 'rest' : 'intro';
  let raf = 0, last = 0, began = 0, narrow: boolean | null = null;
  let want: Direction | null = null, cell: Point = [0, 0], along = 0, near: Building | null = null;

  /* ---- drawing ---- */
  const pr = (x: number, y: number, z: number): Point => [HX + (x * F) / z, HY + ((EYE - y) * F) / z];
  function poly(p: Point[], fill: string, line = 2, ink = INK) {
    g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath();
    g.fillStyle = fill; g.fill();
    if (line) { g.lineWidth = line; g.strokeStyle = ink; g.stroke(); }
  }
  const ring = (x: number, z: number, r: number, y: number, n = 30) =>
    Array.from({ length: n + 1 }, (_, i) => { const t = (2 * Math.PI * i) / n; return pr(x + r * Math.cos(t), y, z + r * Math.sin(t)); });
  /* the outline of anything convex: the hull of its projected points */
  function hull(p: Point[]) {
    p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const side = (q: Point[]) => { const h: Point[] = []; for (const c of q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (c[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (c[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(c); } h.pop(); return h; };
    return [...side(p), ...side(p.reverse())];
  }
  /* one building, a stack of toy blocks: either a faint outline (not visited) or inked and coloured (the ribbon has been past) */
  function form(b: Building, on: boolean) {
    const ink = on ? INK : '#6db7b1', w = on ? 2 : 1.4, white = on ? '#fffef9' : '#e9f8f3', face = on ? b.face : '#dff4ed', side = on ? b.side : '#cdebe4', dark = on ? INK : '#b5e0d8';
    const pop = !on ? '#e9f8f3' : b.face === SUN ? CORAL : SUN, m = b.x, mz = (b.z0 + b.z1) / 2, u = (b.x1 - b.x0) / 4;
    /* dx, width, depth, bottom, height; answers its top */
    const box = (dx: number, wd: number, dp: number, y: number, h: number, col = face) => {
      const a = m + (dx - wd / 2) * u, c = m + (dx + wd / 2) * u, n = mz - dp * u / 2, f = mz + dp * u / 2, t = y + h;
      if (a > 0) poly([pr(a, y, n), pr(a, t, n), pr(a, t, f), pr(a, y, f)], side, w, ink);
      if (c < 0) poly([pr(c, y, n), pr(c, t, n), pr(c, t, f), pr(c, y, f)], side, w, ink);
      if (t < EYE) poly([pr(a, t, n), pr(c, t, n), pr(c, t, f), pr(a, t, f)], white, w, ink);
      poly([pr(a, y, n), pr(c, y, n), pr(c, t, n), pr(a, t, n)], col, w, ink); return t;
    };
    const disc = (dx: number, r: number, y: number) => ring(m + dx * u, mz, r * u, y);
    const drum = (dx: number, r: number, y: number, h: number, col = face, r1 = r) => { poly(hull([...disc(dx, r, y), ...disc(dx, r1, y + h)]), col, w, ink); if (y + h < EYE) poly(disc(dx, r1, y + h), white, w, ink); return y + h; };
    const cone = (dx: number, r: number, y: number, h: number, col: string) => { poly(hull([...disc(dx, r, y), pr(m + dx * u, y + h, mz)]), col, w, ink); return y + h; };
    const dome = (dx: number, r: number, y: number, col: string) => { poly(hull([0, .15, .3, .45, .6, .75, .9, 1].flatMap((v) => disc(dx, r * Math.cos(v * Math.PI / 2), y + r * u * Math.sin(v * Math.PI / 2)))), col, w, ink); return y + r * u; };
    const ball = (dx: number, y: number, r: number, col: string) => { const q = pr(m + dx * u, y + r, mz); g.beginPath(); g.arc(q[0], q[1], r * F / mz, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = w; g.strokeStyle = ink; g.stroke(); return y + 2 * r; };
    const roof = (dx: number, wd: number, dp: number, y: number, h: number, col: string) => {
      const a = m + (dx - wd / 2) * u, c = m + (dx + wd / 2) * u, n = mz - dp * u / 2, f = mz + dp * u / 2, x = m + dx * u;
      if (h * a + (c - a) / 2 * (EYE - y) > 0) poly([pr(a, y, n), pr(x, y + h, n), pr(x, y + h, f), pr(a, y, f)], side, w, ink);
      if (-h * c + (c - a) / 2 * (EYE - y) > 0) poly([pr(c, y, n), pr(x, y + h, n), pr(x, y + h, f), pr(c, y, f)], side, w, ink);
      poly([pr(a, y, n), pr(c, y, n), pr(x, y + h, n)], col, w, ink); return y + h;
    };
    /* openings, on a face dp deep: an arched door and a round window */
    const door = (dx: number, dp: number, y: number, r: number, h: number) => { const z = mz - dp * u / 2, k = F / z, x = m + dx * u, q = pr(x, y + h - r, z), s = pr(x, y, z); g.beginPath(); g.moveTo(q[0] - r * k, s[1]); g.lineTo(q[0] - r * k, q[1]); g.arc(q[0], q[1], r * k, Math.PI, 0); g.lineTo(q[0] + r * k, s[1]); g.closePath(); g.fillStyle = dark; g.fill(); };
    const eye = (dx: number, dp: number, y: number, r: number) => { const z = mz - dp * u / 2, q = pr(m + dx * u, y, z); g.beginPath(); g.arc(q[0], q[1], r * F / z, 0, 7); g.fillStyle = pop; g.fill(); g.lineWidth = w; g.strokeStyle = ink; g.stroke(); };
    const flag = (dx: number, y: number) => { const x = m + dx * u, q = pr(x, y + 1.5, mz); g.lineWidth = w; g.strokeStyle = ink; g.beginPath(); g.moveTo(...pr(x, y, mz)); g.lineTo(...q); g.stroke(); poly([q, pr(x + 1.3, y + 1.15, mz), pr(x, y + .8, mz)], on ? CORAL : face, w, ink); };
    let y: number;
    switch (b.kind) {
      case 'home': /* Vincent's: the big one, with a wing either side */
        y = box(-1.45, 1.1, 1.7, 0, 3.4); dome(-1.45, .5, y, white); eye(-1.45, 1.7, 2.2, .42);
        y = box(1.45, 1.1, 1.7, 0, 2.5); cone(1.45, .5, y, 1.7, white); eye(1.45, 1.7, 1.5, .42);
        y = box(0, 1.9, 2, 0, 4.3); door(0, 2, 0, .85, 2.7); y = box(.12, 1.4, 1.5, y, 2.1, white); eye(.12, 1.5, y - 1.05, .55); y = roof(.12, 1.7, 1.7, y, 1.5, face); flag(.12, y); break;
      case 'rocket': y = drum(0, 1.45, 0, 2.7); door(0, 2.9, 0, .5, 1.6); y = drum(.12, 1.05, y, 2, white); eye(.12, 2.1, y - 1, .42); cone(.12, 1.3, y, 2.4, face); break;
      case 'wobble': y = box(0, 2.9, 2.6, 0, 2.7); eye(0, 2.6, 1.45, .72); y = box(-.4, 1.9, 1.9, y, 1.7, white); door(-.4, 1.9, y - 1.7, .32, 1); y = box(.15, 1.1, 1.1, y, 1.2); ball(.15, y, .5, pop); break;
      case 'gate': y = box(0, 3.7, 2.2, 0, 2.9); door(0, 2.2, 0, .85, 2.1); drum(-1.25, .42, y, 1.1, white); ball(-1.25, y + 1.1, .36, pop); drum(1.25, .42, y, 1.1, white); ball(1.25, y + 1.1, .36, pop); dome(0, .75, y, face); break;
      case 'house': y = box(0, 3.3, 2.6, 0, 2.2); [-1, 0, 1].forEach((i) => door(i, 2.6, 0, .32, 1.35)); y = box(.35, 2, 1.9, y, 1.7, white); eye(.35, 1.9, y - .85, .42); roof(.35, 2.4, 2.1, y, 1.5, face); break;
      case 'cake': y = drum(0, 1.75, 0, 1.6); door(0, 3.5, 0, .42, 1.15); y = drum(0, 1.3, y, 1.3, white); y = drum(0, .88, y, 1.2); dome(0, .62, y, white); ball(0, y + .6 * u, .3, pop); break;
      case 'slide': y = box(-.75, 1.7, 2.1, 0, 4.4); eye(-.75, 2.1, 3.3, .5); door(-.75, 2.1, 0, .42, 1.6); cone(-.75, .95, y, 1.7, white); y = box(1, 1.8, 2.1, 0, 2.1, white); dome(1, .75, y, face); break;
    }
  }
  function building(b: Building) {
    const e = .1; poly([pr(b.x0 - e, 0, b.z0 - e), pr(b.x1 + e, 0, b.z0 - e), pr(b.x1 - .8, 0, b.z0 - e - 1.2), pr(b.x0 - e - 1, 0, b.z0 - e - 1.2)], '#b9e4dc', 0);
    if (b.lit < 1) form(b, false);
    if (b.lit > 0) { g.globalAlpha = b.lit; form(b, true); g.globalAlpha = 1; }
  }
  const sunR = () => W < NARROW ? 62 : Math.min(104, F * .113);
  /* names go on last, so no building covers one */
  function labels() {
    const put: { x: number; y: number; half: number }[] = []; g.font = `650 ${W < NARROW ? 12.5 : 15}px ${font}`; g.textAlign = 'center';
    for (const b of city) {
      const q = pr(b.x, b.h, (b.z0 + b.z1) / 2), half = g.measureText(b.name).width / 2 + 5; let y = q[1] - 9;
      if (b.home) y = Math.min(y, HY - sunR() * .88 - 9); /* above the sun, never across its edge */
      const lift = () => { if (y > HY - 9 && y < HY + 17) y = HY - 9; }; lift(); /* never across the horizon */
      for (const o of put) if (Math.abs(o.x - q[0]) < half + o.half && Math.abs(o.y - y) < 17) { y = o.y - 18; lift(); }
      put.push({ x: q[0], y, half });
      if (!b.home) { g.lineWidth = 5; g.strokeStyle = y < HY ? '#a6dde8' : '#d6f1e9'; if (y > HY || y < HY - 9) g.strokeText(b.name, q[0], y); }
      g.fillStyle = b.on ? INK : '#2c6664'; g.fillText(b.name, q[0], y);
    }
  }
  function piece([x0, z0, x1, z1]: Step) {
    const a = pr(x0, .06, z0), b = pr(x1, .06, z1), c = pr(x1, .8, z1), d = pr(x0, .8, z0), f = x0 === x1 ? '#ff6b4a' : '#ff8a5c';
    poly([a, b, c, d], f, 0); g.lineWidth = 1.2; g.strokeStyle = f; g.beginPath(); g.moveTo(a[0], a[1] - 2); g.lineTo(d[0], d[1] + 2); g.stroke();
    g.lineWidth = Math.min(2.2, 60 / z0); g.strokeStyle = INK; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.moveTo(...d); g.lineTo(...c); g.stroke();
  }
  function craft() {
    const { x, z, dx, dz } = ship, k = 1.3, pt = ([f, r, u]: Spot): Spot => [x + (f * dx + r * dz) * k, u * k, z + (f * dz - r * dx) * k];
    poly(([[1.1, 0], [-.3, .45], [-1, 0], [-.3, -.45]] as Point[]).map(([f, r]) => pr(...pt([f, r, .02]))), '#8accc6', 0);
    const n: Spot = [1.3, 0, .42], t: Spot = [-1, 0, .5], l: Spot = [-.35, -.42, .42], r: Spot = [-.35, .42, .42], u: Spot = [-.25, 0, .82], b: Spot = [-.25, 0, .16];
    const fs: [Spot[], string][] = [[[n, l, u], '#fffef9'], [[n, r, u], '#fffef9'], [[t, l, u], '#d8d0fb'], [[t, r, u], '#d8d0fb'], [[n, l, b], '#a99cec'], [[n, r, b], '#a99cec'], [[t, l, b], '#a99cec'], [[t, r, b], '#a99cec']];
    for (const s of [-1, 1]) {
      const a: Spot = [.55, s * .1, .5], q: Spot = [-1, s * .14, 1.05], c: Spot = [-1.5, s * 1.45, 2.2], m: Spot = [-.3, s * .12, .8];
      fs.push([[a, m, c], '#ffd24a'], [[m, q, c], '#ff6b4a']);
    }
    fs.map(([v, c]) => { const q = v.map(pt); return { q, c, far: q.reduce((m, p) => m + Math.hypot(p[0], p[2], EYE - p[1]), 0) }; })
      .sort((a, b) => b.far - a.far).forEach(({ q, c }) => poly(q.map((p) => pr(...p)), c, Math.min(2.2, 60 / z)));
  }
  /* what stands beside a building, on the side of it we see (the one towards the middle), is drawn after it */
  function depth(x: number, z: number) {
    let d = z;
    for (const b of city) {
      const beside = b.x > 0 ? x >= 0 && x <= b.x0 : x <= 0 && x >= b.x1;
      if (beside && z >= b.z0 && z <= b.z1) d = Math.min(d, b.z0 - 0.01);
    }
    return d;
  }
  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineJoin = 'round';
    g.fillStyle = '#a6dde8'; g.fillRect(0, 0, W, HY + 1);
    const R = sunR(); g.beginPath(); const hx = pr(city[0].x, 0, city[0].z0)[0]; g.arc(hx, HY + R * .12, R, 0, 7); g.fillStyle = '#ffd24a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#d6f1e9'; g.fillRect(0, HY, W, H - HY);
    g.strokeStyle = '#8accc6';
    const line = (a: Point, b: Point, w: number, o: number) => { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    for (let z = 14; z < 120; z += z < 60 ? 2 : 10) { const y = pr(0, 0, z)[1]; line([0, y], [W, y], 1.2, Math.min(.8, 18 / z)); }
    for (let x = -120; x <= 120; x += 2) for (let z = 14; z < 74; z += 10) line(pr(x, 0, z), pr(x, 0, z + 10), 1.2, Math.min(.8, 16 / z));
    g.globalAlpha = 1; g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, HY); g.lineTo(W, HY); g.stroke();
    const it: [number, () => void][] = city.map((b) => [b.z0, () => building(b)]);
    trail.forEach((s) => it.push([depth(s[0], Math.min(s[1], s[3])), () => piece(s)]));
    it.push([depth(ship.x, ship.z) - .02, craft]);
    it.sort((a, b) => b[0] - a[0]).forEach((i) => i[1]()); labels();
  }

  /* ---- the city, and the way through it ---- */
  function build(small: boolean) {
    const lots = small ? SLIM : WIDE, before = new Map(city.map((b) => [b.name, b.on])), taken = new Set<number>();
    const who: (Neighbour | null)[] = [null, ...sites.slice(0, lots.length - 1)];
    city = who.map((site, i) => {
      const [x, z, w, d] = lots[i], name = shortName(site ? site.domain : home), seen = before.get(name) ?? false;
      let kind: Kind = 'home';
      if (site) {
        let k = [...site.domain].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % KINDS.length;
        while (taken.has(k)) k = (k + 1) % KINDS.length;
        taken.add(k); kind = KINDS[k];
      }
      return { name, site, home: !site, kind, x, x0: x - w / 2, x1: x + w / 2, z0: z, z1: z + d, h: TALL[kind], face: PAINT[i][0], side: PAINT[i][1], on: seen, lit: seen ? 1 : 0 };
    });
    const corners = small ? SLIM_ROUTE : WIDE_ROUTE;
    route = [];
    for (let i = 1; i < corners.length; i++) {
      let [x, z] = corners[i - 1];
      const [tx, tz] = corners[i], dx = Math.sign(tx - x), dz = Math.sign(tz - z);
      while (x !== tx || z !== tz) { route.push([x, z, x + dx, z + dz]); x += dx; z += dz; }
    }
  }
  /** Passing close by inks a building in; answers the nearest neighbour passed. */
  function visit(x: number, z: number): Building | null {
    let hit: Building | null = null, least = 2.9;
    for (const b of city) {
      const d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
      if (d > 2.9) continue;
      if (!b.on) { b.on = true; if (calm) b.lit = 1; }
      if (!b.home && d <= least) { hit = b; least = d; }
    }
    return hit;
  }
  function ink(dt: number) {
    let busy = false;
    for (const b of city) if (b.on && b.lit < 1) { b.lit = Math.min(1, b.lit + dt * 2.4); busy = true; }
    return busy;
  }
  const inkAll = () => { for (const b of city) if (b.on) b.lit = 1; };
  /** The craft, n steps along the opening route. */
  function place(n: number) {
    n = Math.min(n, route.length - 0.001);
    const i = Math.floor(n), s = route[i], t = n - i, dx = s[2] - s[0], dz = s[3] - s[1];
    ship = { x: s[0] + dx * t, z: s[1] + dz * t, dx, dz };
    trail = route.slice(0, i).map((q): Step => [...q]);
    trail.push([s[0], s[1], ship.x, ship.z]);
    for (let j = 0; j <= i; j++) visit(route[j][0], route[j][1]);
  }

  function size() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const d = Math.min(2, devicePixelRatio || 1), small = r.width < NARROW;
    W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d;
    HX = W * (small ? 0.5 : 0.55); HY = H * (small ? 0.66 : 0.665);
    /* scaled so the ground at NEAR sits just above the bottom edge: the whole field fits any window */
    F = Math.min(((H - HY - 34) * NEAR) / EYE, small ? Infinity : W * 0.64);
    if (small !== narrow) {
      narrow = small;
      if (mode === 'drive') { park(); on.park(); }
      build(small);
      if (mode === 'rest') { place(Infinity); inkAll(); }
    }
    draw();
  }

  /* ---- moving ---- */
  function intro(t: number) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t; began ||= t;
    if (mode === 'intro') {
      const p = Math.min(1, (t - began) / 4200);
      place((1 - Math.pow(1 - p, 1.8)) * route.length);
      if (p === 1) mode = 'rest';
    }
    const busy = ink(dt);
    draw();
    if (mode === 'intro' || busy) raf = requestAnimationFrame(intro);
  }
  const shut = (x: number, z: number) => {
    const s = pr(x, 0, z)[0];
    return z < NEAR || z > FAR || s < 24 || s > W - 24 || city.some((b) => x > b.x0 - 0.6 && x < b.x1 + 0.6 && z > b.z0 - 0.6 && z < b.z1 + 0.6);
  };
  function corner() {
    const { dx, dz } = ship, open = (d: Direction) => !shut(cell[0] + d[0], cell[1] + d[1]);
    let d: Direction = [dx, dz];
    if (want && open(want)) { d = want; want = null; }
    if (!open(d)) { d = ([[dz, dx], [-dz, -dx], [-dx, -dz]] as Direction[]).find(open) ?? [-dx, -dz]; want = null; }
    ship.dx = d[0]; ship.dz = d[1];
    trail.push([cell[0], cell[1], cell[0], cell[1]]);
    if (trail.length > 240) trail.shift();
    const b = visit(cell[0], cell[1]);
    if (b?.site && b !== near) { near = b; on.pass(b.site, city.every((c) => c.on)); }
  }
  function go(t: number) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t; along += dt * 7;
    while (along >= 1) {
      along -= 1; cell = [cell[0] + ship.dx, cell[1] + ship.dz];
      trail[trail.length - 1].splice(2, 2, ...cell);
      corner();
    }
    ship.x = cell[0] + ship.dx * along; ship.z = cell[1] + ship.dz * along;
    trail[trail.length - 1].splice(2, 2, ship.x, ship.z);
    ink(dt); draw();
    raf = requestAnimationFrame(go);
  }
  function park() { cancelAnimationFrame(raf); mode = 'rest'; inkAll(); }

  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  size();
  document.fonts.ready.then(() => { if (W) draw(); });
  if (mode === 'intro') raf = requestAnimationFrame(intro);

  return {
    drive(start) {
      if (start === (mode === 'drive') || !W) return;
      if (!start) { park(); draw(); return; }
      cancelAnimationFrame(raf);
      if (mode === 'intro') place(Infinity);
      mode = 'drive'; last = 0; along = 0; want = null; near = null;
      cell = [Math.round(ship.x), Math.round(ship.z)];
      corner();
      raf = requestAnimationFrame(go);
    },
    steer(to) { want = to; },
    stop() { cancelAnimationFrame(raf); sizes.disconnect(); },
  };
}
