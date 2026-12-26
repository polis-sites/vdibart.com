`polis.getPost()` reads one post from its **signed source**: the frontmatter (title, dates, licence), and the
markdown with its images and internal links already resolved for your website. It never gives you HTML. You
render the markdown yourself, so the design is entirely yours. This site uses `unified`, with a sanitizer:

```sh
npm install unified remark-parse remark-gfm remark-rehype rehype-raw rehype-sanitize rehype-slug rehype-stringify
```

::file lib/markdown.ts

The post page then does four things every page showing a post must do. They are polis's **projection
contract**:

- a **canonical link** to this page, because this is the display the author authorised;
- a link to the **signed source**, and a way to **verify** it (validate.polis.pub);
- the post's own **licence**: `<link rel="license">`, the `content-usage` signal for crawlers, and its terms
  where a reader can find them. `polis.licenseNotice(post)` gives a one-line notice; this site says the same terms in
  plain words (`lib/terms.ts`) and links to the full ones;
- **comments addressed by the post's signed source** (`post.source`), never this page's, so the conversation is
  the same one wherever the post appears.

Each post lives **at its address**: the path its author gave it (`/writing/boogie-woogier`), or
`/posts/<date>/<slug>.html` when they gave none. polis.pub links straight there, so one catch-all page serves
every post. It asks `polis.route(path)` which post a path is: the post, a permanent redirect (an address the
post moved away from), or nothing (a 404). This site's other pages are routes of their own and win over it.

The part every design needs, whatever it looks like, is in one file, and the page draws what it returns:

::file lib/post.ts

::file app/[...path]/page.tsx

`generateStaticParams` builds every post ahead of time, at its path. The webhook in step 8 refreshes one when it
changes.
