'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { getPlayer, pause, usePlayer } from '@/lib/player';

type Controller = {
  addListener(event: 'playback_update', f: (e: { data: { isPaused: boolean } }) => void): void;
  pause(): void;
  destroy(): void;
};
type SpotifyApi = {
  createController(el: HTMLElement, options: object, done: (c: Controller) => void): void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
  }
}

let api: Promise<SpotifyApi> | null = null;
const loadApi = () =>
  (api ??= new Promise<SpotifyApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.onerror = () => {
      api = null;
      reject(new Error('Spotify did not load'));
    };
    document.head.append(s);
  }));

type Props = {
  /** An artist, or a playlist such as an album */
  kind?: 'artist' | 'playlist';
  artist: { name: string; image: string; spotifyId?: string };
};

/** A Spotify player for an artist or an album. The record spins while it plays, and only one player sounds at a time. */
export default function SpotifyRecord({ artist, kind = 'artist' }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const [spinning, setSpinning] = useState(false);
  const youtube = usePlayer((s) => s.status === 'playing');
  const id = artist.spotifyId;

  useEffect(() => {
    const el = box.current;
    if (!el || !id) return;
    let gone = false;
    const plain = () => {
      const f = document.createElement('iframe');
      f.src = `https://open.spotify.com/embed/${kind}/${id}?theme=0`;
      f.title = `${artist.name} on Spotify`;
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      el.replaceChildren(f);
    };
    // Load Spotify only when the record is about to come into view.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        loadApi().then(
          (spotify) => {
            if (gone) return;
            const slot = document.createElement('div');
            el.replaceChildren(slot);
            spotify.createController(
              slot,
              { uri: `spotify:${kind}:${id}`, width: '100%', height: 352, theme: 'dark' },
              (c) => {
                if (gone) return c.destroy();
                controller.current = c;
                c.addListener('playback_update', ({ data }) => {
                  setSpinning(!data.isPaused);
                  if (!data.isPaused && getPlayer().status === 'playing') pause();
                });
              },
            );
          },
          () => !gone && plain(),
        );
      },
      { rootMargin: '400px' },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      controller.current?.destroy();
      controller.current = null;
    };
  }, [id, kind, artist.name]);

  useEffect(() => {
    if (youtube) controller.current?.pause();
  }, [youtube]);

  if (!id) return null;
  return (
    <div className={`spot ${spinning ? 'spinning' : ''}`}>
      <div className="spot-art">
        <div className="spot-disc">
          <Image src={artist.image} alt="" width={600} height={600} sizes="300px" />
        </div>
        <h3>{artist.name}</h3>
      </div>
      <div className="spot-player" ref={box} />
      <a className="btn btn-light" href={`https://open.spotify.com/${kind}/${id}`} target="_blank" rel="noreferrer">
        {kind === 'artist' ? 'Follow on Spotify' : 'Open in Spotify'}
      </a>
    </div>
  );
}
