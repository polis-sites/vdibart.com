// The tutorial's steps, in order (tutorial/NN-<slug>.md holds each one's text).

export const STEPS = [
  { slug: 'what-you-are-building', title: 'What you’re building', summary: 'A website on a polis site: the source stays yours, the shape is up to you.' },
  { slug: 'start', title: 'Start the app', summary: 'A Next.js app, two packages, three settings.' },
  { slug: 'read-the-posts', title: 'Read the posts', summary: 'One reader for the whole site, and a front page from its index.' },
  { slug: 'render-a-post', title: 'Render a post', summary: 'Signed markdown in, your HTML out, and the contract every post page carries.' },
  { slug: 'walk-the-tree', title: 'Walk the tree', summary: 'Everything a site publishes, by type, and the sites it follows. Shape it any way you like.' },
  { slug: 'hooks', title: 'Bend it with hooks', summary: 'Your URLs, your images, your edits, without forking anything.' },
  { slug: 'comments-and-follows', title: 'Comments and follows', summary: 'Readers reply as their own polis sites, from your pages.' },
  { slug: 'stay-fresh', title: 'Stay fresh', summary: 'A signed webhook on every publish, and a refresh for when you want one.' },
  { slug: 'become-the-display', title: 'Become the display', summary: 'Two signed halves that make this website provably the author’s.' },
  { slug: 'deploy', title: 'Deploy', summary: 'GitHub to Vercel, with the settings and the domain.' },
] as const;

export type Step = (typeof STEPS)[number];
