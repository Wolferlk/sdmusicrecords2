'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { getPlayer } from '@/lib/player';

const CRUISE = 0.9; // radians per second
const PLAYING = 3.5; // a real record: 33 turns a minute

/** The record in the hero. Grab it and spin: the sound waves behind it follow its speed. */
export default function Turntable() {
  const disc = useRef<HTMLDivElement>(null);
  const waves = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = disc.current;
    const canvas = waves.current;
    const ctx = canvas?.getContext('2d');
    if (!el || !canvas || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = -0.3;
    let speed = still ? 0 : CRUISE;
    let phase = 0;
    let drag: { a: number; t: number } | null = null;
    let w = 0;
    let h = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      el.style.transform = `rotate(${angle}rad)`;
      ctx.clearRect(0, 0, w, h);
      const amp = h * (0.05 + Math.min(Math.abs(speed), 14) * 0.012);
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w + 12; x += 12) {
          const u = x / w;
          const env = Math.sin(Math.PI * Math.min(1, u)) ** 0.7 || 0;
          const y =
            h * 0.55 +
            (i - 4) * h * 0.035 +
            env * amp * (Math.sin(u * 9 + phase + i * 0.32) + 0.55 * Math.sin(u * 23 - phase * 1.7 + i * 0.5));
          if (x) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        const light = i % 3 === 1;
        ctx.strokeStyle = light ? 'rgba(255,255,255,.3)' : 'rgba(70,2,6,.5)';
        ctx.lineWidth = light ? 1.5 : 3;
        ctx.stroke();
      }
    };

    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (!drag) {
        const cruise = still ? 0 : getPlayer().status === 'playing' ? PLAYING : CRUISE;
        speed += (cruise - speed) * Math.min(1, dt * 1.1);
        angle += speed * dt;
      } else if (t - drag.t > 80) {
        speed *= 0.8; // held still
      }
      phase += (still ? speed * 0.5 : 0.5 + speed * 0.5) * dt;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    seen.observe(canvas);

    const at = (e: PointerEvent) => {
      // The parent doesn't rotate, so its box gives a steady centre.
      const r = el.parentElement!.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
    };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      drag = { a: at(e), t: performance.now() };
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const a = at(e);
      const t = performance.now();
      let d = a - drag.a;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      angle += d;
      speed = speed * 0.6 + (d / Math.max((t - drag.t) / 1000, 0.008)) * 0.4;
      speed = Math.max(-20, Math.min(20, speed));
      drag = { a, t };
    };
    const up = () => {
      drag = null;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    return () => {
      stop();
      size.disconnect();
      seen.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <>
      <canvas ref={waves} className="waves" aria-hidden="true" />
      <div className="platter" aria-hidden="true">
        <div ref={disc} className="vinyl">
          <Image src="/brand/ball.webp" alt="" width={700} height={700} sizes="260px" loading="eager" draggable={false} />
        </div>
        <div className="vinyl-shine" />
      </div>
    </>
  );
}
