'use client';

// The same ribbon beside a post, as long as you have read.

import { useEffect, useRef } from 'react';
import { Craft } from './Craft';

export function ReadingRail() {
  const done = useRef<HTMLElement>(null);
  useEffect(() => {
    const body = done.current!.closest('article')!;
    const read = () => {
      const r = body.getBoundingClientRect(), end = r.height - (innerWidth < 820 ? 20 : 28);
      done.current!.style.height = `${Math.max(40, Math.min(end, innerHeight * 0.55 - r.top))}px`;
    };
    addEventListener('scroll', read, { passive: true });
    const sizes = new ResizeObserver(read);
    sizes.observe(body);
    return () => { removeEventListener('scroll', read); sizes.disconnect(); };
  }, []);
  return (
    <div className="rail" aria-hidden="true">
      <i ref={done}><svg viewBox="-28 -28 56 56"><Craft /></svg></i>
    </div>
  );
}
