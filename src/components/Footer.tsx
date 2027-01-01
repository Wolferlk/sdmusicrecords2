import Image from 'next/image';
import Link from 'next/link';
import { getContent } from '@/lib/content';
import FooterRadio from './FooterRadio';

const columns = [
  {
    title: 'Music',
    links: [
      { href: '/listen', label: 'Listen live' },
      { href: '/releases', label: 'Releases' },
      { href: '/artists', label: 'Artists' },
      { href: '/releases/Shades_of_Romance', label: 'Shades of Romance' },
    ],
  },
  {
    title: 'Studio',
    links: [
      { href: '/allstudios', label: 'Our studios' },
      { href: '/studio-pricing', label: 'Pricing' },
      { href: '/tools/editor', label: 'Online editor' },
      { href: '/tools/merge', label: 'Merge songs' },
    ],
  },
  {
    title: 'Label',
    links: [
      { href: '/aboutus', label: 'About' },
      { href: '/join-label', label: 'Join the label' },
      { href: '/submit-demo', label: 'Submit demo' },
      { href: '/support', label: 'Earn from your music' },
    ],
  },
];

/** +94778231121 → +94 77 823 1121 */
const spaced = (n: string) => n.replace(/^(\+94)(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4');

export default async function Footer() {
  const { site } = await getContent();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([site.name, ...site.address].join(', '))}`;
  return (
    <footer className="footer">
      <div className="wrap">
        <FooterRadio />

        <div className="footer-top">
          <div className="footer-lead">
            <p className="footer-line">{site.tagline}</p>
            <div className="actions">
              <Link href="/submit-demo" className="btn btn-red">
                Submit your demo
              </Link>
              <Link href="/studio-pricing" className="btn btn-line">
                Book the studio
              </Link>
            </div>
          </div>
          <nav className="footer-links" aria-label="Footer">
            {columns.map((c) => (
              <div key={c.title}>
                <h2>{c.title}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <address className="footer-contact">
          <div>
            <h2>Visit</h2>
            <a href={map} target="_blank" rel="noreferrer">
              {site.address.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </a>
          </div>
          <div>
            <h2>WhatsApp</h2>
            {site.whatsapp.map((n) => (
              <a key={n} href={`https://wa.me/${n.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                {spaced(n)}
              </a>
            ))}
          </div>
          <div>
            <h2>Email</h2>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </address>

        <Image className="footer-mark" src="/brand/wordmark.webp" alt={site.name} width={1400} height={281} sizes="100vw" />
        <div className="footer-legal">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <a href="#main">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
