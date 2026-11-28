// This website's half of the projection: "I display vdibart.polis.pub, and
// its redirected post pages land at /polis/post." The site signs the other
// half (`polis projection add vdibart.com`, or ask its agent). Together they
// make this provably the display the author authorised.
import { polis } from '@/lib/polis';

export const dynamic = 'force-static';

export function GET() {
  return new Response(polis.projectionFile({ posts: '/polis/post' }), {
    headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
  });
}
