'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import type { Artist } from '@/data/artists';

export default function ArtistGrid({ artists }: { artists: Artist[] }) {
  const genres = [...new Set(artists.flatMap((a) => a.genres))];
  // The last tile fills whatever is left of the final row (3 columns wide, 2 on phones).
  const fill = { '--wide': 3 - (artists.length % 3), '--narrow': 2 - (artists.length % 2) } as CSSProperties;
  const [genre, setGenre] = useState('All');
  const shown = genre === 'All' ? artists : artists.filter((a) => a.genres.includes(genre));
  return (
    <>
      <div className="chips" role="group" aria-label="Filter by genre">
        {['All', ...genres].map((g) => (
          <button key={g} aria-pressed={g === genre} onClick={() => setGenre(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="artist-grid">
        {shown.map((a) => (
          <Link key={a.id} href={`/artists/${a.id}`} className="artist-card">
            <Image src={a.image} alt="" width={800} height={1000} sizes="(max-width: 700px) 50vw, 33vw" />
            <div>
              <h2>{a.name}</h2>
              <p>{a.genres.join(', ')}</p>
            </div>
          </Link>
        ))}
        {genre === 'All' && (
          <Link href="/join-label" className="artist-card you" style={fill}>
            <div>
              <h2>You next?</h2>
              <p>Join the label</p>
            </div>
          </Link>
        )}
      </div>
    </>
  );
}
