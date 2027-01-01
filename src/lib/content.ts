import { cache } from 'react';
import { artists } from '@/data/artists';
import { platforms } from '@/data/platforms';
import { plans } from '@/data/pricing';
import { makeReleases, written } from '@/data/releases';
import { site } from '@/data/site';
import { studios } from '@/data/studios';
import { sets, tracks } from '@/data/tracks';
import { getDb } from './db';

// The website's content. Each part starts as the list in src/data. The first time the admin panel changes a part, the
// whole part is saved in the "content" collection, and from then on the site reads it from there.

export const defaults = { artists, tracks, sets, releases: written, studios, plans, platforms, site };
export type Stored = typeof defaults;
export type Part = keyof Stored;
export type PartDoc = { _id: Part; rev: number; data: unknown; updatedAt: Date; by: string };

export const contentParts = async () => (await getDb()).collection<PartDoc>('content');

/** Everything as it is now. It fails when the database does, so an edit can never start from old content. */
export async function readStored(): Promise<Stored> {
  const docs = await (await contentParts()).find({}).toArray();
  const saved = Object.fromEntries(docs.map((d) => [d._id, d.data])) as Partial<Stored>;
  return { ...defaults, ...saved, site: { ...site, ...saved.site } };
}

const memory = globalThis as typeof globalThis & { _content?: Stored; _contentDown?: number };

async function load(): Promise<Stored> {
  if (!process.env.MONGODB_URI) return defaults;
  const last = memory._content;
  // After a failure, don't make every visitor wait for the database again.
  if (last && Date.now() - (memory._contentDown ?? 0) < 30_000) return last;
  try {
    memory._content = await readStored();
    memory._contentDown = undefined;
    return memory._content;
  } catch (e) {
    console.error('Content not loaded:', e instanceof Error ? e.name : 'unknown error');
    memory._contentDown = Date.now();
    if (last) return last;
    // While building, or on a developer's computer, the lists in src/data are good enough. On the live site they could
    // be older than what people see, so fail instead: Next.js then keeps showing the page it already has.
    if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV !== 'production') {
      memory._content = defaults;
      return defaults;
    }
    throw e;
  }
}

/** What the public pages show */
export const getContent = cache(async () => {
  const c = await load();
  return {
    ...c,
    releases: makeReleases(c.releases, c.tracks),
    liveCovers: c.tracks.filter((t) => t.liveCover).sort((a, b) => b.date.localeCompare(a.date)),
  };
});

export const findById = <T extends { id: string }>(list: T[], id: string) =>
  list.find((x) => x.id.toLowerCase() === id.toLowerCase());
