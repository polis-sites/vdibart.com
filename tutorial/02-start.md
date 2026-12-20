Any framework works; the SDK reads files with `fetch` and has no opinions. This site uses Next.js, because
`@polis-pub/next` adds what a Next.js site wants: cached reads, the webhook and refresh routes, the landing
route, and the comments component.

```sh
npx create-next-app@latest my-site --typescript --app --no-tailwind
cd my-site
```

## Install the two packages

```sh
npm install @polis-pub/sdk @polis-pub/next
```

`@polis-pub/sdk` reads a polis site and works anywhere JavaScript does. `@polis-pub/next` is the Next.js part
on top of it.

## Three settings

Copy `.env.example` to `.env.local` for local work, and set the same values in Vercel later:

::file .env.example

To start, set `POLIS_SITE` to your polis site and `POLIS_DISPLAY` to this website's address
(`http://localhost:3000` until you deploy). The refresh secret is one you make yourself
(`openssl rand -hex 32`); the webhook secret comes in step 8, when you add the webhook.

<div class="callout"><strong>Using an AI assistant?</strong> Point it at
<code>node_modules/@polis-pub/sdk/AGENTS.md</code> first. It explains polis in five lines and the whole API in
twenty, written for the assistant that's writing your code. <code>node_modules/@polis-pub/next/README.md</code>
has the full setup, with a check for every piece.</div>

The dependencies this site uses beyond those two are its own choices: `unified` and friends to render markdown,
and the fonts. None of them are polis's.

One difference from yours: this site was built before the two packages were on npm, so its `package.json` still points
at copies in `vendor/`. Yours will show version numbers there.

::file package.json
