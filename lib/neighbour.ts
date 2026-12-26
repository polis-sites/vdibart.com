export type Neighbour = { domain: string; posts: number; title: string; at: string; url: string };
/** readAt: when the network was read; null for the static city. */
export type City = { readAt: string | null; sites: Neighbour[] };

/** "scott.polis.pub" → "scott"; any other domain whole. */
export const shortName = (domain: string) => domain.replace(/\.polis\.pub$/, '');
