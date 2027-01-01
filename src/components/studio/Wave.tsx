'use client';

import { useEffect, useRef } from 'react';
import { PEAKS, recording } from '@/lib/studio/library';

const PIECE = 1000;
type Props = { audio: string; offset: number; duration: number; pixels: number; color: string; reverse?: boolean };

/** One piece of a waveform. Long clips use several, because a canvas can only be so wide. */
function Piece({ audio, offset, duration, pixels, color, reverse, from, width }: Props & { from: number; width: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const r = recording(audio);
    const g = canvas?.getContext('2d');
    if (!canvas || !r || !g) return;
    const { height } = canvas;
    g.clearRect(0, 0, width, height);
    g.fillStyle = color;
    const perPixel = duration / pixels;
    for (let x = 0; x < width; x++) {
      const t = offset + (from + x) * perPixel;
      const a = (reverse ? r.buffer.duration - t - perPixel : t) * PEAKS;
      let top = 0;
      for (let i = Math.max(0, Math.floor(a)); i <= Math.min(r.peaks.length - 1, Math.floor(a + perPixel * PEAKS)); i++) top = Math.max(top, r.peaks[i]);
      const h = Math.max(1, Math.min(1, top) * height);
      g.fillRect(x, (height - h) / 2, 1, h);
    }
  }, [audio, offset, duration, pixels, color, reverse, from, width]);
  return <canvas ref={ref} width={width} height={72} style={{ width: `${(width / pixels) * 100}%` }} />;
}

export default function Wave(props: Props) {
  const pixels = Math.max(1, Math.round(props.pixels));
  return (
    <span className="wave" aria-hidden="true">
      {Array.from({ length: Math.ceil(pixels / PIECE) }, (_, i) => (
        <Piece key={i} {...props} pixels={pixels} from={i * PIECE} width={Math.min(PIECE, pixels - i * PIECE)} />
      ))}
    </span>
  );
}
