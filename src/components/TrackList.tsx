'use client';

import Image from 'next/image';
import { clock, type Track } from '@/data/tracks';
import { play, toggle, usePlayer } from '@/lib/player';
import Icon from './Icon';

function Row({ track, list, large }: { track: Track; list: Track[]; large?: boolean }) {
  const current = usePlayer((s) => s.track?.id === track.id);
  const going = usePlayer((s) => s.track?.id === track.id && (s.status === 'playing' || s.status === 'loading'));
  return (
    <li className={current ? 'current' : ''}>
      <button onClick={() => (current ? toggle() : play(track, list))} aria-label={`${going ? 'Pause' : 'Play'} ${track.title}`}>
        <span className="track-art">
          {large ? (
            <Image src={`https://i.ytimg.com/vi/${track.id}/maxresdefault.jpg`} alt="" width={1280} height={720} sizes="(max-width: 800px) 90vw, 420px" />
          ) : (
            <Image src={`https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`} alt="" width={320} height={180} sizes="140px" />
          )}
          <Icon name={going ? 'pause' : 'play'} />
        </span>
        <span className="track-name">
          <b>{track.title}</b>
          <span>{track.artist}</span>
        </span>
        {going && (
          <span className="bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
        <time>{clock(track.seconds)}</time>
      </button>
    </li>
  );
}

/** `large` shows big video pictures, three in a row. */
export default function TrackList({ tracks, large }: { tracks: Track[]; large?: boolean }) {
  return (
    <ol className={large ? 'tracklist large' : 'tracklist'}>
      {tracks.map((t) => (
        <Row key={t.id} track={t} list={tracks} large={large} />
      ))}
    </ol>
  );
}
