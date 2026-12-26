import type { Metadata } from 'next';
import { Anybody, Hanken_Grotesk, JetBrains_Mono } from 'next/font/google';
import { relMe } from '@polis-pub/sdk';
import { Nav } from '@/components/Nav';
import { DISPLAY, SITE, SITE_HOST } from '@/lib/polis';
import './globals.css';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anybody', display: 'swap' });
const text = Hanken_Grotesk({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-hanken', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(DISPLAY),
  title: { default: 'vdibart.com', template: '%s, vdibart.com' },
  description: 'We can make the open web fun again. Vincent’s posts, signed on vdibart.polis.pub and shown here, and how this website was built on polis.',
  alternates: { types: { 'application/atom+xml': '/feed.xml' } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <head>
        {/* The polis site's pages link here with rel="me"; this is the link back. */}
        <link {...relMe(SITE)} />
      </head>
      <body>
        <header className="head">
          <a className="name" href="/">vdibart.com</a>
          <Nav />
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div>
            <span>Written and signed on <a href={SITE}>{SITE_HOST}</a></span>
            <nav aria-label="Footer">
              <a href="https://www.linkedin.com/in/vdibart/">LinkedIn</a>
              <a href="/feed.xml">RSS</a>
              <a href="https://github.com/polis-sites/vdibart.com">Source on GitHub</a>
              <a href={`https://validate.polis.pub/?url=${encodeURIComponent(DISPLAY)}`}>Verify this site</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
