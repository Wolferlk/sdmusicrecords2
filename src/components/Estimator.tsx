'use client';

import { useState } from 'react';
import { lkr, makeBill, type Plan } from '@/data/pricing';
import MailForm from './MailForm';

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

export default function Estimator({ plans, mailTo }: { plans: Plan[]; mailTo: string }) {
  const [planId, setPlanId] = useState((plans.find((p) => p.id === 'original') ?? plans[0]).id);
  const [hours, setHours] = useState(1);
  const [qty, setQty] = useState<Record<string, number>>({});

  const plan = plans.find((p) => p.id === planId)!;
  const session = { planId, hours, addOns: qty };
  const bill = makeBill(plans, session)!;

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
              <strong>{lkr(bill.total)}</strong>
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
              {bill.lines.map((b) => (
                <div key={b.id}>
                  <dt>{b.label}</dt>
                  <dd>{lkr(b.amount)}</dd>
                </div>
              ))}
              <div>
                <dt>Estimated total</dt>
                <dd>{lkr(bill.total)}</dd>
              </div>
            </dl>
          </div>
          <MailForm form="booking" session={session} bill={bill} mailTo={mailTo} />
        </div>
      </section>
    </>
  );
}
