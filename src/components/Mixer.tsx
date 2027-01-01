'use client';

import { useEffect, useRef } from 'react';
import { getPlayer } from '@/lib/player';

// The desk is drawn on a 960 by 560 sheet, and fills whatever space it is given.
const W = 960;
const H = 560;
const STRIPS = 12;
const STRIP = W / STRIPS;
const LEDS = 10;
const TOP = 304; // a fader cap at its highest
const TRAVEL = 190;
const TEMPO = 92; // beats per minute
const PLAYING = 112; // while the site's radio or a song is on
const SCENE = 16; // beats before the desk changes its mix
const KEEP = 5000; // how long a control stays where a visitor left it, in milliseconds

// One bar in sixteen steps. The number is how hard the step is hit.
const GROOVE = [
  '9000500090060030', // kick
  '2002900320029053', // snare
  '5272527252725274', // hats
  '9035006090350760', // bass
  '7004600070046050', // keys
  '4064064040640643', // guitar
  '8765489867654397', // lead voice
  '5004566540045678', // backing voices
  '6363636363636363', // synth
  '9876678998766789', // strings
  '4053405340534057', // claps
  '8642086420864208', // echo
];

const RED = '#d8232a';
const WHITE = '#fff';
const PEAK = '#b9bdbf';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const random = (seed: number, i: number) => {
  const x = Math.sin(seed * 91.7 + i * 47.3) * 43758.5453;
  return x - Math.floor(x);
};
const ledAt = (s: number) => 124 - s * 11;
const knobAt = (k: number) => 178 + k * 62;
const capAt = (v: number) => TOP + (1 - v) * TRAVEL;

/** Where the desk wants a control at a given beat, 0 to 1. Each strip has three: gain knob, echo knob, fader. */
function aim(seed: number, control: number, beat: number) {
  const i = Math.floor(control / 3);
  const kind = control % 3;
  const late = Math.max(0, beat - i * 0.12); // changes run along the desk from left to right
  const count = Math.floor(beat / SCENE);
  const building = count % 4 === 3;
  const scene = building ? count : Math.floor(late / SCENE);
  const t = (building ? beat : late) - scene * SCENE;

  if (building) {
    if (kind < 2) return clamp(0.3 * random(seed, control) + t / 14);
    if (t < 12) return clamp(0.08 + (t / 12) * 1.4 - (i / STRIPS) * 0.5); // climb
    if (t < 13) return 0.02; // cut
    return 0.3 + 0.65 * ring(i, t); // drop
  }
  if (kind < 2) return clamp(0.2 + 0.6 * random(seed, control + scene * 40 + 50) + 0.12 * Math.sin(beat * 0.4 + control));
  if (scene % 4 === 1) return 0.5 + 0.38 * Math.sin(i * 0.75 - beat * 0.9); // the wave from the hero
  return 0.18 + 0.68 * random(seed, control + scene * 40 + 20);
}

/** The drop: a ring that starts in the middle of the desk and runs out to both ends. */
function ring(i: number, t: number) {
  const d = Math.abs(i - (STRIPS - 1) / 2) - (t - 13) * 2.6;
  return Math.exp(-d * d * 0.7);
}

const loudness = (gain: number, fader: number) => 1.25 * fader ** 0.6 * (0.7 + 0.6 * gain);

/**
 * A mixing desk that plays a groove and rides its own faders. Used where a studio has no photos yet.
 * With `playable`, visitors can take any fader or knob, and the meter above it answers.
 */
