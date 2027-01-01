'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { nav } from '@/data/site';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    // The menu button is hidden on wide screens, so don't leave the page locked there.
    const wide = window.matchMedia('(min-width: 1001px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', close);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', close);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const current = (href: string) => (path.startsWith(href) ? ('page' as const) : undefined);

  return (
    <header className="nav">
      <Link href="/" className="nav-logo" onClick={() => setOpen(false)}>
        <Image src="/brand/wordmark.webp" alt="SD Music Records, home" width={1400} height={281} sizes="200px" loading="eager" />
      </Link>
      <nav className="nav-links" aria-label="Main">
        {nav.map((l) => (
          <Link key={l.href} href={l.href} aria-current={current(l.href)}>
            {l.label}
          </Link>
        ))}
      </nav>
      <Link href="/submit-demo" className="btn btn-light nav-cta">
        Submit demo
      </Link>
      <button className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      {open && (
        <nav id="menu" className="menu" aria-label="Mobile">
          {[{ href: '/', label: 'Home' }, ...nav, { href: '/submit-demo', label: 'Submit demo' }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
