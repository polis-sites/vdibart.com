This site deploys from GitHub to Vercel. Every push to `main` is a production deployment, and every other branch
gets a preview.

1. **Push the repository to GitHub**, then in Vercel choose *Add New → Project* and import it. Vercel detects
   Next.js; there's nothing to configure.
2. **Set the environment variables** (Settings → Environment Variables): `POLIS_SITE`, `POLIS_DISPLAY`, and,
   once you have them, `POLIS_WEBHOOK_SECRET` and `POLIS_REFRESH_SECRET`. Mark the two secrets *Sensitive*.
3. **Add your domain** (Settings → Domains) and point its DNS where Vercel says.
4. **Then step 9**: with the domain live, its `/.well-known/polis-projection` answers, and you can authorise it.
5. **Then step 8's webhook**, pointing at the live domain.

Publish a post and watch it appear. That's the whole loop: write and sign on your polis site, and this website
renders it in its own shape, refreshed by a signed webhook and provably yours.

<div class="callout"><strong>Make it yours.</strong> Everything above is the shape I wanted, a simple blog with
a tree and a network. The SDK doesn't care. Change <code>app/page.tsx</code>, keep the contract from step 4,
and build whatever you want.</div>
