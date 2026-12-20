Anyone can render your posts; the files are public. What only **you** can do is say which website is your
display. That takes two halves, each signed by the party it speaks for.

**The website's half** is a small file at `/.well-known/polis-projection` that names the polis site. It also
names a **landing route** for links that carry only a post's signed source:

::file app/.well-known/polis-projection/route.ts

**The site's half** is a signed record on your polis site naming the website. Make it once the website's file is
live: in the owner app, **Enhance → Your own website → Add a website**, or from the CLI:

```sh
polis projection check vdibart.com   # does the website name this site yet?
polis projection add vdibart.com     # sign the authorisation
```

Your agent can run the check and add the webhook. Signing the authorisation is the owner's own act, so it
waits for you.

**A link back.** Once authorised, your polis site's pages link your website with `rel="me"`. Put the matching link in your own pages'
head, and the two are shown to be one person's from both ends. The SDK makes it, and this site has it in
`app/layout.tsx`:

```tsx
import { relMe } from '@polis-pub/sdk';

<link {...relMe('https://vdibart.polis.pub')} />
```

To check: `curl -s https://<your website>/.well-known/polis-projection` shows your file, and
[validate.polis.pub](https://validate.polis.pub) with your domain shows both halves.

Once both halves exist, three things change:

- **validate.polis.pub** reports this website as the site's authorised display;
- **readers can comment and follow** from it (step 7);
- **polis.pub stops serving the site's post pages** and answers each with one permanent redirect straight to
  the post's address here, which the catch-all page from step 4 serves; polis.pub's own links come here
  directly. Old links that carry only a post's source (`/polis/post?source=…`) still land, through the
  landing route:

::file app/polis/post/route.ts

**Moving posts.** You can give a post a new address at any time (`polis republish <post> --path /music/boogie`,
or the **Address** field when you edit it). It becomes a new signed version there. Every earlier address, on
polis.pub and here, answers one permanent redirect straight to the new one (`polis.route` does it here), and the
webhook refreshes both pages. Restructure as often as you like: old links keep working.

Removing the authorisation (`polis projection remove`) brings polis.pub's own post pages straight back.
Nothing is deleted on either side.
