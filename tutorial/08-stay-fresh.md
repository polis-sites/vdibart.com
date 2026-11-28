Every read is cached, so pages are fast and the polis site isn't asked for anything twice. Three things
make it new again, each for a different reason.

**1. Publishing: the webhook.** Your polis site POSTs a signed event to your website whenever a post is
published, updated or removed. `polisWebhook` checks the signature, answers straight away, then expires just
that post's page and the post list:

::file app/polis-webhook/route.ts

To subscribe it, add a webhook on your site for **all posts from me**, pointing at
`https://<your website>/polis-webhook`. You can do it from Enhance in the owner app, or tell your agent
*"notify my website when I post"*. The secret appears **once**: put it in `POLIS_WEBHOOK_SECRET`. Send a test
ping from the same place; a 200 means it's wired.

**2. Changing the design: just deploy.** A design change is a code change, and every deployment renders every
page again from the current code. You never need to publish something to see a new design. Locally,
`npm run dev` reloads as you edit.

**3. Re-reading everything, on demand.** For a fresh start, a webhook that was down, or plain curiosity,
`polisRefresh` expires every cached read at once. It's closed until you give it a secret:

::file app/polis/refresh/route.ts

```sh
curl -X POST -H "Authorization: Bearer $POLIS_REFRESH_SECRET" https://vdibart.com/polis/refresh
```
