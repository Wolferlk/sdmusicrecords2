'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { isPlaying, play, position, stop, subscribe, tune } from '@/lib/studio/engine';
import type { Project } from '@/lib/studio/project';
import { pause as pauseRadio, usePlayer } from '@/lib/player';

export const usePlaying = () => useSyncExternalStore(subscribe, isPlaying, () => false);

/** Keeps what you hear in step with the project, and lets only one thing on the site play at a time. */
export function useSound(project: Project, hold = false) {
  const playing = usePlaying();
  const radio = usePlayer((s) => s.status === 'playing');
  const now = useRef(project);
  // Changes to these need the clips laid out again. Everything else can be turned while it plays.
  const shape = JSON.stringify(project.tracks.map((t) => [t.id, t.karaoke, t.clips]));

  useEffect(() => {
    now.current = project;
    tune(project);
  }, [project]);
  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => isPlaying() && void play(now.current, position()), 120);
    return () => clearTimeout(t);
  }, [shape, hold]);
  useEffect(() => {
    if (playing) pauseRadio();
  }, [playing]);
  useEffect(() => {
    if (radio && !hold) stop();
  }, [radio, hold]);
  useEffect(() => () => stop(0), []);
  return playing;
}

/** Runs on every frame, for things that move with the music. */
export function useFrame(f: () => void) {
  const latest = useRef(f);
  useEffect(() => {
    latest.current = f;
  });
  useEffect(() => {
    let id = 0;
    const loop = () => {
      latest.current();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

type History = { past: Project[]; now: Project; future: Project[]; tag: string };

/** The project with undo. Changes that share a tag, such as one drag, undo in a single step. */
export function useHistory(first: Project) {
  const [h, setH] = useState<History>({ past: [], now: first, future: [], tag: '' });
  const gesture = useRef(0);
  useEffect(() => {
    const done = () => {
      gesture.current++;
    };
    window.addEventListener('pointerup', done);
    window.addEventListener('keyup', done);
    return () => {
      window.removeEventListener('pointerup', done);
      window.removeEventListener('keyup', done);
    };
  }, []);

  const edit = useCallback((change: (p: Project) => Project, name = '') => {
    const tag = name && `${name}:${gesture.current}`;
    setH((old) => {
      const now = change(old.now);
      if (now === old.now) return old;
      return { past: tag && tag === old.tag ? old.past : [...old.past.slice(-80), old.now], now, future: [], tag };
    });
  }, []);
  const undo = useCallback(
    () => setH((o) => (o.past.length ? { past: o.past.slice(0, -1), now: o.past[o.past.length - 1], future: [o.now, ...o.future], tag: '' } : o)),
    [],
  );
  const redo = useCallback(
    () => setH((o) => (o.future.length ? { past: [...o.past, o.now], now: o.future[0], future: o.future.slice(1), tag: '' } : o)),
    [],
  );
  const reset = useCallback((p: Project) => setH({ past: [], now: p, future: [], tag: '' }), []);
  return { project: h.now, edit, undo, redo, reset, canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}
