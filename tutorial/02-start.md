Any framework works; the SDK reads files with `fetch` and has no opinions. This site uses Next.js, because
`@polis-pub/next` adds what a Next.js site wants: cached reads, the webhook and refresh routes, the landing
route, and the comments component.

```sh
npx create-next-app@latest my-site --typescript --app --no-tailwind --no-cache-components
cd my-site
```

`--no-cache-components` matters. With Next.js's Cache Components on, which is the default for a new app, two of the
files in this tutorial don't build, and a page that doesn't exist answers `200` where it should answer `404`. If your
app already has it on, take `cacheComponents` and `partialPrefetching` out of `next.config.ts`.

## Install the two packages

```sh
npm install @polis-pub/sdk @polis-pub/next
```

`@polis-pub/sdk` reads a polis site and works anywhere JavaScript does. `@polis-pub/next` is the Next.js part
on top of it.

## Four settings

This is the site's `.env.example`. Put the same four lines in a file called `.env.local` in your project, and set
the same names in Vercel later:

::file .env.example

Two are enough to start: set `POLIS_SITE` to your polis site and `POLIS_DISPLAY` to this website's address
(`http://localhost:3000` until you deploy). The refresh secret is one you make yourself
(`openssl rand -hex 32`); the webhook secret comes in step 8, when you add the webhook.

<div class="callout"><strong>Using an AI assistant?</strong> Point it at
<code>node_modules/@polis-pub/sdk/AGENTS.md</code> first. It explains polis in five lines and the whole API in
twenty, written for the assistant that's writing your code. <code>node_modules/@polis-pub/next/README.md</code>
has the full setup, with a check for every piece.</div>

The dependencies this site uses beyond those two are its own choices: `unified` and friends to render markdown
(step 4 installs them), and the fonts. None of them are polis's.

::file package.json
