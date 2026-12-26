A blog is one shape. A polis site publishes more than posts: replies to other people, tags, signed statements.
The SDK hands you all of it, so you can build a portfolio, a reading log or a network page as easily as a blog.

`polis.getIndex()` reads the index once and groups everything by type:

```ts
const tree = await polis.getIndex();
tree.posts;          // the writing
tree.comments;       // my replies on other sites; each has .inReplyTo
tree.tags;           // signed labels
tree.attestations;   // signed statements: same-as, projections, grants…
tree.byType;         // every type, including ones this SDK version doesn't know yet
```

`polis.walk()` goes through it newest first, and reads a node's full content only when you call `load()`. So
"every post tagged *drop-2*" or "my last five replies" costs exactly the reads it needs:

```ts
const shelf = [];
for await (const node of polis.walk({ types: ['comment'] })) {
  const reply = await node.load();      // parsed: frontmatter, markdown, inReplyTo
  if (shelf.push(reply) >= 5) break;
}
```

And `polis.at(site)` is the same reader on **another** site, with your hooks and caching. The sites you
follow are content trees too:

```ts
for (const f of await polis.getFollowing()) {
  const latest = (await polis.at(f.url).getPosts()).slice(0, 3);
}
```

This site's [tree page](/tree) draws `getIndex()` as a literal tree, and its [network page](/network) is
`getFollowing()` plus `at()`. No webhook tells this website when somebody else posts, so `polisFetch` asks
their sites again after an hour (`createPolisFetch({ others: 600 })` makes it ten minutes). Your own follow list needs
the same, because your webhook announces posts, not follows: that's the small `getFollowing` in `lib/polis.ts`.

::file app/tree/page.tsx

::file app/network/page.tsx

The front page's city is the same follow list, drawn: each building is someone this site follows, with the newest
thing they wrote. Asking every site in turn would be slow, so it asks polis's discovery service, which already knows
who posted last. Other people's servers can be slow or down, so there is always something to fall back on:

::file lib/city.ts
