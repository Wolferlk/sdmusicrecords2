import Link from 'next/link';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import { isPart, parts, type Item } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { readStored } from '@/lib/content';
import { saveItem } from '../../../actions';

export default async function ItemPage({ params }: { params: Promise<{ part: string; id: string }> }) {
  await requireAdmin();
  const { part, id: raw } = await params;
  const id = decodeURIComponent(raw);
  if (!isPart(part)) notFound();
  const p = parts[part];
  const content = await readStored();
  const fresh = id === 'new';
  const item = fresh ? {} : (content[part] as unknown as Item[]).find((x) => x.id === id);
  if (!item) notFound();

  return (
    <>
      <Link href={`/admin/${part}`} className="a-back">
        Back to {p.title}
      </Link>
      <h1>{fresh ? `New ${p.one}` : String(item[p.name])}</h1>
      <ItemForm
        part={part}
        item={item}
        options={{
          artists: content.artists.map(({ id, name }) => ({ id, name })),
          releases: content.releases.map(({ id, title }) => ({ id, name: title })),
        }}
        save={saveItem.bind(null, part, fresh ? null : id)}
        back={`/admin/${part}?saved=1`}
        button={fresh ? `Add to the website` : 'Save changes'}
      />
    </>
  );
}
