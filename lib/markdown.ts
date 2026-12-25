// Markdown → HTML, this website's choice (the SDK has no renderer on purpose).
//
// unified with GFM (tables, footnotes, strikethrough), heading ids for
// anchors, and a sanitizer: the posts are the owner's, but a renderer that
// passes raw HTML through is one bad paste away from running script here.
//
// Raw HTML in a post is parsed (rehype-raw) and then sanitized, so a post's
// links, including an action link (<a class="action">, polis's one content
// class, drawn as a button: see .prose a.action), survive. What sanitizing
// removes: script, style attributes, event handlers, any class but "action"
// on a link. An author's own id or name never reaches the page (they could
// shadow globals the page's scripts read); heading ids come from rehype-slug,
// which runs after the sanitizer, and footnote ids from GFM.

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

const anywhere = (defaultSchema.attributes?.['*'] ?? []).filter((a) => a !== 'id' && a !== 'name');

const schema: SanitizeSchema = {
  ...defaultSchema,
  // Ids are added after sanitizing (rehype-slug) or are GFM's own footnote ids,
  // so there is nothing to prefix.
  clobberPrefix: '',
  clobber: [],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...anywhere, ['id', /^(user-content-fn|footnote-label$)/]],
    a: [
      ...(defaultSchema.attributes?.a ?? []).filter((a) => !(Array.isArray(a) && a[0] === 'className')),
      ['className', 'data-footnote-backref', 'action'],
    ],
    code: [...(defaultSchema.attributes?.code ?? []), ['className', /^language-./]],
  },
};

const pipeline = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSanitize, schema)
  .use(rehypeSlug)
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string): Promise<string> {
  return String(await pipeline.process(markdown));
}

// A comment's words, already HTML and written by somebody else: basic formatting
// and web links only. No images, no classes, no ids, and every link nofollow.
const comment = unified()
  .use(rehypeRaw)
  .use(rehypeSanitize, {
    tagNames: ['p', 'br', 'em', 'strong', 'del', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a'],
    attributes: { a: ['href', ['rel', 'nofollow ugc']] },
    required: { a: { rel: 'nofollow ugc' } },
    protocols: { href: ['http', 'https', 'mailto'] },
    strip: ['script', 'style'],
  } satisfies SanitizeSchema)
  .use(rehypeStringify);

export async function renderCommentHTML(html: string): Promise<string> {
  const tree = await comment.run({ type: 'root', children: [{ type: 'raw', value: html }] });
  return comment.stringify(tree);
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
