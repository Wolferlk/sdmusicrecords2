'use client';

import { useActionState } from 'react';

type Props = {
  act: (before: { error?: string }, form: FormData) => Promise<{ error?: string }>;
  fields: { name: string; label: string; type: 'email' | 'password'; autoComplete: string; hint?: string }[];
  button: string;
};

/** Signing in and changing the password */
export default function AccountForm({ act, fields, button }: Props) {
  const [state, send, busy] = useActionState(act, {});
  return (
    <form className="form" action={send}>
      {fields.map((f) => (
        <div key={f.name} className="field">
          <label htmlFor={f.name}>{f.label}</label>
          <input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required maxLength={200} />
          {f.hint && <p className="a-hint">{f.hint}</p>}
        </div>
      ))}
      <div className="field">
        <button className="btn btn-red" disabled={busy}>
          {busy ? 'One moment…' : button}
        </button>
        <p role="alert" className="form-note a-error">
          {state.error}
        </p>
      </div>
    </form>
  );
}
