Any framework works; the SDK reads files with `fetch` and has no opinions. This site uses Next.js, because
`@polis-pub/next` adds what a Next.js site wants: cached reads, the webhook and refresh routes, the landing
route, and the comments component.

```sh
npx create-next-app@latest my-site --typescript --app --no-tailwind
cd my-site
```

## Install the two packages

<div class="callout"><strong>Early access.</strong> <code>@polis-pub/sdk</code> and
<code>@polis-pub/next</code> aren't on npm yet. During the preview you install them from two files you've been
given, and everything else in this tutorial is the same. Once they're published, this step becomes
<code>npm install @polis-pub/sdk @polis-pub/next</code>.</div>

Put the two files in a `vendor/` folder **inside your project** and commit them. Vercel builds from your
repository, so the files have to be in it:

```sh
mkdir vendor
cp ~/Downloads/polis-pub-sdk-0.1.0.tgz ~/Downloads/polis-pub-next-0.1.0.tgz vendor/
npm install ./vendor/polis-pub-sdk-0.1.0.tgz ./vendor/polis-pub-next-0.1.0.tgz
git add vendor package.json package-lock.json
```

Install **both in the same command**: `@polis-pub/next` depends on `@polis-pub/sdk`, and npm then uses your
copy rather than looking for one on npm that isn't there yet. Your `package.json` ends up with `file:` entries,
like this site's (below).

If you're given newer files later, replace them in `vendor/` and run the same `npm install` line again.
If npm keeps the old one, delete `node_modules/@polis-pub` and the two `@polis-pub` entries in
`package-lock.json` first.

## Three settings

Copy `.env.example` to `.env.local` for local work, and set the same values in Vercel later:

::file .env.example

`POLIS_SITE` is the only one you need to start. The refresh secret is one you make yourself
(`openssl rand -hex 32`); the webhook secret comes in step 8, when you add the webhook.

<div class="callout"><strong>Using an AI assistant?</strong> Point it at
<code>node_modules/@polis-pub/sdk/AGENTS.md</code> first. It explains polis in five lines and the whole API in
twenty, written for the assistant that's writing your code. <code>node_modules/@polis-pub/next/README.md</code>
has the full setup, with a check for every piece.</div>

The dependencies this site uses beyond those two are its own choices: `unified` and friends to render markdown,
and the fonts. None of them are polis's.

::file package.json
