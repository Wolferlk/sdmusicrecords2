import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { site } from '@/data/site';
import { getContent } from '@/lib/content';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  axes: ['wdth'],
  variable: '--font-archivo',
});

const url = process.env.NEXT_PUBLIC_SITE_URL;

export async function generateMetadata(): Promise<Metadata> {
  const { description } = (await getContent()).site;
  return {
    metadataBase: url ? new URL(url) : undefined,
    title: { default: site.name, template: `%s | ${site.name}` },
    description,
    openGraph: { siteName: site.name, type: 'website' },
  };
}

export const viewport: Viewport = { themeColor: '#b9141a', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
