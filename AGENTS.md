# For the agent working on this repository

This is a Next.js (App Router) website that **projects** a polis site: it reads the site's published files
with `@polis-pub/sdk` and renders them its own way. Read `node_modules/@polis-pub/sdk/AGENTS.md` first. It
explains polis and the whole SDK.

## Rules that keep this site honest

- **Every page showing a post carries the projection contract** (see `app/[...path]/page.tsx`): a
  canonical link here, a link to the signed source and to validate.polis.pub, the post's licence (`<link
  rel="license">`, the `content-usage` meta, its terms in plain words in the "I signed this" box), and comments addressed by the post's
  **signed source** (`post.source`). Don't drop any of them in a redesign.
- **Post markdown goes through `renderMarkdown`** (sanitised). `renderOwnMarkdown` is for this repo's own
  tutorial text only.
- **Reads go through `polis` in `lib/polis.ts`** (`polis.at(site)` for other people's sites), which uses
  `polisFetch`, so the webhook and the refresh route can expire them. A bare `fetch` of the polis site would never refresh.
- **Hooks change what is shown, never what was signed.** `post.raw` and `post.source` stay the author's.
- **No polis token in browser code**, and nothing from polis is ever served as script.
- **A design owns only the paths in `scripts/design.sh`.** Its own code goes in `lib/design/`; reading polis, the webhook and
  the contract are plumbing, shared by every design. Before changing the look, read `designs/README.md`.
- **The front page never waits on the network.** `lib/city.ts` times out and falls back; a stand-in city is never called live.
- **The tutorial shows real files.** `tutorial/NN-*.md` pulls code in with `::file <path>`; if you rename a
  file, update the line, or the build fails.

## Commands

`npm run dev` · `npm run build` · `npm run typecheck`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
