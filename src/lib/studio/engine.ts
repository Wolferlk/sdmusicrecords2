import { bufferFor, RATE } from './library';
import { clamp, lengthOf, type Clip, type Project, type Track } from './project';

// Playing and exporting build the same chain, so the file sounds like what you heard.

type Strip = {
  input: GainNode;
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  pan: StereoPannerNode;
  volume: GainNode;
  send: GainNode;
};

const TAIL = 2.5;
const audible = (p: Project, t: Track) => !t.mute && (t.solo || !p.tracks.some((x) => x.solo));

/** The sound of a room: noise that dies away. */
function room(ctx: BaseAudioContext) {
  const length = Math.floor(ctx.sampleRate * 2.2);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const node = ctx.createConvolver();
  node.buffer = impulse;
  return node;
}

function settings(s: Strip, p: Project, t: Track, when?: number) {
  const set = (a: AudioParam, v: number) => (when === undefined ? (a.value = v) : a.setTargetAtTime(v, when, 0.015));
  set(s.low.gain, t.low);
  set(s.mid.gain, t.mid);
  set(s.high.gain, t.high);
  set(s.pan.pan, t.pan);
  set(s.volume.gain, audible(p, t) ? t.volume : 0);
  set(s.send.gain, t.reverb);
}

function strip(ctx: BaseAudioContext, p: Project, t: Track, out: AudioNode, reverb: AudioNode): Strip {
  const filter = (type: BiquadFilterType, frequency: number) => new BiquadFilterNode(ctx, { type, frequency });
  const s: Strip = {
    input: new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' }),
    low: filter('lowshelf', 150),
    mid: new BiquadFilterNode(ctx, { type: 'peaking', frequency: 1200, Q: 0.8 }),
    high: filter('highshelf', 6000),
    pan: ctx.createStereoPanner(),
    volume: ctx.createGain(),
    send: ctx.createGain(),
  };
  settings(s, p, t);
  if (t.karaoke) {
    const split = ctx.createChannelSplitter(2);
    const side = new GainNode(ctx, { channelCount: 1, channelCountMode: 'explicit' });
    const minus = new GainNode(ctx, { gain: -1 });
    s.input.connect(split);
    split.connect(side, 0);
    split.connect(minus, 1).connect(side);
    side.connect(s.low);
  } else s.input.connect(s.low);
  s.low.connect(s.mid).connect(s.high).connect(s.pan).connect(s.volume).connect(out);
  s.volume.connect(s.send).connect(reverb);
  return s;
}

/** How loud a clip is at a moment inside it. The curve keeps a crossfade from dipping in the middle. */
export function levelAt(c: Clip, t: number) {
  const up = c.fadeIn > 0 ? Math.sin((clamp(t / c.fadeIn, 0, 1) * Math.PI) / 2) : 1;
  const down = c.fadeOut > 0 ? Math.sin((clamp((c.duration - t) / c.fadeOut, 0, 1) * Math.PI) / 2) : 1;
  return c.gain * Math.min(up, down);
}

function clipSource(ctx: BaseAudioContext, c: Clip, out: AudioNode, from: number, when: number) {
  const skip = Math.max(0, from - c.start);
  const left = c.duration - skip;
  const buffer = bufferFor(c.audio, c.reverse);
  if (!buffer || left <= 0) return null;
  const at = when + Math.max(0, c.start - from);
  const source = new AudioBufferSourceNode(ctx, { buffer });
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(levelAt(c, skip), at);
  const ramp = (a: number, b: number) => {
    const start = Math.max(a, skip);
    if (b - start < 0.002) return;
    gain.gain.setValueAtTime(levelAt(c, start), at + start - skip);
    for (let i = 1; i <= 24; i++) {
      const t = start + ((b - start) * i) / 24;
      gain.gain.linearRampToValueAtTime(levelAt(c, t), at + t - skip);
    }
  };
  ramp(0, c.fadeIn);
  ramp(c.duration - c.fadeOut, c.duration);
  source.connect(gain).connect(out);
  source.start(at, c.offset + skip, left);
  return source;
}

function build(ctx: BaseAudioContext, p: Project, out: AudioNode, from: number, when: number) {
  const reverb = room(ctx);
  reverb.connect(out);
  const strips = new Map<string, Strip>();
  const sources: AudioScheduledSourceNode[] = [];
  for (const t of p.tracks) {
    const s = strip(ctx, p, t, out, reverb);
    strips.set(t.id, s);
    for (const c of t.clips) {
      const source = clipSource(ctx, c, s.input, from, when);
      if (source) sources.push(source);
    }
  }
  return { strips, sources };
}

