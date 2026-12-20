import type { Metadata } from 'next';
import { Inter_Tight, Newsreader, JetBrains_Mono } from 'next/font/google';
import { relMe } from '@polis-pub/sdk';
import { Nav } from '@/components/Nav';
import { DISPLAY, SITE, SITE_HOST } from '@/lib/polis';
import './globals.css';

const ui = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });
const read = Newsreader({ subsets: ['latin'], variable: '--font-newsreader', style: ['normal', 'italic'], display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(DISPLAY),
  title: { default: 'vdibart', template: '%s · vdibart' },
  description: 'Writing on the open web, signed on vdibart.polis.pub and shown here. Also: how this website was built on polis.',
  alternates: { types: { 'application/atom+xml': '/feed.xml' } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${read.variable} ${mono.variable}`}>
      <head>
        {/* The polis site's pages link here with rel="me"; this is the link back. */}
        <link {...relMe(SITE)} />
      </head>
      <body>
        <header className="site-head">
          <div className="wrap">
            <div className="row">
              <a className="wordmark" href="/" aria-label="vdibart, home">
                <span className="node" aria-hidden="true" />
                vdibart<span className="tld">.com</span>
              </a>
              <Nav />
            </div>
            <div className="horizon" aria-hidden="true" />
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="site-foot">
          <div className="wrap row">
            <span>
              Written and signed on <a href={SITE}>{SITE_HOST}</a>. Shown here by its own SDK.
            </span>
            <span>
              <a href="/build">How this site works</a> · <a href="/feed.xml">RSS</a> ·{' '}
              <a href={`https://validate.polis.pub/?url=${encodeURIComponent(DISPLAY)}`}>Verify this display</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
