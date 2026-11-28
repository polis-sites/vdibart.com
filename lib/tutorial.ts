// The tutorial: tutorial/NN-slug.md, one per step. A line `::file <path>`
// shows that file of THIS repository, read at build time, so what a step shows
// is always the code that is running.

import { readFile } from 'node:fs/promises';
import path from 'node:path';

export { STEPS, type Step } from './steps';
import { STEPS, type Step } from './steps';

export type Part = { kind: 'md'; text: string } | { kind: 'file'; path: string; code: string };

const ROOT = process.cwd();

export async function loadStep(slug: string): Promise<{ step: Step; index: number; parts: Part[] } | null> {
  const index = STEPS.findIndex((s) => s.slug === slug);
  if (index < 0) return null;
  const step = STEPS[index];
  const file = path.join(/*turbopackIgnore: true*/ ROOT, 'tutorial', `${String(index + 1).padStart(2, '0')}-${slug}.md`);
  // Read at build time only (every step is prerendered); next.config traces these folders.
  const src = await readFile(file, 'utf8');
  const parts: Part[] = [];
  let buf: string[] = [];
  const flush = () => {
    if (buf.join('').trim()) parts.push({ kind: 'md', text: buf.join('\n') });
    buf = [];
  };
  for (const line of src.split('\n')) {
    const m = line.match(/^::file\s+(\S+)\s*$/);
    if (!m) {
      buf.push(line);
      continue;
    }
    flush();
    const rel = path.normalize(m[1]);
    if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error(`tutorial: ${m[1]} is outside the repository`);
    parts.push({ kind: 'file', path: rel, code: (await readFile(path.join(/*turbopackIgnore: true*/ ROOT, rel), 'utf8')).trimEnd() });
  }
  flush();
  return { step, index, parts };
}
