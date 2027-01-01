'use client';

import { useState, type FormEvent } from 'react';
import { forms, type FormId } from '@/data/forms';
import { lkr, type Bill, type Session } from '@/data/pricing';

const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

type Props = {
  form: FormId;
  /** Where the email copy goes */
  mailTo: string;
  /** For a booking: what was picked, and what it costs */
  session?: Session;
  bill?: Bill;
};
type State = { is: 'idle' | 'sending' | 'sent' } | { is: 'failed'; why: string; mailto?: string };

/**
 * Saves to the database through /api/forms. When the EmailJS keys are set it also emails a copy.
 * If saving fails, the visitor gets a link that opens the same message in their own email app.
 */
export default function MailForm({ form: id, mailTo, session, bill }: Props) {
  const [state, setState] = useState<State>({ is: 'idle' });
  const { subject, button, fields } = forms[id];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const data = new FormData(el);
    const get = (name: string) => String(data.get(name) ?? '').trim();
    const values = Object.fromEntries(fields.map((f) => [f.name, get(f.name)]));

    const message = [
      bill && [...bill.lines.map((l) => `${l.label}: ${lkr(l.amount)}`), `Estimated total: ${lkr(bill.total)}`].join('\n'),
      fields
        .filter((f) => values[f.name])
        .map((f) => `${f.label}: ${values[f.name]}`)
        .join('\n'),
    ]
      .filter(Boolean)
      .join('\n\n');
    const title = bill ? `${subject}: ${bill.plan}` : subject;
    const mailto = `mailto:${mailTo}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message.replace(/\r?\n/g, '\r\n'))}`;

    setState({ is: 'sending' });
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: id, values, session, website: get('website') }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: '' }));
        setState({ is: 'failed', why: error || 'That didn’t send.', mailto: res.status >= 500 ? mailto : undefined });
        return;
      }
    } catch {
      setState({ is: 'failed', why: 'That didn’t send. Check your connection.', mailto });
      return;
    }
    setState({ is: 'sent' });
    el.reset();

    if (service && template && publicKey) {
      // The message is already saved, so a failed email copy isn't the visitor's problem.
      import('@emailjs/browser')
        .then(({ default: emailjs }) =>
          emailjs.send(service, template, { ...values, to_email: mailTo, subject: title, message }, { publicKey }),
        )
        .catch(() => console.warn('The email copy was not sent.'));
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      {fields.map((f) => {
        const props = {
          id: `${id}-${f.name}`,
          name: f.name,
          required: !f.optional,
          maxLength: f.type === 'textarea' ? 5000 : 300,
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
      <div className="trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <button className="btn btn-red" disabled={state.is === 'sending'}>
          {state.is === 'sending' ? 'Sending…' : button}
        </button>
        <p className="form-note" role="status">
          {state.is === 'sent' && 'Thank you. We have your message.'}
          {state.is === 'failed' && (
            <>
              {state.why}{' '}
              {state.mailto && (
                <>
                  Try again, or <a href={state.mailto}>send it by email</a>.
                </>
              )}
            </>
          )}
        </p>
      </div>
    </form>
  );
}
