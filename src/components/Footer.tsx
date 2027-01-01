import Image from 'next/image';
import Link from 'next/link';
import { nav, site } from '@/data/site';

const links = [
  ...nav,
  { href: '/submit-demo', label: 'Submit demo' },
  { href: '/support', label: 'Earn from your music' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <p className="footer-line">{site.tagline}</p>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <Image className="footer-mark" src="/brand/wordmark.webp" alt={site.name} width={1400} height={281} sizes="100vw" />
        <p className="footer-legal">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
