'use client';

import { useSyncExternalStore } from 'react';
import { onAir, type Track } from '@/data/tracks';

// One YouTube player for the whole site. It lives outside React, so changing page never stops the music.

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(v: { videoId: string; startSeconds: number }): void;
  setVolume(v: number): void;
  unMute(): void;
  mute(): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
};
type YTApi = { Player: new (el: HTMLElement, options: object) => YTPlayer };
declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export type PlayerState = {
  track: Track | null;
  mode: 'live' | 'queue';
  /** tap: the browser wants a tap on the video first. error: YouTube can't play it here. */
  status: 'off' | 'loading' | 'playing' | 'paused' | 'tap' | 'error';
  time: number;
  duration: number;
  volume: number;
  muted: boolean;
};

const initial: PlayerState = { track: null, mode: 'queue', status: 'off', time: 0, duration: 0, volume: 80, muted: false };
let state = initial;
let list: Track[] = [];
let radio: Track[] = [];
let yt: YTPlayer | null = null;
let ready = false;
let mount: HTMLElement | null = null;
let api: Promise<YTApi> | null = null;
let wanted: { track: Track; at: number } | null = null;
let stuck: ReturnType<typeof setTimeout> | undefined;
let failures = 0;
const subs = new Set<() => void>();

const set = (patch: Partial<PlayerState>) => {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

/** Read part of the player. Return a plain value so the page only updates when that value changes. */
export function usePlayer<T>(pick: (s: PlayerState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => pick(state),
    () => pick(initial),
  );
}
export const getPlayer = () => state;
/** The songs the live radio plays */
export const setRadio = (songs: Track[]) => {
  radio = songs;
  subs.forEach((f) => f());
};
export const setMount = (el: HTMLElement | null) => {
  mount = el;
};

function loadApi() {
  api ??= new Promise<YTApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => {
      s.remove();
      api = null; // let the next press try again
      reject(new Error('YouTube did not load'));
    };
    document.head.append(s);
  });
  return api;
}

const watch = () => {
  clearTimeout(stuck);
  stuck = setTimeout(() => {
    if (state.status === 'loading' && yt && ready && [-1, 5].includes(yt.getPlayerState())) set({ status: 'tap' });
  }, 6000);
};

async function load(track: Track, at: number) {
  wanted = { track, at };
  set({ track, status: 'loading', time: at, duration: track.seconds });
  if (yt) {
    if (ready) {
      yt.loadVideoById({ videoId: track.id, startSeconds: at });
      watch();
    }
    return; // not ready yet: onReady picks up what is wanted
  }
  let YT: YTApi;
  try {
    YT = await loadApi();
  } catch {
    set({ status: 'error' });
    return;
  }
  if (yt || !mount || !wanted) return;
  const el = document.createElement('div');
  mount.replaceChildren(el);
  yt = new YT.Player(el, {
    width: '100%',
    height: '100%',
    videoId: wanted.track.id,
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: Math.floor(wanted.at), origin: window.location.origin },
    events: {
      onReady: () => {
        ready = true;
        yt!.setVolume(state.volume);
        if (!wanted) yt!.stopVideo();
        else if (wanted.track.id !== track.id) yt!.loadVideoById({ videoId: wanted.track.id, startSeconds: wanted.at });
        else yt!.playVideo();
        watch();
      },
      onStateChange: (e: { data: number }) => {
        if (state.status === 'off') return;
        if (e.data === 1) {
          failures = 0;
          set({ status: 'playing' });
        } else if (e.data === 2) set({ status: 'paused' });
        else if (e.data === 3 && state.status !== 'paused') set({ status: 'loading' });
        else if (e.data === 0) ended();
      },
      onAutoplayBlocked: () => set({ status: 'tap' }),
      onError: () => {
        // Skip a song YouTube won't play here, but stop if several fail in a row.
        if (state.mode === 'queue' && list.length > 1 && ++failures < 3) next();
        else set({ status: 'error' });
      },
    },
  });
}

function ended() {
  if (state.mode === 'queue') {
    const i = list.findIndex((t) => t.id === state.track?.id);
    if (i >= 0 && i < list.length - 1) load(list[i + 1], 0);
    else set({ status: 'paused', time: 0 });
    return;
  }
  const air = onAir(radio);
  if (!air) return close();
  if (air.track.id === state.track?.id) load(air.next, 0);
  else load(air.track, air.at);
}

/** Play a song now. The rest of the list follows it. */
export function play(track: Track, from: Track[] = [track]) {
  list = from;
  failures = 0;
  set({ mode: 'queue' });
  load(track, 0);
}

/** Join the radio at the moment everyone else is hearing. */
export function goLive() {
  const air = onAir(radio);
  if (!air) return;
  set({ mode: 'live' });
  load(air.track, air.at);
}

export function toggle() {
  if (!yt || !ready) return;
  if (state.status === 'playing' || state.status === 'loading') yt.pauseVideo();
  else if (state.mode === 'live') goLive(); // live has moved on while it was paused
  else yt.playVideo();
}
export const pause = () => {
  if (ready && (state.status === 'playing' || state.status === 'loading')) yt?.pauseVideo();
};

export function next() {
  const i = list.findIndex((t) => t.id === state.track?.id);
  if (list.length) load(list[(i + 1) % list.length], 0);
}
export function previous() {
  if (state.time > 4) return seek(0);
  const i = list.findIndex((t) => t.id === state.track?.id);
  if (list.length) load(list[(i - 1 + list.length) % list.length], 0);
}
export function seek(time: number) {
  if (!ready) return;
  yt?.seekTo(time, true);
  set({ time });
}
export function setVolume(volume: number) {
  set({ volume, muted: volume === 0 });
  if (!ready || !yt) return;
  yt.setVolume(volume);
  if (volume) yt.unMute();
}
export function toggleMute() {
  const muted = !state.muted;
  set({ muted });
  if (!ready || !yt) return;
  if (muted) yt.mute();
  else {
    yt.unMute();
    if (!state.volume) setVolume(50);
  }
}
export function close() {
  wanted = null;
  clearTimeout(stuck);
  if (ready) yt?.stopVideo();
  set({ status: 'off', track: null, time: 0 });
}

if (typeof window !== 'undefined') {
  setInterval(() => {
    if (!yt || !ready || state.status === 'off') return;
    if (state.status === 'playing') {
      set({ time: yt.getCurrentTime() || 0, duration: yt.getDuration() || state.duration });
    }
    // Move on with the radio. The small margins stop it jumping back around a song change.
    if (state.mode === 'live' && (state.status === 'playing' || state.status === 'error')) {
      const air = onAir(radio);
      if (air && air.track.id !== state.track?.id && air.at > 3 && air.left > 6) load(air.track, air.at);
    }
  }, 500);
}

const everySecond = (f: () => void) => {
  const t = setInterval(f, 1000);
  return () => clearInterval(t);
};
/** The current second, or 0 while the page is still being prepared on the server. */
export const useSecond = () =>
  useSyncExternalStore(
    everySecond,
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );

const noSongs: Track[] = [];
/** What is on the radio this second, or null until the page has started. */
export function useAir() {
  const now = useSecond();
  const songs = useSyncExternalStore(
    subscribe,
    () => radio,
    () => noSongs,
  );
  return now ? onAir(songs, now * 1000) : null;
}
