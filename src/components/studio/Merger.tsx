'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { clock } from '@/data/tracks';
import { download, exportWav, play, position, seek, stop } from '@/lib/studio/engine';
import { sendToEditor, type Recording } from '@/lib/studio/library';
import { clamp, COLORS, emptyProject, lengthOf, newClip, newTrack, type Project } from '@/lib/studio/project';
import AddAudio from './AddAudio';
import { useFrame, useSound } from './hooks';
import Slider, { percent, seconds } from './Slider';
import Wave from './Wave';

type Item = { id: string; audio: Recording; from: number; to: number; volume: number; delay: number; color: string };
type Mode = 'join' | 'layer';

function toProject(items: Item[], mode: Mode, blend: number, match: boolean): Project {
  // Louder songs come down to the quietest, so nothing is pushed into distortion
  const quietest = Math.min(...items.map((i) => i.audio.loudness).filter((n) => n > 0));
  let end = 0;
  const tracks = items.map((item, i) => {
    const length = item.to - item.from;
    const beside = (n: number) => (items[n] ? Math.min(blend, length / 2, (items[n].to - items[n].from) / 2) : 0);
    const before = mode === 'join' ? beside(i - 1) : 0;
    const start = mode === 'join' ? Math.max(0, end - before) : item.delay;
    end = start + length;
    const even = match && item.audio.loudness > 0 ? clamp(quietest / item.audio.loudness, 0.05, 1) : 1;
    const clip = {
      ...newClip(item.audio.id, item.audio.name, length, start),
      id: item.id,
      offset: item.from,
      fadeIn: before,
      fadeOut: mode === 'join' ? beside(i + 1) : 0,
      gain: even,
    };
    return { ...newTrack(item.audio.name, i, [clip]), id: item.id, color: item.color, volume: item.volume };
  });
  return { ...emptyProject(), name: 'My mix', tracks };
}

