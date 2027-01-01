/** A song being made: tracks that hold clips. Plain data, so undo and saving are simple. */
export type Clip = {
  id: string;
  /** Which recording it plays: an id from the library */
  audio: string;
  name: string;
  /** Seconds on the timeline */
  start: number;
  /** Seconds into the recording */
  offset: number;
  duration: number;
  fadeIn: number;
  fadeOut: number;
  /** 1 is unchanged */
  gain: number;
  reverse?: boolean;
};

export type Track = {
  id: string;
  name: string;
  color: string;
  volume: number;
  /** -1 left, 1 right */
  pan: number;
  mute: boolean;
  solo: boolean;
  /** Decibels */
  low: number;
  mid: number;
  high: number;
  /** 0 to 1 */
  reverb: number;
  /** Takes out whatever is in the middle of a stereo mix, which is usually the singer */
  karaoke: boolean;
  clips: Clip[];
};

export type Project = { name: string; bpm: number; tracks: Track[] };

export const COLORS = ['#e5484d', '#e9a23b', '#4cb782', '#4aa8d8', '#9a7bea', '#e06fae', '#b8bf4a', '#d97a4a'];
export const MIN_CLIP = 0.05;

export const uid = () => crypto.randomUUID().slice(0, 8);
export const emptyProject = (): Project => ({ name: 'My song', bpm: 120, tracks: [] });
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const newTrack = (name: string, index: number, clips: Clip[] = []): Track => ({
  id: uid(),
  name,
  color: COLORS[index % COLORS.length],
  volume: 1,
  pan: 0,
  mute: false,
  solo: false,
  low: 0,
  mid: 0,
  high: 0,
  reverb: 0,
  karaoke: false,
  clips,
});

export const newClip = (audio: string, name: string, duration: number, start = 0): Clip => ({
  id: uid(),
  audio,
  name,
  start,
  offset: 0,
  duration,
  fadeIn: 0,
  fadeOut: 0,
  gain: 1,
});

export const lengthOf = (p: Project) =>
  p.tracks.reduce((end, t) => t.clips.reduce((e, c) => Math.max(e, c.start + c.duration), end), 0);

export const findClip = (p: Project, id: string | null) => {
  for (const track of p.tracks) {
    const clip = track.clips.find((c) => c.id === id);
    if (clip) return { track, clip };
  }
  return null;
};

const fit = (c: Clip): Clip => {
  const fadeIn = clamp(c.fadeIn, 0, c.duration);
  return { ...c, fadeIn, fadeOut: clamp(c.fadeOut, 0, c.duration - fadeIn) };
};

export const editTrack = (p: Project, id: string, patch: Partial<Track>): Project => ({
  ...p,
  tracks: p.tracks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
});

export const editClip = (p: Project, id: string, patch: Partial<Clip>): Project => ({
  ...p,
  tracks: p.tracks.map((t) =>
    t.clips.some((c) => c.id === id) ? { ...t, clips: t.clips.map((c) => (c.id === id ? fit({ ...c, ...patch }) : c)) } : t,
  ),
});

export const removeClip = (p: Project, id: string): Project => ({
  ...p,
  tracks: p.tracks.map((t) => ({ ...t, clips: t.clips.filter((c) => c.id !== id) })),
});

export function moveClip(p: Project, id: string, start: number, trackId: string): Project {
  const found = findClip(p, id);
  if (!found || !p.tracks.some((t) => t.id === trackId)) return p;
  const clip = { ...found.clip, start: Math.max(0, start) };
  if (found.track.id === trackId) return editClip(p, id, { start: clip.start });
  return { ...p, tracks: removeClip(p, id).tracks.map((t) => (t.id === trackId ? { ...t, clips: [...t.clips, clip] } : t)) };
}

/** Cuts a clip in two at a moment on the timeline. */
export function splitClip(p: Project, id: string, at: number): Project {
  const found = findClip(p, id);
  if (!found) return p;
  const c = found.clip;
  const cut = at - c.start;
  if (cut < MIN_CLIP || c.duration - cut < MIN_CLIP) return p;
  const left = fit({ ...c, duration: cut, fadeOut: 0 });
  const right = fit({ ...c, id: uid(), start: at, offset: c.offset + cut, duration: c.duration - cut, fadeIn: 0 });
  return {
    ...p,
    tracks: p.tracks.map((t) => (t.id === found.track.id ? { ...t, clips: t.clips.flatMap((x) => (x.id === id ? [left, right] : [x])) } : t)),
  };
}
