'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent as Press } from 'react';
import Icon from '@/components/Icon';
import { clock } from '@/data/tracks';
import { download, exportWav, level, play, position, seek, stop } from '@/lib/studio/engine';
import { addRecording, loadProject, recording, saveProject, type Recording } from '@/lib/studio/library';
import {
  clamp, editClip, editTrack, emptyProject, findClip, lengthOf, MIN_CLIP, moveClip, newClip, newTrack, removeClip, splitClip, uid,
  type Clip, type Track,
} from '@/lib/studio/project';
import AddAudio from './AddAudio';
import { useFrame, useHistory, useSound } from './hooks';
import Slider, { decibels, percent, seconds, sides } from './Slider';
import Wave from './Wave';

const ZOOM = { min: 4, max: 120 };
const STEPS = [0.5, 1, 2, 5, 10, 15, 30, 60, 120];

type Mic = { recorder: MediaRecorder; stream: MediaStream };

/** The dark corners over a clip, showing where it fades. */
function Fades({ clip }: { clip: Clip }) {
  const a = (clip.fadeIn / clip.duration) * 100;
  const b = 100 - (clip.fadeOut / clip.duration) * 100;
  return (
    <svg className="fades" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 0H${a}L0 100zM100 0H${b}L100 100z`} />
    </svg>
  );
}

export default function Editor() {
  const { project, edit, undo, redo, reset, canUndo, canRedo } = useHistory(emptyProject());
  const [ready, setReady] = useState(false);
  const [clipId, setClipId] = useState<string | null>(null);
  const [trackId, setTrackId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(20);
  const [snap, setSnap] = useState(true);
  const [click, setClick] = useState(false);
  const [mic, setMic] = useState<Mic | null>(null);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');

  const playing = useSound(project, Boolean(mic));
  const scroller = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLSpanElement>(null);

  const length = lengthOf(project);
  const view = Math.max(60, length + 30);
  const beat = 60 / project.bpm;
  const chosen = findClip(project, clipId);
  const track = project.tracks.find((t) => t.id === (chosen?.track.id ?? trackId));
  const locked = Boolean(mic) || Boolean(busy);

  // ─── Opening and saving ───
  useEffect(() => {
    let gone = false;
    loadProject()
      .catch(() => null)
      .then((p) => {
        if (gone) return;
        if (p) reset(p);
        setReady(true);
      });
    return () => {
      gone = true;
    };
  }, [reset]);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => void saveProject(project).catch(() => setNote('This browser can’t save your project, so export it before you leave.')), 500);
    return () => clearTimeout(t);
  }, [ready, project]);
  useEffect(() => () => mic?.stream.getTracks().forEach((t) => t.stop()), [mic]);

  useFrame(() => {
    const at = position();
    const x = at * zoom;
    if (head.current) head.current.style.transform = `translateX(${x}px)`;
    if (time.current) time.current.textContent = `${clock(at)}.${Math.floor((at % 1) * 10)}`;
    if (meter.current) {
      const l = level();
      meter.current.style.transform = `scaleX(${Math.min(1, l)})`;
      meter.current.classList.toggle('hot', l > 1);
    }
    // Turn the page when the music reaches the edge
    const s = scroller.current;
    if (s && playing) {
      const seen = s.clientWidth - 260;
      if (x < s.scrollLeft || x > s.scrollLeft + seen) s.scrollLeft = Math.max(0, x - 40);
    }
  });

  // ─── Actions ───
  const add = useCallback(
    (r: Recording, start = 0, offset = 0) =>
      edit((p) => {
        const clip = { ...newClip(r.id, r.name, r.buffer.duration - offset, start), offset };
        return { ...p, tracks: [...p.tracks, newTrack(r.name, p.tracks.length, [clip])] };
      }),
    [edit],
  );

  const toggle = useCallback(() => {
    if (playing) stop();
    else if (length) void play(project, position() >= length ? 0 : position(), false, click);
  }, [playing, project, length, click]);

  const split = useCallback(() => {
    const at = position();
    // With nothing chosen, cut every clip under the line
    edit((p) => {
      const ids = clipId ? [clipId] : p.tracks.flatMap((t) => t.clips.filter((c) => at > c.start && at < c.start + c.duration).map((c) => c.id));
      return ids.reduce((all, id) => splitClip(all, id, at), p);
    });
  }, [edit, clipId]);

  const remove = useCallback(() => {
    if (clipId) edit((p) => removeClip(p, clipId));
    setClipId(null);
  }, [edit, clipId]);

  const copy = useCallback(() => {
    if (!chosen) return;
    const clip = { ...chosen.clip, id: uid(), start: chosen.clip.start + chosen.clip.duration };
    edit((p) => editTrack(p, chosen.track.id, { clips: [...(p.tracks.find((t) => t.id === chosen.track.id)?.clips ?? []), clip] }));
    setClipId(clip.id);
  }, [edit, chosen]);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (locked || el.closest('input, textarea, select')) return;
      const key = e.key.toLowerCase();
      const cmd = e.ctrlKey || e.metaKey;
      const act =
        cmd && key === 'z' ? (e.shiftKey ? redo : undo)
        : cmd && key === 'y' ? redo
        : cmd && key === 'd' ? copy
        : cmd || e.altKey ? null
        : key === ' ' && !el.closest('button, a') ? toggle
        : key === 's' ? split
        : (key === 'delete' || key === 'backspace') && clipId ? remove
        : null;
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [locked, undo, redo, copy, toggle, split, remove, clipId]);

  async function record() {
    setNote('');
    if (mic) return mic.recorder.stop();
    let stream: MediaStream;
    try {
      // The browser's call clean-up spoils singing and instruments
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      setNote('The microphone isn’t available. Allow it in your browser, then press Record again.');
      return;
    }
    const recorder = new MediaRecorder(stream);
    const parts: Blob[] = [];
    const start = position();
    let late = 0;
    recorder.ondataavailable = (e) => parts.push(e.data);
    recorder.onstart = async () => {
      // The music starts a moment after the microphone. Skip that moment, so the take lines up.
      const began = performance.now();
      const lead = await play(project, start, true, click);
      late = (performance.now() - began) / 1000 + lead;
    };
    recorder.onstop = async () => {
      stop(start);
      stream.getTracks().forEach((t) => t.stop());
      setMic(null);
      setBusy('Adding your recording');
      try {
        const r = await addRecording(new Blob(parts, { type: recorder.mimeType }), 'Recording');
        add(r, start, Math.min(late, Math.max(0, r.buffer.duration - MIN_CLIP)));
      } catch (e) {
        setNote(e instanceof Error ? e.message : 'That recording couldn’t be added.');
      }
      setBusy('');
    };
    setMic({ recorder, stream });
    recorder.start();
  }

  async function save() {
    setNote('');
    setBusy('Making your file');
    try {
      const mix = await exportWav(project);
      download(mix.blob, project.name);
      setNote(`Saved ${clock(mix.seconds)} of music.${mix.lowered ? ' The mix was too loud, so it was turned down a little to keep it clean.' : ''}`);
    } catch {
      setNote('The file couldn’t be made. The project may be too long for this device.');
    }
    setBusy('');
  }

  // ─── Dragging ───
  const near = (at: number, own: string) => {
    const points = [0, position(), ...project.tracks.flatMap((t) => t.clips.filter((c) => c.id !== own).flatMap((c) => [c.start, c.start + c.duration]))];
    if (snap) points.push(Math.round(at / beat) * beat);
    const best = points.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a), Infinity);
    return Math.abs(best - at) * zoom < 8 ? best : at;
  };

  function drag(e: Press, clip: Clip, home: string, part: 'move' | 'left' | 'right' | 'in' | 'out') {
    if (e.button || locked) return;
    e.stopPropagation();
    setClipId(clip.id);
    setTrackId(home);
    const x0 = e.clientX;
    const scroll0 = scroller.current?.scrollLeft ?? 0;
    const full = recording(clip.audio)?.buffer.duration ?? clip.offset + clip.duration;
    const end = clip.start + clip.duration;
    let moved = false;
    const move = (m: PointerEvent) => {
      if (!moved && Math.abs(m.clientX - x0) < 4 && part === 'move' && Math.abs(m.clientY - e.clientY) < 12) return;
      moved = true;
      const by = (m.clientX - x0 + (scroller.current?.scrollLeft ?? 0) - scroll0) / zoom;
      if (part === 'move') {
        const raw = clip.start + by;
        const a = near(raw, clip.id);
        const b = near(raw + clip.duration, clip.id) - clip.duration;
        const start = a !== raw ? a : b;
        const over = document.elementsFromPoint(m.clientX, m.clientY).find((el) => el instanceof HTMLElement && el.dataset.track) as HTMLElement | undefined;
        edit((p) => moveClip(p, clip.id, start, over?.dataset.track ?? findClip(p, clip.id)?.track.id ?? home), 'drag');
      } else if (part === 'left') {
        const start = clamp(near(clip.start + by, clip.id), Math.max(0, clip.start - clip.offset), end - MIN_CLIP);
        edit((p) => editClip(p, clip.id, { start, offset: clip.offset + start - clip.start, duration: end - start }), 'drag');
      } else if (part === 'right') {
        const duration = clamp(near(end + by, clip.id) - clip.start, MIN_CLIP, full - clip.offset);
        edit((p) => editClip(p, clip.id, { duration }), 'drag');
      } else if (part === 'in') {
        edit((p) => editClip(p, clip.id, { fadeIn: clamp(clip.fadeIn + by, 0, clip.duration - clip.fadeOut) }), 'drag');
      } else {
        edit((p) => editClip(p, clip.id, { fadeOut: clamp(clip.fadeOut - by, 0, clip.duration - clip.fadeIn) }), 'drag');
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  const goTo = (e: MouseEvent<HTMLElement>) => {
    if (!locked) seek((e.clientX - e.currentTarget.getBoundingClientRect().left) / zoom, project);
  };
  /** After a click with the mouse, let go of the button so the space bar plays instead of pressing it again. */
  const letGo = (e: MouseEvent) => {
    if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur();
  };

  const setT = (t: Track, patch: Partial<Track>, tag = '') => edit((p) => editTrack(p, t.id, patch), tag && tag + t.id);
  const setC = (c: Clip, patch: Partial<Clip>, tag = '') => edit((p) => editClip(p, c.id, patch), tag && tag + c.id);
  const step = STEPS.find((s) => s * zoom >= 64) ?? 120;

  if (!ready) return <p className="tool note">Opening your project</p>;

  return (
    <div className="tool" onClick={letGo}>
      <AddAudio onAdd={add} save first={!project.tracks.length} disabled={locked}>
        {!project.tracks.length && (
          <div>
            <h2>Start with a song or a recording</h2>
            <p>Drop songs or videos here, upload them, paste a link, or press Record to use your microphone.</p>
          </div>
        )}
      </AddAudio>

      <div className="daw">
        <div className="transport">
          <button className="round" onClick={toggle} disabled={locked || !length} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing && !mic ? 'pause' : 'play'} />
          </button>
          <button className="round quiet" onClick={() => stop(0)} disabled={locked} aria-label="Stop and go to the start">
            <Icon name="stop" />
          </button>
          <button className={`record ${mic ? 'on' : ''}`} onClick={record} disabled={Boolean(busy)}>
            <Icon name="record" />
            {mic ? 'Stop recording' : 'Record'}
          </button>
          <p className="time">
            <span ref={time}>0:00.0</span> / {clock(length)}
          </p>
          <span className="meter" aria-hidden="true">
            <span ref={meter} />
          </span>
          <label className="bpm">
            Tempo
            <input
              key={project.bpm}
              type="number"
              min={40}
              max={240}
              defaultValue={project.bpm}
              disabled={locked}
              onBlur={(e) => {
                const bpm = clamp(Math.round(Number(e.target.value)) || 120, 40, 240);
                e.target.value = String(bpm);
                edit((p) => (p.bpm === bpm ? p : { ...p, bpm }));
              }}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
          </label>
          <label className="tick">
            <input type="checkbox" checked={click} disabled={locked} onChange={(e) => [setClick(e.target.checked), playing && void play(project, position(), false, e.target.checked)]} />
            Click track
          </label>
          <label className="tick">
            <input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} />
            Snap to beat
          </label>
          <input className="name" aria-label="Name of the project" value={project.name} maxLength={80} onChange={(e) => edit((p) => ({ ...p, name: e.target.value }), 'name')} />
          <button className="btn btn-red" onClick={save} disabled={locked || !length}>
            Save as WAV
          </button>
        </div>

        <div className="toolbar">
          <button onClick={undo} disabled={!canUndo || locked}>Undo</button>
          <button onClick={redo} disabled={!canRedo || locked}>Redo</button>
          <button onClick={split} disabled={!length || locked} title="S">Split at the line</button>
          <button onClick={copy} disabled={!chosen || locked} title="Ctrl + D">Duplicate</button>
          <button onClick={remove} disabled={!chosen || locked} title="Delete">Delete clip</button>
          <button
            disabled={!project.tracks.length || locked}
            onClick={() => {
              if (!window.confirm('Start a new project? This clears everything in the editor.')) return;
              stop(0);
              setClipId(null);
              reset(emptyProject());
            }}
          >
            New project
          </button>
          <label className="zoom">
            Zoom
            <input type="range" min={0} max={1} step={0.01} value={Math.log(zoom / ZOOM.min) / Math.log(ZOOM.max / ZOOM.min)} onChange={(e) => setZoom(ZOOM.min * (ZOOM.max / ZOOM.min) ** Number(e.target.value))} />
          </label>
        </div>
        <p role="status" className="note">
          {mic ? 'Recording. Wear headphones so the music doesn’t get into your microphone.' : busy || note}
        </p>

        <div className="timeline" ref={scroller}>
          <div className="lanes" style={{ width: `calc(var(--head) + ${view * zoom}px)` }}>
            <div className="ruler">
              <span className="corner" />
              <div onPointerDown={goTo}>
                {Array.from({ length: Math.ceil(view / step) }, (_, i) => (
                  <span key={i} style={{ left: i * step * zoom }}>
                    {clock(i * step)}
                    {step < 1 && i % 2 ? '.5' : ''}
                  </span>
                ))}
              </div>
            </div>

            {project.tracks.map((t) => (
              <div key={t.id} className={`row ${track?.id === t.id ? 'chosen' : ''}`}>
                <div className="row-head" style={{ borderColor: t.color }} onPointerDown={() => [setTrackId(t.id), chosen?.track.id !== t.id && setClipId(null)]}>
                  <input aria-label="Track name" value={t.name} maxLength={60} onChange={(e) => setT(t, { name: e.target.value }, 'tname')} />
                  <div>
                    <button aria-pressed={t.mute} onClick={() => setT(t, { mute: !t.mute })} aria-label={`Mute ${t.name}`}>Mute</button>
                    <button aria-pressed={t.solo} onClick={() => setT(t, { solo: !t.solo })} aria-label={`Solo ${t.name}`}>Solo</button>
                  </div>
                  <input type="range" min={0} max={1.5} step={0.01} value={t.volume} aria-label={`Volume of ${t.name}`} aria-valuetext={percent(t.volume)} onChange={(e) => setT(t, { volume: Number(e.target.value) }, 'volume')} />
                </div>
                <div
                  className="lane"
                  data-track={t.id}
                  style={{ backgroundSize: `${beat * zoom * (beat * zoom < 12 ? 4 : 1)}px 100%` }}
                  onPointerDown={(e) => {
                    setClipId(null);
                    setTrackId(t.id);
                    goTo(e);
                  }}
                >
                  {t.clips.map((c) => (
                    <div
                      key={c.id}
                      className={`clip ${c.id === clipId ? 'chosen' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-pressed={c.id === clipId}
                      aria-label={`${c.name}, starts at ${clock(c.start)}, ${clock(c.duration)} long`}
                      style={{ left: c.start * zoom, width: c.duration * zoom, background: `color-mix(in srgb, ${t.color} 30%, #140e0f)`, borderColor: t.color }}
                      onPointerDown={(e) => drag(e, c, t.id, 'move')}
                      onFocus={() => setClipId(c.id)}
                      onKeyDown={(e) => {
                        const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
                        if (!by || locked) return;
                        e.preventDefault();
                        setC(c, { start: Math.max(0, c.start + by * (snap ? beat : 0.1)) }, 'nudge');
                      }}
                    >
                      <Wave audio={c.audio} offset={c.offset} duration={c.duration} pixels={c.duration * zoom} color={t.color} reverse={c.reverse} />
                      <Fades clip={c} />
                      <b>{c.name}</b>
                      <i className="edge left" onPointerDown={(e) => drag(e, c, t.id, 'left')} />
                      <i className="edge right" onPointerDown={(e) => drag(e, c, t.id, 'right')} />
                      <i className="fade" style={{ left: `calc(${(c.fadeIn / c.duration) * 100}% + 4px)` }} onPointerDown={(e) => drag(e, c, t.id, 'in')} />
                      <i className="fade" style={{ right: `calc(${(c.fadeOut / c.duration) * 100}% + 4px)` }} onPointerDown={(e) => drag(e, c, t.id, 'out')} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="playhead" ref={head} />
          </div>
        </div>

        {track && (
          <div className="inspect">
            <section>
              <h2>{track.name}</h2>
              <div className="knobs">
                <Slider label="Left and right" value={track.pan} min={-1} max={1} step={0.05} show={sides} onChange={(n) => setT(track, { pan: n }, 'pan')} />
                <Slider label="Bass" value={track.low} min={-18} max={18} step={1} show={decibels} onChange={(n) => setT(track, { low: n }, 'low')} />
                <Slider label="Middle" value={track.mid} min={-18} max={18} step={1} show={decibels} onChange={(n) => setT(track, { mid: n }, 'mid')} />
                <Slider label="Treble" value={track.high} min={-18} max={18} step={1} show={decibels} onChange={(n) => setT(track, { high: n }, 'high')} />
                <Slider label="Reverb" value={track.reverb} min={0} max={1} step={0.01} show={percent} onChange={(n) => setT(track, { reverb: n }, 'reverb')} />
              </div>
              <label className="tick">
                <input type="checkbox" checked={track.karaoke} disabled={locked} onChange={(e) => setT(track, { karaoke: e.target.checked })} />
                <span>
                  Karaoke: remove the singer
                  <small>Works on stereo songs with the voice in the middle. Mono files go silent.</small>
                </span>
              </label>
              <button
                className="link"
                disabled={locked}
                onClick={() => {
                  edit((p) => ({ ...p, tracks: p.tracks.filter((t) => t.id !== track.id) }));
                  setClipId(null);
                }}
              >
                Delete this track
              </button>
            </section>
            {chosen && (
              <section>
                <h2>Chosen clip</h2>
                <div className="knobs">
                  <Slider label="Clip volume" value={chosen.clip.gain} min={0} max={2} step={0.01} show={percent} disabled={locked} onChange={(n) => setC(chosen.clip, { gain: n }, 'gain')} />
                  <Slider label="Fade in" value={chosen.clip.fadeIn} min={0} max={Math.min(15, chosen.clip.duration - chosen.clip.fadeOut)} step={0.1} show={seconds} disabled={locked} onChange={(n) => setC(chosen.clip, { fadeIn: n }, 'fin')} />
                  <Slider label="Fade out" value={chosen.clip.fadeOut} min={0} max={Math.min(15, chosen.clip.duration - chosen.clip.fadeIn)} step={0.1} show={seconds} disabled={locked} onChange={(n) => setC(chosen.clip, { fadeOut: n }, 'fout')} />
                </div>
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={Boolean(chosen.clip.reverse)}
                    disabled={locked}
                    onChange={(e) => {
                      const c = chosen.clip;
                      const full = recording(c.audio)?.buffer.duration ?? c.offset + c.duration;
                      // Keep the same part of the recording, just backwards
                      setC(c, { reverse: e.target.checked, offset: Math.max(0, full - c.offset - c.duration) });
                    }}
                  />
                  Play backwards
                </label>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
