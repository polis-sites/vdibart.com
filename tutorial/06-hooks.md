Three hooks shape what the SDK gives you, without forking it. They live in `createPolis({ hooks })`, so
every page gets the same answer:

- **`transformPost(post)`** changes a post before any page sees it. These posts start with a `# Title` line,
  and this design sets the title itself, so the hook takes the line off.
- **`resolveLink(href, post)`** decides where a link to one of the site's own posts points. The default is the
  same path on your website (`/posts/20260303/x.html`). This site prefers `/posts/20260303/x`, and the same
  hook is what polis.pub's redirects follow (step 9), so there's one rule for every link.
- **`resolveImage(src, post)`** decides where images load from. The default makes the site's own images
  absolute on the polis site, so they load on your domain with nothing copied. Swap in a CDN here if you like.

::file lib/polis.ts

<div class="callout"><strong>The rule:</strong> hooks change what <em>you show</em>, never what the author
<em>signed</em>. The signed bytes are still <code>post.raw</code>, and the source link still goes to the
original.</div>
