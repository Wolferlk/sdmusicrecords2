import type { Metadata } from 'next';
import MailForm from '@/components/MailForm';

export const metadata: Metadata = {
  title: 'Join our label',
  description: 'Apply to join SD Music Records.',
};

export default function JoinPage() {
  return (
    <section className="band deep page-top tall">
      <div className="wrap split">
        <div>
          <h1 className="display big">Join our label</h1>
          <p className="lead">Take your music career to the next level with SD Music Records.</p>
        </div>
        <div className="card">
          <MailForm
            id="join"
            subject="Label application"
            button="Submit application"
            fields={[
              { name: 'artist_name', label: 'Artist or band name', half: true },
              { name: 'real_name', label: 'Real name', half: true, autoComplete: 'name' },
              { name: 'email', label: 'Email', type: 'email', half: true, autoComplete: 'email' },
              { name: 'phone', label: 'Phone', type: 'tel', half: true, autoComplete: 'tel' },
              { name: 'genre', label: 'Genre', half: true },
              { name: 'location', label: 'Location', half: true },
              {
                name: 'experience',
                label: 'Music experience',
                type: 'textarea',
                hint: 'Your musical background and achievements',
              },
              { name: 'portfolio', label: 'Music links', hint: 'Your music, videos or press coverage' },
              { name: 'social_links', label: 'Social media links', hint: 'Instagram, YouTube, SoundCloud', optional: true },
              {
                name: 'goals',
                label: 'Career goals',
                type: 'textarea',
                hint: 'What are you aiming for, and how can we help?',
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
