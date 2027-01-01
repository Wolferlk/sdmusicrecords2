import type { Metadata } from 'next';
import MailForm from '@/components/MailForm';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Join our label',
  description: 'Apply to join SD Music Records.',
};

export default async function JoinPage() {
  const { site } = await getContent();
  return (
    <section className="band deep page-top tall">
      <div className="wrap split">
        <div>
          <h1 className="display big">Join our label</h1>
          <p className="lead">Take your music career to the next level with SD Music Records.</p>
        </div>
        <div className="card">
          <MailForm form="join" mailTo={site.formsTo} />
        </div>
      </div>
    </section>
  );
}