export default function Mixer({ seed = 1, playable = false }: { seed?: number; playable?: boolean }) {
  const moving = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = moving.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pos = Array.from({ length: STRIPS * 3 }, (_, c) => aim(seed, c, 0));
    const until = pos.map(() => 0); // a visitor's setting stands until this moment
    const hit = Array.from({ length: STRIPS }, (_, i) => 0.45 + 0.5 * random(seed, i)); // how loud each channel is now
    const peak = hit.map(() => 0);
    const hold = hit.map(() => 0);
    const hands = new Map<number, { c: number; x: number; y: number; from: number }>();
    let scale = 1;
    let left = 0;
    let top = 0;
    let beat = 0;
    let step = -1;
    let frame = 0;
    let last = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const t = (beat % (SCENE * 4)) - SCENE * 3;
      const dropping = t >= 13 && !hands.size;
      for (let i = 0; i < STRIPS; i++) {
        const x = i * STRIP;
        const bars = Math.round(LEDS * (dropping ? ring(i, t) : clamp(hit[i] * loudness(pos[i * 3], pos[i * 3 + 2]))));
        if (bars >= peak[i] || still) {
          peak[i] = bars;
          hold[i] = 0.5;
        }
        if (left + (x + STRIP) * scale < 0 || left + x * scale > canvas.clientWidth) continue; // cropped away

        for (let s = 0; s < bars; s++) {
          ctx.fillStyle = dropping || s > 7 ? WHITE : RED;
          ctx.fillRect(x + 26, ledAt(s), 28, 7);
        }
        const mark = Math.ceil(peak[i]) - 1;
        if (mark >= bars) {
          ctx.fillStyle = PEAK;
          ctx.fillRect(x + 26, ledAt(mark), 28, 7);
        }

        for (let k = 0; k < 2; k++) {
          const a = ((pos[i * 3 + k] * 260 - 130) * Math.PI) / 180;
          ctx.fillStyle = k ? '#b9bdbf' : '#e9ebec';
          ctx.beginPath();
          ctx.arc(x + 40, knobAt(k), 21, 0, 2 * Math.PI);
          ctx.fill();
          ctx.strokeStyle = '#b3141a';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x + 40 + 5 * Math.sin(a), knobAt(k) - 5 * Math.cos(a));
          ctx.lineTo(x + 40 + 19 * Math.sin(a), knobAt(k) - 19 * Math.cos(a));
          ctx.stroke();
        }

        const y = capAt(pos[i * 3 + 2]);
        ctx.fillStyle = '#0d090a';
        ctx.beginPath();
        ctx.roundRect(x + 17, y + 4, 46, 28, 3);
        ctx.fill();
        ctx.fillStyle = i % 4 === 1 ? RED : '#e9ebec';
        ctx.beginPath();
        ctx.roundRect(x + 17, y, 46, 28, 3);
        ctx.fill();
        ctx.fillStyle = '#1b1516';
        ctx.fillRect(x + 17, y + 12.5, 46, 3);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      beat += (dt * (getPlayer().status === 'playing' ? PLAYING : TEMPO)) / 60;
      const struck = Math.floor(beat * 4) !== step;
      step = Math.floor(beat * 4);
      for (let i = 0; i < STRIPS; i++) {
        hit[i] *= Math.exp(-dt * (4.5 - 3.5 * pos[i * 3 + 1])); // more echo, slower fall
        if (struck) hit[i] = Math.max(hit[i], Number(GROOVE[(i + seed) % STRIPS][step % 16]) / 9);
        hold[i] -= dt;
        if (hold[i] < 0) peak[i] = Math.max(0, peak[i] - dt * 14);
      }
      const fast = beat % (SCENE * 4) >= SCENE * 3 + 12;
      pos.forEach((v, c) => {
        if (now >= until[c]) pos[c] += (aim(seed, c, beat) - v) * (1 - Math.exp(-dt * (fast ? 16 : 5)));
      });
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || still) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // The same fit as preserveAspectRatio="xMidYMid slice" on the drawing behind
      scale = Math.max(w / W, h / H);
      left = (w - W * scale) / 2;
      top = (h - H * scale) / 2;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, left * dpr, top * dpr);
      draw();
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    seen.observe(canvas);

    /** The control under a point on the screen, or -1. Faders have a margin around them for fingers. */
    const under = (p: { clientX: number; clientY: number }) => {
      const r = canvas.getBoundingClientRect();
      const x = (p.clientX - r.left - left) / scale;
      const y = (p.clientY - r.top - top) / scale;
      const i = Math.floor(x / STRIP);
      if (i < 0 || i >= STRIPS) return -1;
      for (let k = 0; k < 2; k++) if (Math.hypot(x - i * STRIP - 40, y - knobAt(k)) < 24) return i * 3 + k;
      const cap = capAt(pos[i * 3 + 2]);
      return y > cap - 12 && y < cap + 42 ? i * 3 + 2 : -1;
    };
    const down = (e: PointerEvent) => {
      const c = under(e);
      if (c < 0 || e.button) return;
      canvas.setPointerCapture(e.pointerId);
      hands.set(e.pointerId, { c, x: e.clientX, y: e.clientY, from: pos[c] });
      until[c] = Infinity;
      canvas.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      const hand = hands.get(e.pointerId);
      if (!hand) {
        canvas.style.cursor = under(e) < 0 ? '' : 'grab';
        return;
      }
      const up = (hand.y - e.clientY) / scale;
      const right = (e.clientX - hand.x) / scale;
      pos[hand.c] = clamp(hand.from + (hand.c % 3 === 2 ? up / TRAVEL : (up + right) / 150));
      if (still) draw();
    };
    const release = (e: PointerEvent) => {
      const hand = hands.get(e.pointerId);
      if (!hand) return;
      until[hand.c] = performance.now() + KEEP;
      hands.delete(e.pointerId);
      canvas.style.cursor = '';
    };
    // Without this, a finger on a fader scrolls the page instead. Everywhere else the page scrolls as usual.
    const touch = (e: TouchEvent) => {
      if (under(e.changedTouches[0]) % 3 === 2) e.preventDefault();
    };
    if (playable) {
      canvas.addEventListener('pointerdown', down);
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);
      canvas.addEventListener('touchstart', touch, { passive: false });
    }

    return () => {
      stop();
      size.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', release);
      canvas.removeEventListener('pointercancel', release);
      canvas.removeEventListener('touchstart', touch);
    };
  }, [seed, playable]);

  return (
    <div className={playable ? 'mixer playable' : 'mixer'} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <rect width={W} height={H} fill="#1b1516" />
        {Array.from({ length: STRIPS }, (_, i) => (
          <g key={i} transform={`translate(${i * STRIP} 0)`}>
            <rect x="3" width="74" height={H} fill={i % 2 ? '#262021' : '#2c2526'} />
            {Array.from({ length: LEDS }, (_, s) => (
              <rect key={s} x="26" y={ledAt(s)} width="28" height="7" fill="#3a3132" />
            ))}
            {[0, 1].map((k) => (
              <circle key={k} r="23" cx="40" cy={knobAt(k) + 3} fill="#120d0e" />
            ))}
            <rect x="37" y="310" width="6" height="210" rx="3" fill="#0d090a" />
            {[0, 1, 2, 3, 4, 5].map((m) => (
              <path key={m} d={`M14 ${318 + m * 38}h12M54 ${318 + m * 38}h12`} stroke="#5b5052" strokeWidth="2" />
            ))}
          </g>
        ))}
      </svg>
      {/* Everything that moves */}
      <canvas ref={moving} />
    </div>
  );
}
