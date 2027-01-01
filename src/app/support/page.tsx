import type { Metadata } from 'next';
import Platforms from '@/components/Platforms';

export const metadata: Metadata = {
  title: 'Earn from your music',
  description: 'How Facebook, YouTube, Instagram and Spotify pay, and what each one requires.',
};

export default function SupportPage() {
  return (
    <section className="band silver page-top tall">
      <div className="wrap">
        <h1 className="display big">Earn from your music</h1>
        <Platforms />
        <p className="fine">
          Platforms change these rules and rates often. Check each one’s own policy page before you plan around them.
        </p>
      </div>
    </section>
  );
}
