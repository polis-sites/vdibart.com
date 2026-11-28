Any framework works; the SDK reads files with `fetch` and has no opinions. This site uses Next.js, because
`@polis-pub/next` adds the three things a Next.js site wants: cached reads, the webhook route and the comments
component.

```sh
npx create-next-app@latest my-site --typescript --app --no-tailwind
cd my-site
npm install @polis-pub/sdk @polis-pub/next
```

Then three settings. Copy `.env.example` to `.env.local` for local work, and set the same values in Vercel later:

::file .env.example

`POLIS_SITE` is the only one you need to start. The webhook secret comes in step 8, when you add the webhook.

<div class="callout"><strong>Using an AI assistant?</strong> Point it at
<code>node_modules/@polis-pub/sdk/AGENTS.md</code> first. It explains polis in five lines and the whole API in
twenty, written for the assistant that's writing your code.</div>

The dependencies this site uses beyond those two are its own choices: `unified` and friends to render markdown,
and the fonts. None of them are polis's.

::file package.json
