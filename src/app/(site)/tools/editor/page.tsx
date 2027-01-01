import type { Metadata } from 'next';
import Link from 'next/link';
import Editor from '@/components/studio/Editor';

export const metadata: Metadata = { title: 'Online editor', description: 'Record, cut and mix music on many tracks, free in your browser.' };

export default function EditorPage() {
  return (
    <section className="band ink page-top tool-page">
      <div className="wrap">
        <div className="band-head">
          <h1 className="display">Online editor</h1>
          <Link href="/tools/merge">Merge songs</Link>
        </div>
        <Editor />
      </div>
    </section>
  );
}
