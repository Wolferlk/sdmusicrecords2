import type { Metadata } from 'next';
import ArtistGrid from '@/components/ArtistGrid';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Artists',
  description: 'Meet the artists of SD Music Records.',
};

export default async function ArtistsPage() {
  const { artists } = await getContent();
  return (
    <section className="band ink page-top">
      <div className="wrap">
        <h1 className="display big">Our artists</h1>
        <ArtistGrid artists={artists} />
      </div>
    </section>
  );
}
