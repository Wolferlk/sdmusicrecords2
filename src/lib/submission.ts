import { forms, type FormId } from '@/data/forms';
import { makeBill, type Bill, type Plan } from '@/data/pricing';

export type Submission = {
  form: FormId;
  values: Record<string, string>;
  booking?: Bill;
  status: 'new';
  createdAt: Date;
};

type Result = { doc: Submission } | { error: string };
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Keeps only the known fields, as plain text, and checks each one. */
export function readSubmission(input: unknown, plans: Plan[]): Result {
  if (!isObject(input) || typeof input.form !== 'string' || !Object.hasOwn(forms, input.form) || !isObject(input.values))
    return { error: 'This form isn’t recognised.' };
  const form = input.form as FormId;

  const values: Record<string, string> = {};
  for (const f of forms[form].fields) {
    const raw = input.values[f.name];
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (!value) {
      if (f.optional) continue;
      return { error: `Please fill in “${f.label}”.` };
    }
    const max = f.type === 'textarea' ? 5000 : 300;
    if (value.length > max) return { error: `“${f.label}” is too long. Please keep it under ${max} characters.` };
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { error: 'Please check the email address.' };
    if (f.type === 'url' && !/^https?:\/\/\S+\.\S+$/i.test(value))
      return { error: `“${f.label}” needs to be a web link that starts with https://.` };
    values[f.name] = value;
  }

  const doc: Submission = { form, values, status: 'new', createdAt: new Date() };
  if (form === 'booking') {
    const s = input.session;
    const bill =
      isObject(s) && typeof s.planId === 'string'
        ? makeBill(plans, {
            planId: s.planId,
            hours: Number(s.hours),
            addOns: isObject(s.addOns) ? (s.addOns as Record<string, number>) : {},
          })
        : null;
    if (!bill) return { error: 'Please pick a package first.' };
    doc.booking = bill;
  }
  return { doc };
}
