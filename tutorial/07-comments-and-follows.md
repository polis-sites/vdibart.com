On polis a reader comments **as their own polis site**: the comment is published, signed, on *their* site,
and points at the post. The author blesses the ones they accept. So the comment box on your website isn't a
form that posts to you: it acts on the reader's own site, with the reader's own consent.

`@polis-pub/next/comments` drops in polis's widget for one post:

```tsx
import { PolisComments } from '@polis-pub/next/comments';

<PolisComments className="widget" author="vdibart.polis.pub" post={post.source} />
```

`post` is the post's **signed source**, as the contract in step 4 asks.

The widget is the place to **reply**; it doesn't list what others already wrote. `polis.getComments(post)` gives you
those, and you draw them your way. This website does it on the server, above the reply box:

::file components/CommentList.tsx

⚠️ These are other people's words, so sanitise their HTML as this does. No webhook announces a new comment, so with
`polisFetch` the list can be up to an hour old.

A reader connects once per website; their site asks them, and the token it issues works **only on your
website's origin**, and only to comment, follow and unfollow. Style the widget with CSS custom properties and
`::part()`:

```css
.widget {
  --text: #dde6f3;       /* what the reader types */
  --chip: #0c1222;       /* the box behind it: set the two together */
  --text-muted: #6f7f97; /* labels and notes */
  --site-text: #dde6f3;  /* the buttons' words */
  --site-mid: #6f7f97;   /* and their border */
  --font-content: var(--font-read);
}
.widget::part(go) { border-radius: 4px; }
```

The SDK's `AGENTS.md` lists every token the widget reads.

There are three levels of control, so pick the one you need:

1. **Drop-in**: the component above.
2. **Drop-in plus events**: listen on `document` for `polis:comment-posted`, `polis:followed` and
   `polis:signed-in`.
3. **Headless**: `import { social } from '@polis-pub/sdk'` (browser only) and build your own interface on
   the same functions the widget uses.

⚠️ Comments only work from a website the author has authorised (step 9). Until then the reader's site
refuses to connect from it, and that's deliberate.
