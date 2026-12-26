import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { STEPS, loadStep } from '@/lib/tutorial';
import { renderOwnMarkdown } from '@/lib/markdown';

export const dynamicParams = false;
export const generateStaticParams = () => STEPS.map((s) => ({ step: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ step: string }> }): Promise<Metadata> {
  const { step } = await params;
  const s = STEPS.find((x) => x.slug === step);
  return s ? { title: s.title, description: s.summary } : {};
}

const REPO = 'https://github.com/polis-sites/vdibart.com/blob/main/';

export default async function Lesson({ params }: { params: Promise<{ step: string }> }) {
  const loaded = await loadStep((await params).step);
  if (!loaded) notFound();
  const { step, index, parts } = loaded;
  const html = await Promise.all(parts.map((p) => (p.kind === 'md' ? renderOwnMarkdown(p.text) : Promise.resolve(''))));
  const prev = STEPS[index - 1];
  const next = STEPS[index + 1];

  return (
    <article className="page lesson">
      <header className="post-head">
        <div className="crumbs">
          <a href="/build">how it’s built</a>
          <span>/</span>
          <span>step {String(index + 1).padStart(2, '0')} of {STEPS.length}</span>
        </div>
        <h1>{step.title}</h1>
        <div className="meta"><span>{step.summary}</span></div>
      </header>
      <div className="prose">
        {parts.map((p, i) =>
          p.kind === 'md' ? (
            <div key={i} dangerouslySetInnerHTML={{ __html: html[i] }} />
          ) : (
            <figure className="file" key={i}>
              <figcaption className="name">
                <span>{p.path}</span>
                <a href={REPO + p.path}>source ↗</a>
              </figcaption>
              <pre><code>{p.code}</code></pre>
            </figure>
          ),
        )}
      </div>
      <nav className="pager" aria-label="Steps">
        {prev && (
          <a href={`/build/${prev.slug}`}>
            <span className="eyebrow">← Step {String(index).padStart(2, '0')}</span>
            <span className="t">{prev.title}</span>
          </a>
        )}
        {next && (
          <a className="next" href={`/build/${next.slug}`}>
            <span className="eyebrow">Step {String(index + 2).padStart(2, '0')} →</span>
            <span className="t">{next.title}</span>
          </a>
        )}
      </nav>
    </article>
  );
}
