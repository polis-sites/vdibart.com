import type { Metadata } from 'next';
import { STEPS } from '@/lib/tutorial';

export const metadata: Metadata = {
  title: 'How it’s built',
  description: 'How vdibart.com was built on a polis site with the polis SDK, step by step, with the real source.',
};

export default function Build() {
  return (
    <div className="page">
      <header className="page-head">
        <span className="eyebrow">A tutorial, and this site’s own source</span>
        <h1>How this site is built</h1>
        <p>
          vdibart.com is a website built on a polis site. The writing lives, signed, on vdibart.polis.pub; this site
          reads it and gives it a shape. Here is every step, with the code that is running right now. Follow along
          and you’ll have your own, on whatever polis site is yours.
        </p>
      </header>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.slug}>
            <a href={`/build/${s.slug}`}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="t">{s.title}</span>
              <span className="s">{s.summary}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
