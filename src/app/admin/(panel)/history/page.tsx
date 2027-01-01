import ActButton from '@/components/admin/ActButton';
import { history, partTitle } from '@/lib/admin/edit';
import { requireAdmin } from '@/lib/admin/session';
import { when } from '@/lib/admin/when';
import { restore } from '../../actions';

export default async function HistoryPage() {
  await requireAdmin();
  const past = await (await history()).find({}, { projection: { data: 0 }, sort: { at: -1 }, limit: 50 }).toArray();
  return (
    <>
      <h1>History</h1>
      <p>The last 50 edits. Undo puts that whole part back to how it was just before the edit, including anything changed after it.</p>
      {!past.length && <p>No edits yet.</p>}
      <ul className="a-list a-plain">
        {past.map((h) => (
          <li key={String(h._id)}>
            <div className="a-text">
              <b>{h.note}</b>
              <span>
                {partTitle(h.part)}, {when(h.at)}, {h.by}
              </span>
            </div>
            <div>
              <ActButton
                act={restore.bind(null, String(h._id))}
                ask={`Put ${partTitle(h.part)} back to how it was before this edit? Later edits to ${partTitle(h.part)} are undone too.`}
                label={`Undo: ${h.note}`}
              >
                Undo
              </ActButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
