export type Field = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea';
  hint?: string;
  optional?: boolean;
  half?: boolean;
  autoComplete?: string;
};
export type Form = { subject: string; button: string; fields: Field[] };
export type FormId = 'contact' | 'demo' | 'join' | 'booking';

const social: Field = {
  name: 'social_links',
  label: 'Social media links',
  hint: 'Instagram, YouTube, SoundCloud',
  optional: true,
};

/** The pages show these fields, and the server accepts only these. */
export const forms: Record<FormId, Form> = {
  contact: {
    subject: 'Message from the website',
    button: 'Send message',
    fields: [
      { name: 'name', label: 'Your name', half: true, autoComplete: 'name' },
      { name: 'email', label: 'Your email', type: 'email', half: true, autoComplete: 'email' },
      { name: 'message', label: 'Your message', type: 'textarea' },
    ],
  },
  demo: {
    subject: 'Demo submission',
    button: 'Submit demo',
    fields: [
      { name: 'name', label: 'Name', half: true, autoComplete: 'name' },
      { name: 'email', label: 'Email', type: 'email', half: true, autoComplete: 'email' },
      { name: 'genre', label: 'Genre' },
      { name: 'demo_link', label: 'Demo link', type: 'url', hint: 'https:// SoundCloud, Dropbox or Google Drive' },
      social,
      {
        name: 'message',
        label: 'Message',
        type: 'textarea',
        hint: 'Tell us about yourself and your music',
        optional: true,
      },
    ],
  },
  join: {
    subject: 'Label application',
    button: 'Submit application',
    fields: [
      { name: 'artist_name', label: 'Artist or band name', half: true },
      { name: 'name', label: 'Real name', half: true, autoComplete: 'name' },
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
      social,
      { name: 'goals', label: 'Career goals', type: 'textarea', hint: 'What are you aiming for, and how can we help?' },
    ],
  },
  booking: {
    subject: 'Studio booking',
    button: 'Send booking request',
    fields: [
      { name: 'name', label: 'Name', half: true, autoComplete: 'name' },
      { name: 'phone', label: 'Phone', type: 'tel', half: true, autoComplete: 'tel' },
      { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
      { name: 'preferred_dates', label: 'Preferred dates', hint: 'For example, any weekend in March' },
      { name: 'message', label: 'About the song or video', type: 'textarea', optional: true },
    ],
  },
};
