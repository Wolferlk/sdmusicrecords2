'use client';

import { useMemo } from 'react';
import { clock, onAir } from '@/data/tracks';
import { goLive, pause, usePlayer, useSecond } from '@/lib/player';
import Icon from './Icon';

const BARS = 140;

/** A waveform drawn from the song's id: each song gets its own shape, and it is always the same one. */
function wave(id: string) {
  let n = 7;
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  const next = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const [a, b] = [next() * 6, next() * 6];
  let d = '';
  for (let i = 0; i < BARS; i++) {
    const swell = 0.55 + 0.25 * Math.sin(i / 9 + a) + 0.2 * Math.sin(i / 23 + b);
    const edge = Math.min(1, (i + 2) / 8, (BARS - i + 1) / 8);
    const h = Math.max(4, 96 * swell * edge * (0.45 + 0.55 * next()));
    d += `M${i * 10 + 2} ${(50 - h / 2).toFixed(1)}h6v${h.toFixed(1)}h-6z`;
  }
  return d;
}

function Wave({ id, done }: { id: string; done: number }) {
  const d = useMemo(() => wave(id), [id]);
  return (
    <svg className="foot-wave" viewBox={`0 0 ${BARS * 10} 100`} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
      <path className="foot-done" d={d} style={{ clipPath: `inset(0 ${(100 - done).toFixed(2)}% 0 0)` }} />
    </svg>
  );
}

/** The song on the radio right now. The waveform fills as it plays, in time with the live radio. */
export default function FooterRadio() {
  const now = useSecond();
  const on = usePlayer((s) => s.mode === 'live' && (s.status === 'playing' || s.status === 'loading'));
  const air = now ? onAir(now * 1000) : null;
  const done = air ? (air.at / air.track.seconds) * 100 : 0;

  return (
    <section className={`foot-radio ${on ? 'on' : ''}`} aria-label="Live radio">
      <button className="foot-play" onClick={on ? pause : goLive} aria-label={on ? 'Pause the live radio' : 'Play the live radio'}>
        <Icon name={on ? 'pause' : 'play'} />
      </button>
      <div className="foot-song">
        <p>{on ? 'You are listening to' : 'On air now'}</p>
        <b>{air?.track.title ?? 'SD radio'}</b>
        <span>{air?.track.artist ?? 'Loading the schedule'}</span>
      </div>
      <p className="foot-next">
        {air && (
          <>
            {clock(air.at)} / {clock(air.track.seconds)}
            <span>Next: {air.next.title}</span>
          </>
        )}
      </p>
      <Wave key={air?.track.id} id={air?.track.id ?? ''} done={done} />
    </section>
  );
}
