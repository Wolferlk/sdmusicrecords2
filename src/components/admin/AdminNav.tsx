'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminNav({ links }: { links: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin">
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={(l.href === '/admin' ? path === l.href : path.startsWith(l.href)) ? 'page' : undefined}>
          {l.label}
          {Boolean(l.count) && <em>{l.count}</em>}
        </Link>
      ))}
    </nav>
  );
}
