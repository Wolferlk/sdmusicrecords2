'use client';

import type { Track } from '@/data/tracks';
import { goLive, pause, play, toggle, usePlayer } from '@/lib/player';
import Icon from './Icon';

type Props = {
  /** With a track it plays that song. Without one it joins the live radio. */
  track?: Track;
  /** What plays after it */
  list?: Track[];
  /** Only the round button that sits on a cover */
  dot?: boolean;
  className?: string;
};

export default function ListenButton({ track, list, dot, className = 'btn btn-light' }: Props) {
  const on = usePlayer(
    (s) => (s.status === 'playing' || s.status === 'loading') && (track ? s.track?.id === track.id : s.mode === 'live'),
  );
  const held = usePlayer((s) => Boolean(track) && s.track?.id === track?.id && s.status === 'paused');
  const press = () => {
    if (on) pause();
    else if (held) toggle();
    else if (track) play(track, list);
    else goLive();
  };
  if (dot) {
    return (
      <button className={on ? 'dot on' : 'dot'} onClick={press} aria-label={`${on ? 'Pause' : 'Play'} ${track?.title}`}>
        <Icon name={on ? 'pause' : 'play'} />
      </button>
    );
  }
  return (
    <button className={className} onClick={press}>
      <Icon name={on ? 'pause' : 'play'} />
      {on ? 'Pause' : track ? 'Play now' : 'Listen live'}
    </button>
  );
}
