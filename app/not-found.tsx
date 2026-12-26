import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Nothing here' };

export default function NotFound() {
  return (
    <header className="top lost">
      <div>
        <h1>Nothing at this address</h1>
        <p>The post may have moved, or the link may be mistyped.</p>
        <p><a className="btn" href="/">See all the posts</a></p>
      </div>
    </header>
  );
}
