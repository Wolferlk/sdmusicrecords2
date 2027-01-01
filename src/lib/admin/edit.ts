import { revalidatePath } from 'next/cache';
import type { ObjectId } from 'mongodb';
import { address, makeReleases } from '@/data/releases';
import { contentParts, defaults, readStored, type Part, type Stored } from '@/lib/content';
import { getDb } from '@/lib/db';
import { isPart, parts } from './schema';

/** How a part looked before an edit, so any edit can be undone. */
export type Past = { _id?: ObjectId; part: Part; data: unknown; note: string; by: string; at: Date };
export const history = async () => (await getDb()).collection<Past>('content_history');

/** Checks the whole website after an edit. Returns what is wrong, in words for the person editing. */
function problem(c: Stored): string | undefined {
  for (const [part, info] of Object.entries(parts)) {
    const list = c[part as keyof typeof parts];
    if (info.keepOne && !list.length) return `The website needs at least one ${info.one}.`;
    const ids = list.map((x) => x.id.toLowerCase());
    const twice = ids.findIndex((id, i) => ids.indexOf(id) !== i);
    if (twice >= 0) {
      const { id } = list[twice];
      return part === 'tracks' || part === 'sets' ? `That YouTube video is already in ${info.title}.` : `There are two with the same address: ${id}.`;
    }
  }
  const pages = new Map<string, string>();
  for (const r of makeReleases(c.releases, c.tracks)) {
    const key = r.id.toLowerCase();
    if (pages.has(key)) return `“${r.title}” and “${pages.get(key)}” would get the same page address. Please change one of the titles.`;
    pages.set(key, r.title);
  }
  const linked = c.tracks.flatMap((t) => t.releaseId ?? []);
  const shared = linked.find((id, i) => linked.indexOf(id) !== i);
  if (shared) return `Another song already uses the page ${shared}. Only one song can be on it.`;
}

/**
 * Changes one part of the content. `change` gets the newest version and returns the new one, or a message when it
 * can't be done. If someone else saved in between, nothing is overwritten.
 */
export async function changePart<P extends Part>(
  part: P,
  by: string,
  note: string,
  change: (now: Stored[P], all: Stored) => Stored[P] | string,
): Promise<{ error?: string }> {
  const all = await contentParts();
  const doc = await all.findOne({ _id: part });
  const stored = await readStored();
  const now = (doc ? (part === 'site' ? { ...defaults.site, ...(doc.data as object) } : doc.data) : defaults[part]) as Stored[P];
  const data = change(now, stored);
  if (typeof data === 'string') return { error: data };
  const wrong = problem({ ...stored, [part]: data });
  if (wrong) return { error: wrong };

  const busy = { error: 'Someone else saved a change at the same moment. Please save again.' };
  const stamp = { data, updatedAt: new Date(), by };
  if (doc) {
    const done = await all.updateOne({ _id: part, rev: doc.rev }, { $set: stamp, $inc: { rev: 1 } });
    if (!done.matchedCount) return busy;
  } else {
    try {
      await all.insertOne({ _id: part, rev: 1, ...stamp });
    } catch (e) {
      if ((e as { code?: number }).code === 11000) return busy;
      throw e;
    }
  }
  await (await history()).insertOne({ part, data: now, note, by, at: new Date() });
  revalidatePath('/', 'layout');
  return {};
}

/** An address for a new item, made from its name: "Oshen Walimuni" becomes Oshen_Walimuni. */
export function newId(name: string, taken: string[]) {
  const used = new Set(taken.map((t) => t.toLowerCase()));
  const base = address({ title: name, id: 'page' }).slice(0, 60);
  let id = base;
  for (let n = 2; used.has(id.toLowerCase()) || id === 'new'; n++) id = `${base}_${n}`;
  return id;
}

export const partTitle = (p: Part) => (isPart(p) ? parts[p].title : 'Site details');