export default function Merger() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<Mode>('join');
  const [blend, setBlend] = useState(4);
  const [match, setMatch] = useState(true);
  const [name, setName] = useState('My mix');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const added = useRef(0);
  const head = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);

  const project = useMemo(() => ({ ...toProject(items, mode, blend, match), name }), [items, mode, blend, match, name]);
  const total = lengthOf(project);
  const playing = useSound(project);

  useFrame(() => {
    const at = Math.min(position(), total);
    if (head.current) head.current.style.left = `${total ? (at / total) * 100 : 0}%`;
    if (time.current) time.current.textContent = clock(at);
  });

  const change = (id: string, patch: Partial<Item>) => setItems((all) => all.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const shift = (at: number, by: number) =>
    setItems((all) => {
      const next = [...all];
      next.splice(at + by, 0, ...next.splice(at, 1));
      return next;
    });
  const add = (audio: Recording) => {
    const color = COLORS[added.current++ % COLORS.length];
    setItems((all) => [...all, { id: crypto.randomUUID(), audio, from: 0, to: audio.buffer.duration, volume: 1, delay: 0, color }]);
  };

  async function save() {
    setNote('');
    setBusy('Mixing your songs');
    try {
      const mix = await exportWav(project);
      download(mix.blob, name);
      setNote(`Saved ${clock(mix.seconds)} of music.${mix.lowered ? ' The mix was too loud, so it was turned down a little to keep it clean.' : ''}`);
    } catch {
      setNote('The mix couldn’t be made. It may be too long for this device, so try shorter songs.');
    }
    setBusy('');
  }
  async function openEditor() {
    setBusy('Opening the editor');
    try {
      await sendToEditor(project);
      router.push('/tools/editor');
    } catch {
      setBusy('');
      setNote('The songs couldn’t be passed to the editor. This browser may be out of space.');
    }
  }

  return (
    <div className="tool">
      <AddAudio onAdd={add} save={false} first={!items.length} disabled={Boolean(busy)}>
        {!items.length && (
          <div>
            <h2>Add two or more songs</h2>
            <p>Drop them here, upload them, or paste a link. Videos work too: only their sound is used.</p>
          </div>
        )}
      </AddAudio>

      {items.length > 0 && (
        <>
          <div className="merge-how">
            <div className="chips" role="group" aria-label="How to merge">
              <button aria-pressed={mode === 'join'} onClick={() => setMode('join')}>
                One after another
              </button>
              <button aria-pressed={mode === 'layer'} onClick={() => setMode('layer')}>
                All at the same time
              </button>
            </div>
            {mode === 'join' && <Slider label="Blend between songs" value={blend} min={0} max={15} step={0.5} show={seconds} onChange={setBlend} />}
            <label className="tick">
              <input type="checkbox" checked={match} onChange={(e) => setMatch(e.target.checked)} />
              Make every song equally loud
            </label>
          </div>

          <div className="merge-view">
            <div
              className="merge-lanes"
              onPointerDown={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                seek(((e.clientX - box.left) / box.width) * total, project);
              }}
            >
              {project.tracks.map((t) => {
                const c = t.clips[0];
                return (
                  <div key={t.id} className="merge-lane">
                    <span
                      className="merge-clip"
                      style={{ left: `${(c.start / total) * 100}%`, width: `${(c.duration / total) * 100}%`, background: `color-mix(in srgb, ${t.color} 24%, transparent)` }}
                    >
                      <Wave audio={c.audio} offset={c.offset} duration={c.duration} pixels={Math.max(60, (c.duration / total) * 1200)} color={t.color} />
                    </span>
                  </div>
                );
              })}
              <div className="merge-head" ref={head} />
            </div>
            <div className="transport">
              <button className="round" onClick={() => (playing ? stop() : void play(project, position() >= total ? 0 : position()))} aria-label={playing ? 'Pause' : 'Play'}>
                <Icon name={playing ? 'pause' : 'play'} />
              </button>
              <p className="time">
                <span ref={time}>0:00</span> / {clock(total)}
              </p>
              <input className="name" aria-label="Name of the mix" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
              <button className="btn btn-red" disabled={Boolean(busy)} onClick={save}>
                Save as WAV
              </button>
              <button className="btn btn-line" disabled={Boolean(busy)} onClick={openEditor}>
                Open in the editor
              </button>
            </div>
            <p role="status" className="note">
              {busy || note}
            </p>
          </div>

          <ol className="merge-list">
            {items.map((item, i) => {
              const full = item.audio.buffer.duration;
              return (
                <li key={item.id} style={{ borderColor: item.color }}>
                  <div className="merge-name">
                    <b>{item.audio.name}</b>
                    <span>{clock(item.to - item.from)}</span>
                  </div>
                  <div className="merge-set">
                    <Slider label="Start from" value={item.from} min={0} max={full} step={0.1} show={clock} onChange={(n) => change(item.id, { from: Math.max(0, Math.min(n, item.to - 1)) })} />
                    <Slider label="Stop at" value={item.to} min={0} max={full} step={0.1} show={clock} onChange={(n) => change(item.id, { to: Math.min(full, Math.max(n, item.from + 1)) })} />
                    {mode === 'layer' && <Slider label="Wait before it plays" value={item.delay} min={0} max={60} step={0.1} show={seconds} onChange={(n) => change(item.id, { delay: n })} />}
                    <Slider label="Volume" value={item.volume} min={0} max={1.5} step={0.01} show={percent} onChange={(n) => change(item.id, { volume: n })} />
                  </div>
                  <div className="merge-do">
                    <button disabled={i === 0} onClick={() => shift(i, -1)} aria-label={`Move ${item.audio.name} up`}>
                      Up
                    </button>
                    <button disabled={i === items.length - 1} onClick={() => shift(i, 1)} aria-label={`Move ${item.audio.name} down`}>
                      Down
                    </button>
                    <button onClick={() => setItems((all) => all.filter((x) => x.id !== item.id))} aria-label={`Remove ${item.audio.name}`}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
