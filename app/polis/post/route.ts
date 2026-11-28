// The landing route. While vdibart.polis.pub is projected here, polis.pub
// serves none of its post pages: it redirects each one to this route with the
// post's signed source (?source=…), and this sends the reader on to the post's
// page on this website. Anything it does not recognise goes home.
import { polisPostRedirect } from '@polis-pub/next';
import { polis } from '@/lib/polis';

export const GET = polisPostRedirect({ polis });
