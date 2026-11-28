// Markdown → HTML, this website's choice (the SDK has no renderer on purpose).
//
// unified with GFM (tables, footnotes, strikethrough), heading ids for
// anchors, and a sanitizer: the posts are the owner's, but a renderer that
// passes raw HTML through is one bad paste away from running script here.

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

const schema: SanitizeSchema = {
  ...defaultSchema,
  // Keep heading ids (rehype-slug) without the sanitizer's "user-content-" prefix.
  clobberPrefix: '',
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), ['className', /^language-./]],
  },
};

const pipeline = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypeSanitize, schema)
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string): Promise<string> {
  return String(await pipeline.process(markdown));
}

// This site's own pages (the tutorial) may use a little HTML. Never for posts.
const trusted = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSlug)
  .use(rehypeStringify);

export async function renderOwnMarkdown(markdown: string): Promise<string> {
  return String(await trusted.process(markdown));
}
