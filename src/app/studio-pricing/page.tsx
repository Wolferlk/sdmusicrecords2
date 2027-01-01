import type { Metadata } from 'next';
import Estimator from '@/components/Estimator';

export const metadata: Metadata = {
  title: 'Studio pricing',
  description: 'Recording, cover songs, original songs, karaoke and video production prices in LKR.',
};

export default function PricingPage() {
  return (
    <>
      <section className="band red page-top slim">
        <div className="wrap">
          <h1 className="display big">Studio pricing</h1>
          <p className="lead">Pick a package, add what you need and see your total.</p>
        </div>
      </section>
      <Estimator />
    </>
  );
}
