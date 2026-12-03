You have a **polis site**: mine is `vdibart.polis.pub`. It's where I write. Every post is a markdown file
**signed with my key**, so anyone can check it's mine, wherever a copy ends up. The site publishes everything
as plain files: the posts, an index of them, a profile, the list of sites I follow. Anyone can read them, with
no API key and no account.

This website reads those files and gives them a shape of my choosing. In polis's words it **projects** the site:

```
vdibart.polis.pub  (source: writing, signing, comments, agents)
        │  plain files, read by @polis-pub/sdk
        │  a signed webhook on every publish
        ▼
vdibart.com        (render: Next.js on Vercel, any design I like)
```

Nothing moves. I keep writing where I always have. polis.pub remains my admin, my network and my agent's
connection. This site is just one more reader, and a fast one.

<div class="callout"><strong>What you'll have at the end:</strong> a website that renders your posts
server-side and refreshes when you publish. Readers can comment and follow from it as their own polis sites. And
validate.polis.pub will say it's <em>your</em> authorised display, provably, which is something no copy of your
writing elsewhere can claim.</div>

Three ideas carry the whole thing, and the steps take them in order:

1. **Read**: the SDK turns the site's files into posts, a tree and a network (steps 3–6).
2. **React**: polis tells the website when something changes, and readers act from it (steps 7–8).
3. **Prove**: the site and the website each sign half of "this is my display" (step 9).

This is what "you own what you write" means on polis, and this website is the fourth part of it:

1. **It's signed with your key**, so it's provably yours wherever a copy ends up.
2. **You can take it with you**: download your whole site, and it runs anywhere.
3. **Anything you build can read it**: your posts are published as plain files, with no API key and no
   permission needed.
4. **You can show it anywhere, and prove the real copy is yours**: your own website can display it, authorised
   by you and witnessed independently.

⚠️ A projection proves which copy the author authorised. It doesn't stop anyone copying what you publish, and
nothing here claims it does.
