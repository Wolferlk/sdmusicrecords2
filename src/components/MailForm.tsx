'use client';

import { useState, type FormEvent } from 'react';
import { site } from '@/data/site';

export type Field = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea';
  hint?: string;
  optional?: boolean;
  half?: boolean;
  autoComplete?: string;
};

const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

/**
 * Sends through EmailJS when its keys are set (see .env.example).
 * Without them it opens the visitor's own email app with everything filled in.
 */
export default function MailForm({
  id,
  subject,
  fields,
  button,
  extra,
}: {
  id: string;
  subject: string;
  fields: Field[];
  button: string;
  /** Added to the top of the message, e.g. the chosen package. */
  extra?: string;
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'opened' | 'failed'>('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(fields.map((f) => [f.name, String(data.get(f.name) ?? '').trim()]));
    const lines = fields.filter((f) => values[f.name]).map((f) => `${f.label}: ${values[f.name]}`);
    const body = [extra, lines.join('\n')].filter(Boolean).join('\n\n');

    if (!service || !template || !publicKey) {
      const text = encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
      window.location.href = `mailto:${site.formsTo}?subject=${encodeURIComponent(subject)}&body=${text}`;
      setState('opened');
      return;
    }
    setState('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        service,
        template,
        { ...values, to_email: site.formsTo, subject, message: body },
        { publicKey },
      );
      setState('sent');
      form.reset();
    } catch {
      setState('failed');
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {fields.map((f) => {
        const props = {
          id: `${id}-${f.name}`,
          name: f.name,
          required: !f.optional,
          placeholder: f.hint,
          autoComplete: f.autoComplete,
        };
        return (
          <div key={f.name} className={f.half ? 'field half' : 'field'}>
            <label htmlFor={props.id}>
              {f.label}
              {f.optional && <span> (optional)</span>}
            </label>
            {f.type === 'textarea' ? <textarea rows={4} {...props} /> : <input type={f.type ?? 'text'} {...props} />}
          </div>
        );
      })}
      <div className="field">
        <button className="btn btn-red" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : button}
        </button>
        <p className="form-note" role="status">
          {state === 'idle' && !publicKey && 'This opens your email app with the message ready to send.'}
          {state === 'opened' && (
            <>
              Your email app should now be open. Press send there to finish. Nothing opened? Write to{' '}
              <a href={`mailto:${site.formsTo}`}>{site.formsTo}</a>.
            </>
          )}
          {state === 'sent' && 'Sent. We’ll get back to you by email.'}
          {state === 'failed' && (
            <>
              That didn’t send. Please try again, or write to <a href={`mailto:${site.formsTo}`}>{site.formsTo}</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
