'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

/** A made-up waveform. The same seed always gives the same shape. */
function bars(seed: number, count: number) {
  let n = seed * 7919;
  const next = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  let d = '';
  for (let i = 0; i < count; i++) {
    const h = Math.max(8, 84 * (0.5 + 0.35 * Math.sin(i / 4 + seed) + 0.15 * Math.sin(i / 1.7)) * (0.5 + 0.5 * next()));
    d += `M${i * 10 + 2} ${(50 - h / 2).toFixed(1)}h6v${h.toFixed(1)}h-6z`;
  }
  return d;
}

function Clip({ name, seed, count }: { name: string; seed: number; count: number }) {
  return (
    <span className={`nt-clip ${name}`}>
      <svg viewBox={`0 0 ${count * 10} 100`} preserveAspectRatio="none">
        <path d={bars(seed, count)} />
      </svg>
    </span>
  );
}

/** The strip at the foot of the hero */
export function NewToolsStrip() {
  return (
    <aside className="nt-strip" aria-label="New on the site">
      <svg className="nt-run" viewBox="0 0 2400 100" preserveAspectRatio="none" aria-hidden="true">
        {/* Drawn twice, so it can run on without a visible join */}
        <path d={bars(5, 120)} />
        <path d={bars(5, 120)} transform="translate(1200)" />
      </svg>
      <div className="wrap">
        <b className="nt-new">New</b>
        <p>Free music tools, right in your browser</p>
        <Link href="/tools/editor">Online editor</Link>
        <Link href="/tools/merge">Merge songs</Link>
      </div>
    </aside>
  );
}

/** Both tools at work: a song is cut, a beat drops in and a voice is recorded; two songs blend into one. */
export default function NewTools() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    // It starts from the beginning when it comes into view, and rests when it's out of view.
    const seen = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.25 });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <section className="band silver">
      <div className="wrap">
        <div className="band-head">
          <h2 className="display">New: free music tools</h2>
          <Link href="/tools">See the tools</Link>
        </div>
        <div ref={box} className={on ? 'nt-cards on' : 'nt-cards'}>
          <Link href="/tools/editor" className="nt-card nt-editor">
            <span className="nt-scene" aria-hidden="true">
              <span className="nt-lane">
                <Clip name="nt-a" seed={3} count={22} />
                <Clip name="nt-b" seed={4} count={26} />
                <i className="nt-blade" />
              </span>
              <span className="nt-lane">
                <Clip name="nt-beat" seed={9} count={38} />
              </span>
              <span className="nt-lane">
                <i className="nt-rec" />
                <Clip name="nt-voice" seed={6} count={46} />
              </span>
              <i className="nt-head" />
            </span>
            <h3>Online editor</h3>
            <p>Record, cut and mix on as many tracks as you need, with effects and karaoke.</p>
            <span className="btn btn-red">Open the editor</span>
          </Link>
          <Link href="/tools/merge" className="nt-card nt-merge">
            <span className="nt-scene" aria-hidden="true">
              <Clip name="nt-one" seed={2} count={34} />
              <Clip name="nt-two" seed={8} count={34} />
              <i className="nt-seal" />
            </span>
            <h3>Merge songs</h3>
            <p>Blend several songs into one, or stack them to play together.</p>
            <span className="btn btn-light">Merge your songs</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
