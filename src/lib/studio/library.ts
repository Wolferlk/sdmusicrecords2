import type { Project } from './project';

/** Every recording in use, decoded and ready to play. The original files are kept in the browser's own storage. */
export type Recording = { id: string; name: string; blob: Blob; buffer: AudioBuffer; peaks: Float32Array; loudness: number };

export const RATE = 44100;
/** Points of waveform for each second */
export const PEAKS = 200;
const MAX_BYTES = 150 * 1024 * 1024;
const MAX_FILE = 15 * 60;
const MAX_TOTAL = 40 * 60;

const library = new Map<string, Recording>();
const reversed = new Map<string, AudioBuffer>();
export const recording = (id: string) => library.get(id);

const decode = async (blob: Blob) => new OfflineAudioContext(2, 1, RATE).decodeAudioData(await blob.arrayBuffer());

/** Read the length first, because a long file can fill the computer's memory when decoded. */
const lengthOfFile = (blob: Blob) =>
  new Promise<number>((resolve) => {
    const a = new Audio();
    const url = URL.createObjectURL(blob);
    const done = (n: number) => {
      clearTimeout(t);
      URL.revokeObjectURL(url);
      resolve(n);
    };
    const t = setTimeout(() => done(0), 4000);
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => done(0);
    a.src = url;
  });

function measure(buffer: AudioBuffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const step = buffer.sampleRate / PEAKS;
  const peaks = new Float32Array(Math.ceil(buffer.length / step));
  let sum = 0;
  let loud = 0;
  for (let i = 0; i < peaks.length; i++) {
    let top = 0;
    let power = 0;
    const from = Math.floor(i * step);
    const to = Math.min(buffer.length, Math.floor((i + 1) * step));
    for (const ch of channels)
      for (let s = from; s < to; s++) {
        const v = Math.abs(ch[s]);
        if (v > top) top = v;
        power += v * v;
      }
    peaks[i] = top;
    power /= Math.max(1, (to - from) * channels.length);
    // Silence and very quiet parts don't count towards how loud a song is
    if (power > 1e-5) {
      sum += power;
      loud++;
    }
  }
  return { peaks, loudness: loud ? Math.sqrt(sum / loud) : 0 };
}

const minutes = (s: number) => Math.round(s / 60);

/** Decode a file and keep it. Throws an Error with a message meant for the visitor. */
export async function addRecording(blob: Blob, name: string, id: string = crypto.randomUUID().slice(0, 8), save = true) {
  if (blob.size > MAX_BYTES) throw new Error(`${name} is too big. The limit is ${MAX_BYTES / 1024 / 1024} MB.`);
  const tooLong = new Error(`${name} is too long. Each file can be up to ${minutes(MAX_FILE)} minutes.`);
  if ((await lengthOfFile(blob)) > MAX_FILE) throw tooLong;
  let buffer: AudioBuffer;
  try {
    buffer = await decode(blob);
  } catch {
    throw new Error(`${name} isn’t audio this browser can read. Try an MP3, WAV, M4A or MP4 file.`);
  }
  if (buffer.duration > MAX_FILE) throw tooLong;
  const total = [...library.values()].reduce((s, r) => s + r.buffer.duration, 0);
  if (total + buffer.duration > MAX_TOTAL)
    throw new Error(`There’s no room for ${name}. A project can hold ${minutes(MAX_TOTAL)} minutes of recordings.`);
  const r: Recording = { id, name, blob, buffer, ...measure(buffer) };
  library.set(id, r);
  if (save) await put('audio', id, { blob, name }).catch(() => {});
  return r;
}

/** The recording as it should play: as it is, or backwards. */
export function bufferFor(id: string, reverse?: boolean) {
  const buffer = library.get(id)?.buffer;
  if (!buffer || !reverse) return buffer;
  let back = reversed.get(id);
  if (!back) {
    back = new AudioBuffer({ length: buffer.length, numberOfChannels: buffer.numberOfChannels, sampleRate: buffer.sampleRate });
    for (let i = 0; i < buffer.numberOfChannels; i++) back.copyToChannel(buffer.getChannelData(i).slice().reverse(), i);
    reversed.set(id, back);
  }
  return back;
}

// ─── Saving in the browser ───

let db: Promise<IDBDatabase> | null = null;
const open = () =>
  (db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('sd-studio', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('audio');
      r.result.createObjectStore('project');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));

async function run<T>(store: string, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) {
  const tx = (await open()).transaction(store, mode);
  const req = f(tx.objectStore(store));
  return new Promise<T>((resolve, reject) => {
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error ?? req.error);
  });
}
const put = (store: string, key: string, value: unknown) => run(store, 'readwrite', (s) => s.put(value, key));

export const saveProject = (p: Project) => put('project', 'current', p);
const readProject = () => run<Project | undefined>('project', 'readonly', (s) => s.get('current'));

/** Open the last project with its recordings, and forget recordings it no longer uses. */
export async function loadProject(): Promise<Project | null> {
  const project = await readProject();
  if (!project) return null;
  const used = new Set(project.tracks.flatMap((t) => t.clips.map((c) => c.audio)));
  for (const key of await run('audio', 'readonly', (s) => s.getAllKeys())) {
    if (!used.has(String(key))) await run('audio', 'readwrite', (s) => s.delete(key));
  }
  for (const id of library.keys())
    if (!used.has(id)) {
      library.delete(id);
      reversed.delete(id);
    }
  const missing = new Set<string>();
  for (const id of used) {
    if (library.has(id)) continue;
    const saved = await run<{ blob: Blob; name: string } | undefined>('audio', 'readonly', (s) => s.get(id));
    try {
      if (!saved) throw new Error('gone');
      await addRecording(saved.blob, saved.name, id, false);
    } catch {
      missing.add(id);
    }
  }
  return { ...project, tracks: project.tracks.map((t) => ({ ...t, clips: t.clips.filter((c) => !missing.has(c.audio)) })) };
}

/** Add tracks to whatever is already open in the editor, so nothing there is lost. */
export async function sendToEditor(p: Project) {
  for (const id of new Set(p.tracks.flatMap((t) => t.clips.map((c) => c.audio)))) {
    const r = library.get(id);
    if (r) await put('audio', id, { blob: r.blob, name: r.name });
  }
  const old = await readProject().catch(() => undefined);
  await saveProject(old?.tracks.length ? { ...old, tracks: [...old.tracks, ...p.tracks] } : p);
}
