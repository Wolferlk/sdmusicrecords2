import type { Metadata } from 'next';
import Link from 'next/link';
import Merger from '@/components/studio/Merger';

export const metadata: Metadata = { title: 'Merge songs', description: 'Blend several songs into one, or play them together, free in your browser.' };

export default function MergerPage() {
  return (
    <section className="band ink page-top tool-page">
      <div className="wrap">
        <div className="band-head">
          <h1 className="display">Merge songs</h1>
          <Link href="/tools/editor">Online editor</Link>
        </div>
        <Merger />
      </div>
    </section>
  );
}
