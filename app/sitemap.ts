import type { MetadataRoute } from 'next';
import { polis, ourPath, DISPLAY } from '@/lib/polis';
import { STEPS } from '@/lib/steps';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await polis.getPosts();
  return [
    { url: DISPLAY + '/' },
    ...posts.map((p) => ({ url: DISPLAY + (ourPath(p.url) ?? ''), lastModified: p.published })),
    { url: DISPLAY + '/tree' },
    { url: DISPLAY + '/network' },
    { url: DISPLAY + '/build' },
    ...STEPS.map((s) => ({ url: `${DISPLAY}/build/${s.slug}` })),
  ];
}
