export type AddOn = { id: string; label: string; price: number; unit?: string; max?: number };
export type Plan = {
  id: string;
  name: string;
  price: number;
  per?: string;
  popular?: boolean;
  includes: string[];
  addOns: AddOn[];
  advance?: number;
  time?: string;
  notes: string[];
};

const guitars: AddOn = { id: 'guitars', label: 'Live guitars', price: 5000 };
const extraHour: AddOn = {
  id: 'hour',
  label: 'Extra vocal or instrumental recording',
  price: 1500,
  unit: 'hour',
  max: 12,
};
const players = 'For other live instruments, you bring the players and pay for their session.';
const reorder = 'If reordering is required due to your mistake, it costs LKR 1,000 per hour.';

export const plans: Plan[] = [
  {
    id: 'cover',
    name: 'Cover song',
    price: 20000,
    includes: ['Re-arranged music track', 'Professional voice recording', 'Mixing & mastering', 'Digital distribution'],
    addOns: [guitars],
    advance: 10000,
    time: 'second or third week after confirmation',
    notes: [players, reorder],
  },
  {
    id: 'original',
    name: 'Original song',
    price: 45000,
    popular: true,
    includes: ['Music composing', 'Vocal recording (4 hours)', 'Digital mix & mastering'],
    addOns: [guitars, { id: 'melody', label: 'Melody creation', price: 5000 }, extraHour],
    advance: 15000,
    time: 'third or fourth week after confirmation',
    notes: [players, reorder],
  },
  {
    id: 'cover-video',
    name: 'Cover song with video',
    price: 25000,
    includes: [
      'Re-arranged music track',
      'Professional voice recording',
      'Mixing & mastering',
      'Studio video recording & edit',
      'Digital distribution',
    ],
    addOns: [guitars],
    advance: 10000,
    time: 'second or third week after confirmation',
    notes: [players, reorder],
  },
  {
    id: 'recording',
    name: 'Recording',
    price: 1700,
    per: 'hour',
    includes: ['Luxury recording suite', 'Raw audio tracks', 'WeTransfer download link'],
    addOns: [],
    notes: [],
  },
  {
    id: 'karaoke',
    name: 'Karaoke recording',
    price: 3500,
    includes: ['Voice recording (1 hour)', 'Basic mix & mastering', 'WeTransfer download link'],
    addOns: [extraHour, { id: 'video', label: 'Studio video', price: 5000 }],
    notes: [],
  },
  {
    id: 'video',
    name: 'Video production',
    price: 35000,
    popular: true,
    includes: [
      'Custom script writing',
      'One day of filming with a professional crew',
      'Digital video editing',
      'Color grading',
      'Studio setup or location scouting',
    ],
    addOns: [
      { id: 'day', label: 'Extra filming', price: 15000, unit: 'day', max: 7 },
      { id: 'motion', label: 'Motion graphics', price: 5000 },
    ],
    advance: 15000,
    time: '2–3 weeks after confirmation',
    notes: [reorder],
  },
];

export const lkr = (n: number) => `LKR ${n.toLocaleString('en-US')}`;

/** What the visitor picked: hours for hourly packages, and a count for each add-on. */
export type Session = { planId: string; hours: number; addOns: Record<string, number> };
export type Bill = { plan: string; lines: { id: string; label: string; amount: number }[]; total: number };

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
const clamp = (n: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.trunc(Number(n)) || 0));

/** Used by the page and by the server, so a saved booking always has our own prices. */
export function makeBill(plans: Plan[], { planId, hours, addOns }: Session): Bill | null {
  const plan = plans.find((p) => p.id === planId);
  if (!plan) return null;
  const h = clamp(hours, 1, 24);
  const lines = [
    {
      id: 'base',
      label: plan.per ? `${plan.name}, ${count(h, plan.per)}` : plan.name,
      amount: plan.per ? plan.price * h : plan.price,
    },
  ];
  for (const a of plan.addOns) {
    const n = clamp(addOns[a.id], 0, a.max ?? 1);
    if (n) lines.push({ id: a.id, label: a.unit ? `${a.label}, ${count(n, a.unit)}` : a.label, amount: a.price * n });
  }
  return { plan: plan.name, lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}
