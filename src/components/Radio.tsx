'use client';

import Image from 'next/image';
import { clock, onAir } from '@/data/tracks';
import { goLive, pause, usePlayer, useSecond } from '@/lib/player';
import Icon from './Icon';

/** What is on the radio right now, with a button to join in. */
export default function Radio() {
  const now = useSecond();
  const mode = usePlayer((s) => s.mode);
  const status = usePlayer((s) => s.status);
  const on = mode === 'live' && (status === 'playing' || status === 'loading');
  const air = now ? onAir(now * 1000) : null;

  return (
    <div className="radio">
      <div className="radio-art">
        {air && (
          <Image
            key={air.track.id}
            src={`https://i.ytimg.com/vi/${air.track.id}/hqdefault.jpg`}
            alt=""
            width={480}
            height={360}
            sizes="(max-width: 800px) 100vw, 560px"
          />
        )}
      </div>
      <div className="radio-copy">
        <p className="on-air">
          <i /> On air now
        </p>
        <h3>{air ? air.track.title : 'SD radio'}</h3>
        <p>{air ? air.track.artist : 'Loading the schedule'}</p>
        <progress value={air?.at ?? 0} max={air?.track.seconds ?? 1} aria-label="Song progress" />
        <p className="radio-times">
          <span>{air && clock(air.at)}</span>
          <span>{air && `Next: ${air.next.title}`}</span>
        </p>
        <button className={`btn ${on ? 'btn-line' : 'btn-light'}`} onClick={on ? pause : goLive}>
          <Icon name={on ? 'pause' : 'play'} />
          {on ? 'Pause' : 'Listen live'}
        </button>
        <p className="radio-note">Everyone listening hears this same moment.</p>
      </div>
    </div>
  );
}
