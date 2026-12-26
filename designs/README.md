# The designs

vdibart.com changes its look now and then. Every design it has had is a git tag, `design/<name>`, and can come back.

## Sunny city, from 26 December 2026

`design/sunny-city`. A bright toy city of the people this site follows, which you can drive through, and one coral
ribbon that runs down the posts. Flat colour, one ink line, right-angled turns; no glow and no dark mode.

![The sunny city front page](sunny-city.jpg)

## The grid, November to December 2026

`design/the-grid`. A dark field and hairline traces, with a light version for readers whose device asks for one.

![The grid front page](the-grid.jpg)

## Go back to one

```sh
scripts/design.sh              # list them
scripts/design.sh the-grid     # put it in the working tree
npm run dev                    # look
```

Commit and push to keep it, or `git reset --hard` to undo. It changes only the files a design owns (listed at the top
of the script), so the old look runs on today's code for reading posts, the webhook and the licence.

To undo a deployment that went wrong, use Vercel's Instant Rollback instead: it is quicker, and needs no commit.

## Add one

1. Change only what a design owns. Code that belongs to the look goes in `lib/design/`.
2. When it is live, save a picture of the front page here, 1440 by 900, and add a section above.
3. Commit, then tag that commit and push the tag:

   ```sh
   git tag -a design/<name> -m "One line about it"
   git push origin design/<name>
   ```

If a change to the plumbing breaks an old design, `npm run build` says so when you restore it. Fix it then, and move on.
