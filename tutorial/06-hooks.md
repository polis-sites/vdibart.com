Three hooks shape what the SDK gives you, without forking it. They live in `createPolis({ hooks })`, so
every page gets the same answer:

- **`transformPost(post)`** changes a post before any page sees it. These posts start with a `# Title` line,
  and this design sets the title itself, so the hook takes the line off.
- **`resolvePath(pagePath, post)`** decides each post's path on your website, from its address
  (`post.pagePath`). The default is the address itself. This site has always had its posts at
  `/posts/20260303/x`, so it takes the `.html` off; `polis.route` then answers both forms with the post, with
  no redirect, and every link, the sitemap and the feed use the same rule. Map posts somewhere else entirely
  and `route` answers a post's address with one permanent redirect to your path (or with the post itself, if
  you pass `fallback: 'serve'`).
- **`resolveLink(href, post)`** decides where a link inside a post to one of the site's own pages points. The
  default is the same path on your website; this site follows its own rule for posts.
- **`resolveImage(src, post)`** decides where images load from. The default makes the site's own images
  absolute on the polis site, so they load on your domain with nothing copied. Swap in a CDN here if you like.

::file lib/polis.ts

<div class="callout"><strong>The rule:</strong> hooks change what <em>you show</em>, never what the author
<em>signed</em>. The signed bytes are still <code>post.raw</code>, and the source link still goes to the
original.</div>
