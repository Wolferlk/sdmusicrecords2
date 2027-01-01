import type { Metadata } from 'next';
import MailForm from '@/components/MailForm';

export const metadata: Metadata = {
  title: 'Submit your demo',
  description: 'Send your demo to SD Music Records.',
};

export default function DemoPage() {
  return (
    <section className="band red page-top tall">
      <div className="wrap split">
        <div>
          <h1 className="display big">Submit your demo</h1>
          <p className="lead">Let us hear your music and start your journey with SD Music Records.</p>
        </div>
        <div className="card">
          <MailForm form="demo" />
        </div>
      </div>
    </section>
  );
}
