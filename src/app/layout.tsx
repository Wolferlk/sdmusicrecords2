import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import Dock from '@/components/Dock';
import Footer from '@/components/Footer';
import Nav from '@/components/Nav';
import { site } from '@/data/site';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  axes: ['wdth'],
  variable: '--font-archivo',
});

const url = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: url ? new URL(url) : undefined,
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: 'website' },
};

export const viewport: Viewport = { themeColor: '#b9141a', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Dock />
      </body>
    </html>
  );
}
