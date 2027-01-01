import type { Metadata } from 'next';
import ReleaseGrid from '@/components/ReleaseGrid';

export const metadata: Metadata = {
  title: 'Releases',
  description: 'The latest singles from SD Music Records.',
};

export default function ReleasesPage() {
  return (
    <section className="band silver page-top">
      <div className="wrap">
        <h1 className="display big">Latest releases</h1>
        <ReleaseGrid />
      </div>
    </section>
  );
}
