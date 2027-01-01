import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Music tools',
  description: 'A free online audio editor and a tool to merge songs, from SD Music Records.',
};

/** Little pictures of what each tool does: clips on tracks, and two songs blending */
const clips = [
  [4, 42, 0], [50, 30, 0], [14, 58, 1], [0, 22, 2], [30, 26, 2], [62, 34, 2],
];

export default function ToolsPage() {
  return (
    <>
      <section className="band red page-top">
        <div className="wrap">
          <h1 className="display big">Make music in your browser</h1>
          <p className="lead">Two free tools from our studio. Your uploads and recordings stay on your own device.</p>
        </div>
      </section>
      <section className="doors tool-doors">
        <Link href="/tools/editor" className="door door-ink">
          <span className="pic pic-clips" aria-hidden="true">
            {clips.map(([x, w, row], i) => (
              <i key={i} style={{ left: `${x}%`, width: `${w}%`, top: `${row * 34}%` }} />
            ))}
          </span>
          <h2>Online editor</h2>
          <p>Record, cut and mix on as many tracks as you need, with effects and karaoke.</p>
        </Link>
        <Link href="/tools/merge" className="door door-deep">
          <span className="pic pic-blend" aria-hidden="true">
            <i />
            <i />
          </span>
          <h2>Merge songs</h2>
          <p>Blend several songs into one, or stack them to play together.</p>
        </Link>
      </section>
    </>
  );
}
