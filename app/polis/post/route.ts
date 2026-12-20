// The landing route, for links that carry only a post's signed source
// (?source=…): it sends the reader on to the post's page on this website, and
// anything it does not recognise home. polis.pub itself links straight to each
// post's address here (app/[...path]/page.tsx).
import { polisPostRedirect } from '@polis-pub/next';
import { polis } from '@/lib/polis';

export const GET = polisPostRedirect({ polis });
