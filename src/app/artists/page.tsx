import type { Metadata } from 'next';
import ArtistGrid from '@/components/ArtistGrid';

export const metadata: Metadata = {
  title: 'Artists',
  description: 'Meet the artists of SD Music Records.',
};

export default function ArtistsPage() {
  return (
    <section className="band ink page-top">
      <div className="wrap">
        <h1 className="display big">Our artists</h1>
        <ArtistGrid />
      </div>
    </section>
  );
}
