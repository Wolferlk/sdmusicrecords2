import { site } from '@/data/site';
import MailForm from './MailForm';

export default function Contact() {
  return (
    <section id="contact" className="band silver">
      <div className="wrap split">
        <div>
          <h2 className="display">Get in touch</h2>
          <p className="lead">Interested in collaborating or learning more about us? Reach out.</p>
          <dl className="facts">
            <div>
              <dt>Visit</dt>
              <dd>
                {site.address.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </dd>
            </div>
            <div>
              <dt>Call</dt>
              <dd>
                <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
          </dl>
        </div>
        <MailForm
          id="contact"
          subject="Message from the website"
          button="Send message"
          fields={[
            { name: 'from_name', label: 'Your name', half: true, autoComplete: 'name' },
            { name: 'from_email', label: 'Your email', type: 'email', half: true, autoComplete: 'email' },
            { name: 'text', label: 'Your message', type: 'textarea' },
          ]}
        />
      </div>
    </section>
  );
}
