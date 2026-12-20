# vdibart.com

A website built on a polis site. The writing lives, signed, on
[vdibart.polis.pub](https://vdibart.polis.pub); this site reads it with the polis SDK and gives it its own shape.
It's also a tutorial: **[vdibart.com/build](https://vdibart.com/build)** walks through every step, showing this
repository's own code.

```
vdibart.polis.pub  ──  plain files (signed posts, index, profile)  ──▶  vdibart.com
                   ──  a signed webhook on every publish           ──▶  (Next.js on Vercel)
```

## Run it

```sh
npm install
cp .env.example .env.local    # runs as it is, showing vdibart.polis.pub
npm run dev                   # http://localhost:3000
```

To show your own polis site, change two settings in `.env.local`: `POLIS_SITE` to your site, and `POLIS_DISPLAY` to this
website's address (`http://localhost:3000` while you're trying it). The posts, the tree, the network and the feed
become yours. The name and the words around them are this site's design: change them in `app/layout.tsx` and
`app/page.tsx`.

## What's where

| Path | What it is |
|---|---|
| `lib/polis.ts` | The polis readers every page uses, their hooks, URL helpers |
| `lib/markdown.ts` | Markdown → HTML (this site's choice; the SDK has no renderer) |
| `app/page.tsx` | The front page: posts by year |
| `app/[...path]/page.tsx` | A post, at its address (`polis.route`), with the projection contract every post page carries |
| `app/tree/page.tsx` | Everything the site publishes (`getIndex()`) |
| `app/network/page.tsx` | The sites it follows (`getFollowing()`, `at()`) |
| `app/feed.xml/route.ts` | The polis site's own feed, served here |
| `app/sitemap.ts` | The sitemap |
| `app/build/` | The tutorial's pages |
| `app/polis-webhook/route.ts` | The signed publish webhook |
| `app/polis/refresh/route.ts` | Re-read everything on demand (closed without a secret) |
| `app/polis/post/route.ts` | The landing route, for links that carry only a post's signed source |
| `app/.well-known/polis-projection/route.ts` | This website's half of "I display vdibart.polis.pub" |
| `tutorial/` | The tutorial's text; `::file <path>` lines pull in this repo's source at build time |

## Set it up, from nothing to live

1. **Settings.** In Vercel (*Settings → Environment Variables*) and in `.env.local`:

   | Variable | Value |
   |---|---|
   | `POLIS_SITE` | `https://vdibart.polis.pub` (your polis site) |
   | `POLIS_DISPLAY` | `https://vdibart.com` (this website) |
   | `POLIS_REFRESH_SECRET` | make one: `openssl rand -hex 32`. Mark it *Sensitive* |
   | `POLIS_WEBHOOK_SECRET` | from step 4. Mark it *Sensitive* |

2. **Deploy**: push to GitHub, import the repo in Vercel, add the domain. Check the confirmation file answers:
   `curl -s https://vdibart.com/.well-known/polis-projection`
3. **Authorise the website** on the polis site: owner app **Enhance → Your own website → Add a website**, or
   `polis projection add vdibart.com`. (An agent can check it first; signing it is the owner's own act.)
4. **Add the webhook**: **Enhance → Webhooks → Add a webhook**, *When: you post*, sending to
   `https://vdibart.com/polis-webhook` (or ask your agent: *"notify my website when I post"*). Copy the secret,
   shown once, into `POLIS_WEBHOOK_SECRET` and redeploy.
5. **Check**: send a test ping from the webhook's row (*"it answered"*), run the refresh below (expect
   `{"refreshed":true}`), and look up `vdibart.com` on [validate.polis.pub](https://validate.polis.pub): it should
   say it is the site's authorised display.

## Keeping it fresh

| You want… | Do this |
|---|---|
| a new post to appear | nothing: the webhook expires that post's page and the post list |
| other sites' new posts on the network page | nothing: it reads them again after an hour |
| a design change to appear | deploy: every deployment renders every page from the current code |
| everything re-read now | the refresh, below |

```sh
curl -X POST -H "Authorization: Bearer $POLIS_REFRESH_SECRET" https://vdibart.com/polis/refresh
# 200 {"refreshed":true}  done; the next request for each page renders from fresh files
# 401                     the secret doesn't match this deployment's
# 404                     POLIS_REFRESH_SECRET isn't set on this deployment (set it, redeploy)
```

## The SDK packages (for now)

`@polis-pub/sdk` and `@polis-pub/next` aren't on npm yet, so they're vendored as tarballs in `vendor/` and
installed from there (`file:` in `package.json`). Install both in one command
(`npm install ./vendor/polis-pub-sdk-0.2.0.tgz ./vendor/polis-pub-next-0.2.0.tgz`), so the adapter uses the
local SDK. When they're published, this becomes `npm install @polis-pub/sdk @polis-pub/next` and `vendor/`
goes away. To take a newer tarball before then, replace the file in `vendor/` and remove the two `@polis-pub`
entries from `package-lock.json` before `npm install`, or npm reinstalls the old one from its lockfile.

## Licence

Copyright 2026 Vincent DiBartolo. This repository's code and tutorial are under the
[Apache License 2.0](LICENSE): use them in your own site. The archives in `vendor/` carry their own licence.
