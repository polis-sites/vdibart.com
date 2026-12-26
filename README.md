# vdibart.com

**[vdibart.com](https://vdibart.com)** is a personal website built on a [polis](https://polis.pub) site, and a worked
example you can copy.

polis is open-source software for publishing on your own domain: every post is a plain file, signed with its author's
key. The writing here lives, signed, on [vdibart.polis.pub](https://vdibart.polis.pub). This site reads it with the
[polis SDK](https://www.npmjs.com/package/@polis-pub/sdk) and gives it its own design, and each post still links to its
signed source, so a reader can check it.

**[vdibart.com/build](https://vdibart.com/build)** is a tutorial that walks through every step, showing this
repository's own code. The shorter version is the guide
[Your own website](https://github.com/polis-sites/polis/blob/main/docs/general/guides/your-own-website.md).

```
vdibart.polis.pub  ──  plain files (signed posts, index, profile)  ──▶  vdibart.com
                   ──  a signed webhook on every publish           ──▶  (Next.js on Vercel)
```

## Run it

You need Node 20.9 or newer.

```sh
npm install
cp .env.example .env.local    # runs as it is, showing vdibart.polis.pub
npm run dev                   # http://localhost:3000
```

To show your own polis site, change two settings in `.env.local`: `POLIS_SITE` to your site, and `POLIS_DISPLAY` to this
website's address (`http://localhost:3000` while you're trying it). The posts, the tree, the network and the feed
become yours. The name and the words around them are this site's design: change them in `app/layout.tsx`,
`app/page.tsx` and `lib/design/timeline.ts`, and the stand-in neighbours in `lib/city.ts`.

## What's where

| Path | What it is |
|---|---|
| `lib/polis.ts` | The polis reader every page uses, its hooks, URL helpers |
| `lib/markdown.ts` | Markdown → HTML (this site's choice; the SDK has no renderer) |
| `components/CommentList.tsx` | The comments already on a post (`polis.getComments`), sanitised |
| `app/page.tsx` | The front page: the city, the posts by month, the neighbours |
| `lib/post.ts` | Which post an address is, and the contract's part of the page head |
| `designs/`, `scripts/design.sh` | Every design this site has had, and the way back to one |
| `lib/design/timeline.ts` | Which posts are large, and the sentence each opens with |
| `lib/city.ts` | The people the site follows and their newest posts, read every 15 minutes, with a fallback |
| `lib/design/draw-city.ts`, `components/CityHero.tsx` | The city, drawn on a canvas, and driving through it |
| `components/Ribbon.tsx`, `components/ReadingRail.tsx` | The ribbon that follows the reader |
| `app/[...path]/page.tsx` | A post, at its address (`polis.route`), with the projection contract every post page carries |
| `app/tree/page.tsx` | Everything the site publishes (`getIndex()`) |
| `app/network/page.tsx` | The sites it follows (`getFollowing()`, `polis.at()`) |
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
| a new follow, or other sites' new posts, on the network page | nothing: it reads them again after an hour |
| a design change to appear | deploy: every deployment renders every page from the current code |
| everything re-read now | the refresh, below |

```sh
curl -X POST -H "Authorization: Bearer $POLIS_REFRESH_SECRET" https://vdibart.com/polis/refresh
# 200 {"refreshed":true}  done; the next request for each page renders from fresh files
# 401                     the secret doesn't match this deployment's
# 404                     POLIS_REFRESH_SECRET isn't set on this deployment (set it, redeploy)
```

## The SDK packages

[`@polis-pub/sdk`](https://www.npmjs.com/package/@polis-pub/sdk) and
[`@polis-pub/next`](https://www.npmjs.com/package/@polis-pub/next) come from npm, at the exact versions in
`package.json`. To move to newer ones, update both together:

```sh
npm install --save-exact @polis-pub/sdk@latest @polis-pub/next@latest
```

## Licence

Copyright 2026 Vincent DiBartolo. This repository's code and tutorial are under the
[Apache License 2.0](LICENSE): use them in your own site.
