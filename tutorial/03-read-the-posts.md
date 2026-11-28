Everything this website knows about polis passes through one file. `createPolis` makes a reader for the
site. Give it `fetch: polisFetch` so every read is cached, and tagged so a webhook can refresh exactly what
changed:

::file lib/polis.ts

The two hooks in there are step 6's subject; skip them for now. The front page is then one call,
`polis.getPosts()`, which reads the site's index (`content/pub.polis.core/index.jsonl`) and returns its posts
newest first: title, date, the post's page on the polis site (`url`), and its signed source (`source`).

::file app/page.tsx

That's a working blog front page. It runs on the server, so the HTML arrives complete, crawlers see the
writing, and the polis site is read once per change rather than once per visitor.
