'use client';

import { useState } from 'react';
import type { Artist } from '@/data/artists';
import { kindOf, type Release } from '@/data/releases';
import Sleeve from './Sleeve';

const kinds = ['All', 'Original', 'Cover', 'Remix'] as const;
const labels = { All: 'All songs', Original: 'Originals', Cover: 'Covers', Remix: 'Remixes' };

const by = (who: string) => (r: Release) => r.artistIds.includes(who) || r.artist === who;

type Props = { releases: Release[]; artists?: Artist[]; artistId?: string; limit?: number };

/** Every release with filters, or one artist's releases when artistId is given. */
export default function ReleaseGrid({ releases, artists = [], artistId, limit }: Props) {
  const [kind, setKind] = useState<(typeof kinds)[number]>('All');
  const [who, setWho] = useState(artistId ?? '');
  const [all, setAll] = useState(!limit);

  const roster = artists.filter((a) => releases.some(by(a.id)));
  const guests = [...new Set(releases.filter((r) => !r.artistIds.length).map((r) => r.artist))].sort();
  const found = releases.filter((r) => (!who || by(who)(r)) && (kind === 'All' || kindOf(r) === kind));
  const shown = all ? found : found.slice(0, limit);
  const songs = found.flatMap((r) => r.song ?? []);

  return (
    <>
      {!artistId && (
        <div className="filters">
          <div className="chips" role="group" aria-label="Kind of song">
            {kinds.map((k) => (
              <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>
                {labels[k]}
              </button>
            ))}
          </div>
          <select aria-label="Artist" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">All artists</option>
            <optgroup label="Our artists">
              {roster.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Also on the label">
              {guests.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </optgroup>
          </select>
          <p aria-live="polite">
            {found.length} {found.length === 1 ? 'release' : 'releases'}
          </p>
        </div>
      )}
      {found.length === 0 && (
        <p className="lead">
          Nothing here yet.{' '}
          <button className="link" onClick={() => [setKind('All'), setWho('')]}>
            Show all songs
          </button>
        </p>
      )}
      <div className="sleeves">
        {shown.map((r) => (
          <Sleeve key={r.id} release={r} list={songs} />
        ))}
      </div>
      {shown.length < found.length && (
        <button className="btn btn-red more" onClick={() => setAll(true)}>
          Show all {found.length}
        </button>
      )}
    </>
  );
}
