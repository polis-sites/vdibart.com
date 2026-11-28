// Re-read everything from the polis site, on demand, with no post:
//   curl -X POST -H "Authorization: Bearer $POLIS_REFRESH_SECRET" https://vdibart.com/polis/refresh
// Closed (404) unless POLIS_REFRESH_SECRET is set. A design change needs none
// of this: every deployment renders every page from the current code.
import { polisRefresh } from '@polis-pub/next';

export const POST = polisRefresh({ secret: process.env.POLIS_REFRESH_SECRET });
