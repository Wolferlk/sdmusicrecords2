'use client';

import { useState, useTransition } from 'react';

type Props = {
  act: () => Promise<{ error?: string }>;
  /** Asked before doing something that removes or replaces */
  ask?: string;
  label?: string;
  disabled?: boolean;
  children: React.ReactNode;
};

/** A small button that does one thing on the server and shows a message if it fails. */
export default function ActButton({ act, ask, label, disabled, children }: Props) {
  const [error, setError] = useState('');
  const [busy, start] = useTransition();
  return (
    <>
      <button
        type="button"
        className="a-link"
        aria-label={label}
        disabled={disabled || busy}
        onClick={() => {
          if (ask && !window.confirm(ask)) return;
          setError('');
          start(async () => {
            const result = await act().catch(() => ({ error: 'That didn’t work. Check your connection.' }));
            if (result?.error) setError(result.error);
          });
        }}
      >
        {children}
      </button>
      {error && (
        <span role="alert" className="a-error">
          {error}
        </span>
      )}
    </>
  );
}
