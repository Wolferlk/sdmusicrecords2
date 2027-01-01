import type { Metadata } from 'next';
import ReleaseGrid from '@/components/ReleaseGrid';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Releases',
  description: 'Every song from SD Music Records: originals, covers and remixes.',
};

export default async function ReleasesPage() {
  const { artists, releases } = await getContent();
  return (
    <section className="band silver page-top">
      <div className="wrap">
        <h1 className="display big">Releases</h1>
        <ReleaseGrid releases={releases} artists={artists} />
      </div>
    </section>
  );
}
