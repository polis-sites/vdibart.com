`polis.getPost()` reads one post from its **signed source**: the frontmatter (title, dates, licence), and the
markdown with its images and internal links already resolved for your website. It never gives you HTML. You
render the markdown yourself, so the design is entirely yours. This site uses `unified`, with a sanitizer:

::file lib/markdown.ts

The post page then does four things every page showing a post must do. They are polis's **projection
contract**:

- a **canonical link** to this page, because this is the display the author authorised;
- a link to the **signed source**, and a way to **verify** it (validate.polis.pub);
- the post's own **licence**: `<link rel="license">`, the `content-usage` signal for crawlers, and the terms
  notice, visibly (`polis.licenseNotice(post)`);
- **comments addressed by the post's polis address** (`post.url`), never this page's, so the conversation is
  the same one wherever the post appears.

::file app/posts/[date]/[slug]/page.tsx

`generateStaticParams` builds every post ahead of time. The webhook in step 8 refreshes one when it changes.
