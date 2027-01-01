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
          <MailForm
            id="demo"
            subject="Demo submission"
            button="Submit demo"
            fields={[
              { name: 'from_name', label: 'Name', half: true, autoComplete: 'name' },
              { name: 'from_email', label: 'Email', type: 'email', half: true, autoComplete: 'email' },
              { name: 'genre', label: 'Genre' },
              { name: 'demo_link', label: 'Demo link', type: 'url', hint: 'https:// SoundCloud, Dropbox or Google Drive' },
              { name: 'social_links', label: 'Social media links', hint: 'Instagram, YouTube, SoundCloud', optional: true },
              {
                name: 'about',
                label: 'Message',
                type: 'textarea',
                hint: 'Tell us about yourself and your music',
                optional: true,
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
