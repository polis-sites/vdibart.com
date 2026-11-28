// The publish webhook. vdibart.polis.pub POSTs here, signed, whenever a post
// is published, updated or removed ("all posts from me"). polisWebhook checks
// the signature, answers at once, then expires the cached reads of that post
// and of the post list, so the next reader gets the new pages.
import { polisWebhook } from '@polis-pub/next';

export const POST = polisWebhook({ secret: process.env.POLIS_WEBHOOK_SECRET ?? '' });
