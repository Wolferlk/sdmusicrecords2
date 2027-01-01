'use client';

import { useEffect, useRef } from 'react';
import { clock, type Track } from '@/data/tracks';
import * as player from '@/lib/player';
import Icon from './Icon';

/** The player that stays on screen. The video itself has to stay visible: YouTube requires it. */
export default function Dock({ songs }: { songs: Track[] }) {
  const video = useRef<HTMLDivElement>(null);
  useEffect(() => player.setMount(video.current), []);
  useEffect(() => player.setRadio(songs), [songs]);

  const s = player.usePlayer((x) => x);
  const live = s.mode === 'live';
  const going = s.status === 'playing' || s.status === 'loading';
  const air = player.useAir();
  const behind = live && s.status === 'playing' && air && (air.track.id !== s.track?.id || Math.abs(air.at - s.time) > 8);

  return (
    <section className={`dock ${s.status === 'off' ? 'dock-off' : ''}`} aria-label="Music player">
      <div className="dock-video" ref={video} />
      <div className="dock-body">
        <div className="dock-top">
          <div className="dock-title">
            <b>{s.track?.title}</b>
            <span>{s.track?.artist}</span>
          </div>
          <button onClick={player.close} aria-label="Close the player">
            <Icon name="close" />
          </button>
        </div>

        {s.status === 'tap' && <p role="status">Press play on the video to start.</p>}
        {s.status === 'error' && (
          <p role="status">
            This one can’t play here.{' '}
            <a href={`https://www.youtube.com/watch?v=${s.track?.id}`} target="_blank" rel="noreferrer">
              Open it on YouTube
            </a>
          </p>
        )}

        {live ? (
          <div className="dock-live">
            <progress value={Math.min(s.time, s.duration)} max={s.duration || 1} aria-label="Song progress" />
            <button onClick={player.goLive} className={behind ? 'behind' : ''}>
              {behind ? 'Catch up' : 'Live'}
            </button>
          </div>
        ) : (
          <div className="dock-seek">
            <span>{clock(s.time)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(s.duration))}
              value={Math.floor(s.time)}
              onChange={(e) => player.seek(Number(e.target.value))}
              aria-label="Position"
              aria-valuetext={`${clock(s.time)} of ${clock(s.duration)}`}
            />
            <span>{clock(s.duration)}</span>
          </div>
        )}

        <div className="dock-buttons">
          {!live && (
            <button onClick={player.previous} aria-label="Previous song">
              <Icon name="previous" />
            </button>
          )}
          <button className="dock-play" onClick={player.toggle} aria-label={going ? 'Pause' : 'Play'}>
            <Icon name={going ? 'pause' : 'play'} />
          </button>
          {!live && (
            <button onClick={player.next} aria-label="Next song">
              <Icon name="next" />
            </button>
          )}
          <div className="dock-volume">
            <button onClick={player.toggleMute} aria-label={s.muted ? 'Turn sound on' : 'Mute'}>
              <Icon name={s.muted ? 'muted' : 'sound'} />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={s.muted ? 0 : s.volume}
              onChange={(e) => player.setVolume(Number(e.target.value))}
              aria-label="Volume"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
