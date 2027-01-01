'use client';

import { useState } from 'react';
import { site } from '@/data/site';

type Item = { id: string; name: string; per?: string };

/**
 * The package list with its prices blurred. Pressing one shows our WhatsApp numbers.
 * The blurred figure is a stand-in: the real price is never sent to this list.
 */
export default function PriceAsk({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="price-list">
      {items.map(({ id, name, per }) => {
        const on = open === id;
        const text = encodeURIComponent(`Hi SD Music Records, what is the price for: ${name}?`);
        return (
          <li key={id}>
            <span>{name}</span>
            <button
              type="button"
              className="price-ask"
              aria-expanded={on}
              aria-controls={`ask-${id}`}
              aria-label={`Ask the price of ${name} on WhatsApp`}
              title="Ask for the price on WhatsApp"
              onClick={() => setOpen(on ? null : id)}
            >
              <b aria-hidden="true">LKR 00,000</b>
              {per && <small> per {per}</small>}
            </button>
            <p id={`ask-${id}`} className="price-numbers" hidden={!on}>
              WhatsApp us for the price:
              {site.whatsapp.map((n) => (
                <a key={n} href={`https://wa.me/${n.replace(/\D/g, '')}?text=${text}`} target="_blank" rel="noopener noreferrer">
                  {n}
                </a>
              ))}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
