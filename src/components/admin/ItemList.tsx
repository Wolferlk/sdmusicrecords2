'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { moveItem, removeItem } from '@/app/admin/actions';
import ActButton from './ActButton';

export type Row = { id: string; name: string; about: string; picture?: string; page?: string };
type Props = { part: string; one: string; rows: Row[]; sorted?: boolean };

export default function ItemList({ part, one, rows, sorted }: Props) {
  const [find, setFind] = useState('');
  const words = find.toLowerCase().trim();
  const shown = rows.filter((r) => `${r.name} ${r.about}`.toLowerCase().includes(words));
  return (
    <>
      {rows.length > 8 && (
        <div className="field a-find">
          <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" aria-label="Search this list" />
          <p aria-live="polite">
            {shown.length} of {rows.length}
          </p>
        </div>
      )}
      {!shown.length && <p>{rows.length ? 'Nothing matches that search.' : 'Nothing here yet.'}</p>}
      <ul className="a-list">
        {shown.map((r) => {
          const at = rows.indexOf(r);
          return (
            <li key={r.id}>
              {r.picture ? <Image src={r.picture} alt="" width={112} height={112} sizes="56px" /> : <i />}
              <Link href={`/admin/${part}/${encodeURIComponent(r.id)}`}>
                <b>{r.name}</b>
                <span>{r.about}</span>
              </Link>
              <div>
                {sorted && !words && (
                  <>
                    <ActButton act={() => moveItem(part, r.id, -1)} label={`Move ${r.name} up`} disabled={at === 0}>
                      ↑
                    </ActButton>
                    <ActButton act={() => moveItem(part, r.id, 1)} label={`Move ${r.name} down`} disabled={at === rows.length - 1}>
                      ↓
                    </ActButton>
                  </>
                )}
                {r.page && (
                  <a href={r.page} target="_blank" className="a-link" aria-label={`View ${r.name} on the website`}>
                    View
                  </a>
                )}
                <ActButton
                  act={() => removeItem(part, r.id)}
                  ask={`Remove “${r.name}” from the website? You can undo this in History.`}
                  label={`Remove the ${one} ${r.name}`}
                >
                  Remove
                </ActButton>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
