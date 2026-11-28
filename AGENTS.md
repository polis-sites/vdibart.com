# For the agent working on this repository

This is a Next.js (App Router) website that **projects** a polis site: it reads the site's published files
with `@polis-pub/sdk` and renders them its own way. Read `node_modules/@polis-pub/sdk/AGENTS.md` first. It
explains polis and the whole SDK.

## Rules that keep this site honest

- **Every page showing a post carries the projection contract** (see `app/posts/[date]/[slug]/page.tsx`): a
  canonical link here, a link to the signed source and to validate.polis.pub, the post's licence (`<link
  rel="license">`, the `content-usage` meta, the visible notice), and comments addressed by the post's
  **polis** address (`post.url`). Don't drop any of them in a redesign.
- **Post markdown goes through `renderMarkdown`** (sanitised). `renderOwnMarkdown` is for this repo's own
  tutorial text only.
- **Reads go through `polis` in `lib/polis.ts`**, which uses `polisFetch`, so the webhook and the refresh route
  can expire them. A bare `fetch` of the polis site would never refresh.
- **Hooks change what is shown, never what was signed.** `post.raw` and `post.source` stay the author's.
- **No polis token in browser code**, and nothing from polis is ever served as script.
- **The tutorial shows real files.** `tutorial/NN-*.md` pulls code in with `::file <path>`; if you rename a
  file, update the line, or the build fails.

## Commands

`npm run dev` · `npm run build` · `npm run typecheck`
