import Link from 'next/link';
import { parts, type ListPart } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { readStored } from '@/lib/content';

const quick: ListPart[] = ['tracks', 'artists', 'releases', 'sets'];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const content = await readStored();
  return (
    <>
      <h1>What would you like to change?</h1>
      {(await searchParams).done === 'password' && (
        <p role="status" className="a-done">
          Your new password is saved.
        </p>
      )}
      <div className="actions a-quick">
        {quick.map((p, i) => (
          <Link key={p} href={`/admin/${p}/new`} className={i ? 'btn btn-line' : 'btn btn-red'}>
            Add {/^[aeiou]/.test(parts[p].one) ? 'an' : 'a'} {parts[p].one}
          </Link>
        ))}
      </div>
      <ul className="a-list a-parts">
        {Object.entries(parts).map(([part, p]) => (
          <li key={part}>
            <strong>{content[part as ListPart].length}</strong>
            <Link href={`/admin/${part}`}>
              <b>{p.title}</b>
              <span>{p.about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