// ─── Live playback. There is one, shared by both tools. ───

type Session = {
  out: GainNode;
  meter: AnalyserNode;
  strips: Map<string, Strip>;
  sources: AudioScheduledSourceNode[];
  from: number;
  at: number;
  end: number;
  timer: ReturnType<typeof setInterval>;
};
let ctx: AudioContext | null = null;
let live: Session | null = null;
let rest = 0;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());

export const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const isPlaying = () => live !== null;
export const position = () => (live && ctx ? Math.max(live.from, live.from + ctx.currentTime - live.at) : rest);
export const context = () => (ctx ??= new AudioContext({ sampleRate: RATE }));

function halt() {
  if (!live) return;
  clearInterval(live.timer);
  live.sources.forEach((s) => s.stop());
  live.out.disconnect();
  live = null;
}

export function stop(at = position()) {
  halt();
  rest = Math.max(0, at);
  tell();
}

export function seek(at: number, p: Project) {
  if (live) void play(p, at, live.end === Infinity);
  else {
    rest = Math.max(0, at);
    tell();
  }
}

/** Play from a moment. With `open` it keeps going past the last clip, for recording. Gives the seconds until it sounds. */
export async function play(p: Project, from = position(), open = false, click = false) {
  const c = context();
  await c.resume();
  halt();
  const end = lengthOf(p);
  const out = c.createGain();
  const meter = new AnalyserNode(c, { fftSize: 1024 });
  out.connect(meter).connect(c.destination);
  const at = c.currentTime + 0.08;
  const { strips, sources } = build(c, p, out, from, at);
  let beat = Math.ceil((from * p.bpm) / 60 - 1e-6);
  const tick = () => {
    if (!live) return;
    if (position() >= live.end) return stop(0);
    // Clicks are lined up a little ahead, so they stay exactly on the beat
    while (click && (beat * 60) / p.bpm < position() + 0.5) {
      const t = at + (beat * 60) / p.bpm - from;
      const o = new OscillatorNode(c, { frequency: beat % 4 ? 1000 : 1600 });
      const g = new GainNode(c, { gain: 0 });
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.06);
      live.sources.push(o);
      beat++;
    }
  };
  live = { out, meter, strips, sources, from, at, end: open ? Infinity : end, timer: setInterval(tick, 50) };
  tick();
  tell();
  return at - c.currentTime + (c.outputLatency || c.baseLatency || 0);
}

/** Turn knobs while it plays. */
export function tune(p: Project) {
  if (!live || !ctx) return;
  for (const t of p.tracks) {
    const s = live.strips.get(t.id);
    if (s) settings(s, p, t, ctx.currentTime);
  }
}

const samples = new Float32Array(1024);
/** The loudest point just now. Above 1 is too loud. */
export function level() {
  if (!live) return 0;
  live.meter.getFloatTimeDomainData(samples);
  let top = 0;
  for (const v of samples) top = Math.max(top, Math.abs(v));
  return top;
}

// ─── Export ───

/** Mix everything down to one WAV file. If it would distort, the whole mix is turned down to fit. */
export async function exportWav(p: Project) {
  const wet = p.tracks.some((t) => t.reverb > 0);
  const length = lengthOf(p) + (wet ? TAIL : 0);
  const off = new OfflineAudioContext(2, Math.max(1, Math.ceil(length * RATE)), RATE);
  build(off, p, off.destination, 0, 0);
  const mix = await off.startRendering();
  const [l, r] = [mix.getChannelData(0), mix.getChannelData(1)];
  let peak = 0;
  for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  const scale = peak > 0.98 ? 0.98 / peak : 1;

  const data = new DataView(new ArrayBuffer(44 + l.length * 4));
  const text = (at: number, s: string) => [...s].forEach((ch, i) => data.setUint8(at + i, ch.charCodeAt(0)));
  text(0, 'RIFF');
  data.setUint32(4, 36 + l.length * 4, true);
  text(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 2, true);
  data.setUint32(24, RATE, true);
  data.setUint32(28, RATE * 4, true);
  data.setUint16(32, 4, true);
  data.setUint16(34, 16, true);
  text(36, 'data');
  data.setUint32(40, l.length * 4, true);
  for (let i = 0, at = 44; i < l.length; i++, at += 4) {
    data.setInt16(at, Math.round(l[i] * scale * 32767), true);
    data.setInt16(at + 2, Math.round(r[i] * scale * 32767), true);
  }
  return { blob: new Blob([data.buffer], { type: 'audio/wav' }), lowered: scale < 1, seconds: length };
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${name.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'My song'}.wav`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
