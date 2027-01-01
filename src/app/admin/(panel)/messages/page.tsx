import Link from 'next/link';
import ActButton from '@/components/admin/ActButton';
import { forms } from '@/data/forms';
import { lkr } from '@/data/pricing';
import { requireAdmin } from '@/lib/admin/session';
import { when } from '@/lib/admin/when';
import { getDb } from '@/lib/db';
import type { Submission } from '@/lib/submission';
import { markMessage, removeMessage } from '../../actions';

const SHOWN = 50;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin();
  const done = (await searchParams).show === 'done';
  const list = await (await getDb())
    .collection<Omit<Submission, 'status'> & { status: string }>('submissions')
    .find({ status: done ? 'done' : 'new' }, { sort: { createdAt: -1 }, limit: SHOWN })
    .toArray();
  return (
    <>
      <h1>Messages</h1>
      <p>Everything sent through the forms on the website, newest first.</p>
      <nav className="chips" aria-label="Which messages">
        <Link href="/admin/messages" aria-current={done ? undefined : 'page'}>
          New
        </Link>
        <Link href="/admin/messages?show=done" aria-current={done ? 'page' : undefined}>
          Done
        </Link>
      </nav>
      {!list.length && <p>{done ? 'Nothing is marked as done yet.' : 'No new messages.'}</p>}
      {list.length === SHOWN && <p>Showing the latest {SHOWN}.</p>}
      {list.map((m) => {
        const id = String(m._id);
        const form = forms[m.form];
        return (
          <article key={id} className="a-message">
            <header>
              <h2>{form?.subject ?? m.form}</h2>
              <time>{when(m.createdAt)}</time>
            </header>
            {m.booking && (
              <p>
                {m.booking.lines.map((l) => l.label).join(', ')}: <b>{lkr(m.booking.total)}</b>
              </p>
            )}
            <dl>
              {Object.entries(m.values).map(([name, value]) => (
                <div key={name}>
                  <dt>{form?.fields.find((f) => f.name === name)?.label ?? name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <footer>
              {m.values.email && (
                <a href={`mailto:${encodeURIComponent(m.values.email)}?subject=${encodeURIComponent('SD Music Records')}`} className="a-link">
                  Reply by email
                </a>
              )}
              <ActButton act={markMessage.bind(null, id, done ? 'new' : 'done')}>{done ? 'Move back to new' : 'Mark as done'}</ActButton>
              <ActButton act={removeMessage.bind(null, id)} ask="Delete this message for good? This can’t be undone.">
                Delete
              </ActButton>
            </footer>
          </article>
        );
      })}
    </>
  );
}
