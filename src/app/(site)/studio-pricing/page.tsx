import type { Metadata } from 'next';
import Estimator from '@/components/Estimator';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Studio pricing',
  description: 'Recording, cover songs, original songs, karaoke and video production prices in LKR.',
};

export default async function PricingPage() {
  const { plans, site } = await getContent();
  return (
    <>
      <section className="band red page-top slim">
        <div className="wrap">
          <h1 className="display big">Studio pricing</h1>
          <p className="lead">Pick a package, add what you need and see your total.</p>
        </div>
      </section>
      <Estimator plans={plans} mailTo={site.formsTo} />
    </>
  );
}
