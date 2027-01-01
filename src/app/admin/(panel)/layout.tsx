import Image from 'next/image';
import Link from 'next/link';
import AdminNav from '@/components/admin/AdminNav';
import { parts } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { getDb } from '@/lib/db';
import { signOut } from '../actions';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const waiting = await (await getDb()).collection('submissions').countDocuments({ status: 'new' }, { limit: 100 });
  return (
    <div className="a-panel">
      <header className="a-side">
        <Link href="/admin">
          <Image src="/brand/wordmark.webp" alt="Admin home" width={1400} height={281} sizes="180px" loading="eager" />
        </Link>
        <AdminNav
          links={[
            { href: '/admin', label: 'Home' },
            { href: '/admin/messages', label: 'Messages', count: waiting },
            ...Object.entries(parts).map(([part, p]) => ({ href: `/admin/${part}`, label: p.title })),
            { href: '/admin/site', label: 'Site details' },
            { href: '/admin/history', label: 'History' },
          ]}
        />
        <div className="a-me">
          <p>{me.email}</p>
          <Link href="/" target="_blank">
            Open the website
          </Link>
          <Link href="/admin/password">Change password</Link>
          <form action={signOut}>
            <button className="a-link">Sign out</button>
          </form>
        </div>
      </header>
      <main className="a-main">{children}</main>
    </div>
  );
}
