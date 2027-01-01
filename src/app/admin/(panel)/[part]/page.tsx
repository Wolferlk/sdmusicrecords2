import Link from 'next/link';
import { notFound } from 'next/navigation';
import ItemList, { type Row } from '@/components/admin/ItemList';
import { clock } from '@/data/tracks';
import { makeReleases } from '@/data/releases';
import { isPart, parts, type ListPart } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { readStored, type Stored } from '@/lib/content';

/** How each part looks in its list */
function rowsOf(part: ListPart, c: Stored): Row[] {
  const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  switch (part) {
    case 'tracks': {
      const pages = new Map(makeReleases(c.releases, c.tracks).map((r) => [r.song?.id, r.id]));
      // The newest first, as on the website
      return [...c.tracks]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((t) => ({
          id: t.id,
          name: t.title,
          about: [t.artist, t.date, t.liveCover && 'Live cover series'].filter(Boolean).join(', '),
          picture: t.cover ?? thumb(t.id),
          page: `/releases/${pages.get(t.id)}`,
        }));
    }
    case 'sets':
      return c.sets.map((t) => ({ id: t.id, name: t.title, about: `${t.artist}, ${clock(t.seconds)}`, picture: thumb(t.id) }));
    case 'artists':
      return c.artists.map((a) => ({ id: a.id, name: a.name, about: a.genres.join(', '), picture: a.image, page: `/artists/${a.id}` }));
    case 'releases':
      return c.releases.map((r) => ({ id: r.id, name: r.title, about: `${r.type} by ${r.artist}`, picture: r.cover, page: `/releases/${r.id}` }));
    case 'studios':
      return c.studios.map((s) => ({ id: s.id, name: s.name, about: s.services.join(', '), picture: s.photos[0], page: `/allstudios/${s.id}` }));
    case 'plans':
      return c.plans.map((p) => ({ id: p.id, name: p.name, about: `LKR ${p.price.toLocaleString('en-US')}${p.per ? ` per ${p.per}` : ''}` }));
    case 'platforms':
      return c.platforms.map((p) => ({ id: p.id, name: p.name, about: p.earning }));
  }
}

type Props = { params: Promise<{ part: string }>; searchParams: Promise<{ saved?: string }> };

export default async function PartPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { part } = await params;
  if (!isPart(part)) notFound();
  const p = parts[part];
  return (
    <>
      <div className="a-head">
        <h1>{p.title}</h1>
        <Link href={`/admin/${part}/new`} className="btn btn-red">
          Add {/^[aeiou]/.test(p.one) ? 'an' : 'a'} {p.one}
        </Link>
      </div>
      <p>{p.about}</p>
      {(await searchParams).saved && (
        <p role="status" className="a-done">
          Saved. It’s on the website now.
        </p>
      )}
      <ItemList part={part} one={p.one} sorted={p.sorted} rows={rowsOf(part, await readStored())} />
    </>
  );
}
