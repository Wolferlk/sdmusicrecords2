'use client';

import { useState } from 'react';
import { releases } from '@/data/releases';
import Sleeve from './Sleeve';

const names = [...new Set(releases.map((r) => r.artist))];

export default function ReleaseGrid() {
  const [artist, setArtist] = useState('All');
  return (
    <>
      <div className="chips" role="group" aria-label="Filter by artist">
        {['All', ...names].map((n) => (
          <button key={n} aria-pressed={n === artist} onClick={() => setArtist(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="sleeves">
        {releases
          .filter((r) => artist === 'All' || r.artist === artist)
          .map((r) => (
            <Sleeve key={r.id} release={r} />
          ))}
      </div>
    </>
  );
}
