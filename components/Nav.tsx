'use client';

import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Writing', match: (p: string) => p === '/' || p.startsWith('/posts') },
  { href: '/tree', label: 'The tree', match: (p: string) => p.startsWith('/tree') },
  { href: '/network', label: 'Network', match: (p: string) => p.startsWith('/network') },
  { href: '/build', label: 'How it’s built', match: (p: string) => p.startsWith('/build') },
];

export function Nav() {
  const path = usePathname() ?? '/';
  return (
    <nav className="nav" aria-label="Site">
      {LINKS.map((l) => (
        <a key={l.href} href={l.href} aria-current={l.match(path) ? 'page' : undefined}>
          {l.label}
        </a>
      ))}
    </nav>
  );
}
