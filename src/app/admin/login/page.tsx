import Image from 'next/image';
import { redirect } from 'next/navigation';
import AccountForm from '@/components/admin/AccountForm';
import { whoIsIn } from '@/lib/admin/session';
import { signIn } from '../actions';

export default async function LoginPage() {
  if (await whoIsIn()) redirect('/admin');
  return (
    <main className="a-door">
      <Image src="/brand/wordmark.webp" alt="SD Music Records" width={1400} height={281} sizes="260px" loading="eager" />
      <div className="card">
        <h1>Sign in</h1>
        <AccountForm
          act={signIn}
          button="Sign in"
          fields={[
            { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
            { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
          ]}
        />
      </div>
    </main>
  );
}
