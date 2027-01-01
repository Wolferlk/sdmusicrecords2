'use client';

import { useState } from 'react';
import type { Platform } from '@/data/platforms';

export default function Platforms({ platforms }: { platforms: Platform[] }) {
  const [id, setId] = useState(platforms[0].id);
  const p = platforms.find((x) => x.id === id)!;
  return (
    <>
      <div className="chips" role="group" aria-label="Choose a platform">
        {platforms.map((x) => (
          <button key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="platform">
        <div className="platform-earn" aria-live="polite">
          <p>{p.category}</p>
          <strong>{p.earning}</strong>
          <p>{p.earningNote}</p>
        </div>
        <div>
          <p className="lead">{p.intro}</p>
          <h2>Ways to earn</h2>
          <dl className="ways">
            {p.ways.map(({ title, detail }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <h2>Requirements</h2>
          <ul className="ticks">
            {p.requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
