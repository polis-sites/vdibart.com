// This website's half of the projection: "I display vdibart.polis.pub, and
// a link carrying only a post's source lands at /polis/post." The site's owner
// signs the other half (`polis projection add vdibart.com`). Together they
// make this provably the display the author authorised.
import { polis } from '@/lib/polis';

export const dynamic = 'force-static';

export function GET() {
  return new Response(polis.projectionFile({ posts: '/polis/post' }), {
    headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
  });
}
