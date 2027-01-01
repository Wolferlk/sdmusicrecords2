'use client';

import { useState } from 'react';
import { lkr, plans, type AddOn } from '@/data/pricing';
import MailForm from './MailForm';

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <span className="stepper">
      <button type="button" aria-label={`Less: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output aria-label={label}>{value}</output>
      <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </span>
  );
}

export default function Estimator() {
  const [planId, setPlanId] = useState('original');
  const [hours, setHours] = useState(1);
  const [qty, setQty] = useState<Record<string, number>>({});

  const plan = plans.find((p) => p.id === planId)!;
  const addLabel = (a: AddOn) => (a.unit ? `${a.label}, ${count(qty[a.id], a.unit)}` : a.label);
  const bill = [
    {
      id: 'base',
      label: plan.per ? `${plan.name}, ${count(hours, plan.per)}` : plan.name,
      amount: plan.per ? plan.price * hours : plan.price,
    },
    ...plan.addOns
      .filter((a) => qty[a.id])
      .map((a) => ({ id: a.id, label: addLabel(a), amount: a.price * qty[a.id] })),
  ];
  const total = bill.reduce((sum, b) => sum + b.amount, 0);
  const summary = [...bill.map((b) => `${b.label}: ${lkr(b.amount)}`), `Estimated total: ${lkr(total)}`].join('\n');

  return (
    <>
      <section className="band silver">
        <div className="wrap desk">
          <fieldset className="plans">
            <legend>Pick a package</legend>
            {plans.map((p) => (
              <label key={p.id} className="plan">
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={p.id === planId}
                  onChange={() => {
                    setPlanId(p.id);
                    setQty({});
                  }}
                />
                <span className="plan-name">
                  {p.name}
                  {p.popular && <em>Popular</em>}
                </span>
                <span className="plan-price">
                  {lkr(p.price)}
                  {p.per && <small> per {p.per}</small>}
                </span>
              </label>
            ))}
          </fieldset>

          <div className="channel">
            <h2>{plan.name}</h2>
            <ul className="ticks">
              {plan.includes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            {plan.per && (
              <div className="addon">
                <span>Recording hours</span>
                <Stepper label="recording hours" value={hours} min={1} max={24} onChange={setHours} />
              </div>
            )}
            {plan.addOns.length > 0 && <h3>Add to it</h3>}
            {plan.addOns.map((a) => (
              <div key={a.id} className="addon">
                {a.unit ? (
                  <>
                    <span>
                      {a.label}
                      <small>
                        {lkr(a.price)} per {a.unit}
                      </small>
                    </span>
                    <Stepper
                      label={a.label}
                      value={qty[a.id] ?? 0}
                      min={0}
                      max={a.max ?? 10}
                      onChange={(n) => setQty({ ...qty, [a.id]: n })}
                    />
                  </>
                ) : (
                  <label>
                    <span>
                      {a.label}
                      <small>{lkr(a.price)}</small>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={Boolean(qty[a.id])}
                      onChange={(e) => setQty({ ...qty, [a.id]: e.target.checked ? 1 : 0 })}
                    />
                  </label>
                )}
              </div>
            ))}
            <div className="total" aria-live="polite">
              <span>Estimated total</span>
              <strong>{lkr(total)}</strong>
            </div>
            {(plan.advance || plan.notes.length > 0) && (
              <ul className="terms">
                {plan.advance && <li>{lkr(plan.advance)} advance confirms your booking. It is never refunded.</li>}
                {plan.time && <li>Production time: {plan.time}.</li>}
                {plan.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
            <a href="#book" className="btn btn-light">
              Book this session
            </a>
          </div>
        </div>
      </section>

      <section id="book" className="band ink">
        <div className="wrap split">
          <div>
            <h2 className="display">Book it</h2>
            <p className="lead">Your request goes to the studio with this package.</p>
            <dl className="bill">
              {bill.map((b) => (
                <div key={b.id}>
                  <dt>{b.label}</dt>
                  <dd>{lkr(b.amount)}</dd>
                </div>
              ))}
              <div>
                <dt>Estimated total</dt>
                <dd>{lkr(total)}</dd>
              </div>
            </dl>
          </div>
          <MailForm
            id="book"
            subject={`Studio booking: ${plan.name}`}
            extra={summary}
            button="Send booking request"
            fields={[
              { name: 'from_name', label: 'Name', half: true, autoComplete: 'name' },
              { name: 'phone', label: 'Phone', type: 'tel', half: true, autoComplete: 'tel' },
              { name: 'from_email', label: 'Email', type: 'email', autoComplete: 'email' },
              { name: 'preferred_date', label: 'Preferred dates', hint: 'For example, any weekend in March' },
              { name: 'notes', label: 'About the song or video', type: 'textarea', optional: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}
