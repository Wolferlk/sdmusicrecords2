import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import AccountForm from '@/components/admin/AccountForm';
import { whoIsIn } from '@/lib/admin/session';
import { changePassword } from '../actions';

export default async function PasswordPage() {
  const me = await whoIsIn();
  if (!me) redirect('/admin/login');
  return (
    <main className="a-door">
      <Image src="/brand/wordmark.webp" alt="SD Music Records" width={1400} height={281} sizes="260px" loading="eager" />
      <div className="card">
        <h1>{me.mustChange ? 'Choose your own password' : 'Change your password'}</h1>
        <p>{me.mustChange ? 'You signed in with a temporary password. Replace it to open the admin panel.' : 'This signs you out on every other device.'}</p>
        <AccountForm
          act={changePassword}
          button="Save password"
          fields={[
            { name: 'now', label: me.mustChange ? 'Temporary password' : 'Current password', type: 'password', autoComplete: 'current-password' },
            { name: 'next', label: 'New password', type: 'password', autoComplete: 'new-password', hint: 'At least 10 characters' },
            { name: 'again', label: 'New password again', type: 'password', autoComplete: 'new-password' },
          ]}
        />
        {!me.mustChange && <Link href="/admin">Back to the panel</Link>}
      </div>
    </main>
  );
}
