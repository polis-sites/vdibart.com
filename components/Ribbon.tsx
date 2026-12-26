'use client';

// The ribbon down the front page: it runs past every month, turning only at
// right angles, and fills in, led by the craft, as the reader scrolls.

import { useEffect, useRef } from 'react';
import { Craft } from './Craft';
import { CORAL, INK } from '@/lib/design/paint';

type Point = [x: number, y: number];

export function Ribbon() {
  const line = useRef<SVGSVGElement>(null);
  const ship = useRef<SVGGElement>(null);

  useEffect(() => {
    const route = line.current!.parentElement!, craft = ship.current!;
    const [bed, edge, fill] = line.current!.querySelectorAll('path');
    const months = [...route.querySelectorAll<HTMLElement>('.month')];
    const stops = [...route.querySelectorAll<HTMLElement>('.stop')];
    if (!stops.length) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let points: Point[] = [], length: number[] = [], at = 0, frame = 0;

    function lay() {
      const box = route.getBoundingClientRect();
      points = [];
      months.forEach((m, i) => {
        const r = m.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top;
        if (!i) points.push([x, 0]);
        else {
          const before = points[points.length - 1][0];
          if (before !== x) points.push([before, y - 34], [x, y - 34]);
        }
      });
      points.push([points[points.length - 1][0], stops[stops.length - 1].getBoundingClientRect().top - box.top + 37]);
      length = [0];
      for (let i = 1; i < points.length; i++) {
        length[i] = length[i - 1] + Math.abs(points[i][0] - points[i - 1][0]) + Math.abs(points[i][1] - points[i - 1][1]);
      }
      const d = 'M' + points.map((p) => p.join(' ')).join('L');
      for (const p of [bed, edge, fill]) p.setAttribute('d', d);
      cancelAnimationFrame(frame);
      frame = 0;
      move(true);
    }

    /** How far along the ribbon the reader is: the middle of the window. */
    function goal() {
      const y = innerHeight * 0.55 - route.getBoundingClientRect().top;
      let l = 0;
      for (let i = 1; i < points.length; i++) {
        if (y >= points[i][1]) l = length[i];
        else {
          if (y > points[i - 1][1]) l = length[i - 1] + y - points[i - 1][1];
          break;
        }
      }
      return l;
    }

    function move(jump = false) {
      const g = goal(), gap = g - at;
      at = jump || calm || Math.abs(gap) < 0.5 ? g : at + gap * 0.16;
      let i = 1;
      while (i < points.length - 1 && length[i] < at) i++;
      const a = points[i - 1], b = points[i], t = (at - length[i - 1]) / (length[i] - length[i - 1] || 1);
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      for (const p of [edge, fill]) p.setAttribute('stroke-dasharray', `${at} ${length[length.length - 1] + 99}`);
      craft.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${innerWidth < 820 ? 0.75 : 1})`);
      craft.style.display = at < 60 ? 'none' : '';
      const top = route.getBoundingClientRect().top;
      for (const s of stops) s.classList.toggle('on', s.getBoundingClientRect().top - top + 26 <= y);
      frame = Math.abs(g - at) > 0.5 ? requestAnimationFrame(() => move()) : 0;
    }

    const scrolled = () => { if (!frame) frame = requestAnimationFrame(() => move()); };
    addEventListener('scroll', scrolled, { passive: true });
    // Laid again whenever the list changes size: a resize, or the fonts arriving.
    const sizes = new ResizeObserver(lay);
    sizes.observe(route);
    return () => {
      removeEventListener('scroll', scrolled);
      sizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <svg ref={line} aria-hidden="true">
        <path stroke="#8accc6" strokeWidth="12" />
        <path stroke={INK} strokeWidth="15" strokeDasharray="0 99999" />
        <path stroke={CORAL} strokeWidth="10" strokeDasharray="0 99999" />
      </svg>
      <svg className="over" aria-hidden="true"><g ref={ship} style={{ display: 'none' }}><Craft /></g></svg>
    </>
  );
}
