'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition, type FormEvent } from 'react';
import { readVideo } from '@/app/admin/actions';
import { parts, siteFields, type Field, type Item, type ListPart } from '@/lib/admin/schema';
import PictureField from './PictureField';

type Option = { id: string; name: string };
type Props = {
  /** Which form. Its fields are looked up here, because their rules can't be sent from the server. */
  part: ListPart | 'site';
  /** The saved item, or {} for a new one */
  item: Item;
  options: { artists: Option[]; releases: Option[] };
  save: (raw: unknown) => Promise<{ error?: string }>;
  /** Where to go after saving. Leave out to stay. */
  back?: string;
  button: string;
};

// While typing, a list is kept as text with one item per line.
const open = (fields: Field[], item: Item): Item =>
  Object.fromEntries(
    fields.map((f) => {
      const v = item[f.name];
      if (f.type === 'lines') return [f.name, ((v as string[]) ?? []).join('\n')];
      if (f.type === 'rows') return [f.name, ((v as Item[]) ?? []).map((r) => open(f.fields!, r))];
      if (f.type === 'picks' || f.type === 'images') return [f.name, v ?? []];
      return [f.name, v ?? (f.type === 'check' ? false : '')];
    }),
  );
const close = (fields: Field[], draft: Item): Item =>
  Object.fromEntries(
    fields.map((f) => {
      const v = draft[f.name];
      if (f.type === 'lines') return [f.name, (v as string).split('\n')];
      if (f.type === 'rows') return [f.name, (v as Item[]).map((r) => close(f.fields!, r))];
      return [f.name, v];
    }),
  );

export default function ItemForm({ part, item, options, save, back, button }: Props) {
  const router = useRouter();
  const fields = part === 'site' ? siteFields : parts[part].fields;
  const [draft, setDraft] = useState(() => open(fields, item));
  const [changed, setChanged] = useState(false);
  const [note, setNote] = useState<{ error?: string; ok?: string }>({});
  const [saving, startSaving] = useTransition();

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  const set = (patch: Item) => {
    setDraft((d) => ({ ...d, ...patch }));
    setChanged(true);
    setNote({});
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    startSaving(async () => {
      let result: { error?: string };
      try {
        result = await save(close(fields, draft));
      } catch {
        result = { error: 'That didn’t save. Check your connection and try again.' };
      }
      if (result.error) return setNote(result);
      setChanged(false);
      if (back) router.push(back);
      else setNote({ ok: 'Saved. It’s on the website now.' });
    });
  }

  return (
    <form className="form a-form" onSubmit={submit}>
      {fields.map((f) => (
        <Input key={f.name} field={f} value={draft[f.name]} options={options} self={item.id as string} set={(v) => set({ [f.name]: v })} fill={set} />
      ))}
      <div className="a-save">
        <button className="btn btn-red" disabled={saving}>
          {saving ? 'Saving…' : button}
        </button>
        <p role="status" className={note.error ? 'a-error' : undefined}>
          {note.error ?? note.ok}
        </p>
      </div>
    </form>
  );
}

type InputProps = {
  field: Field;
  value: unknown;
  options: Props['options'];
  /** The id of the item itself, which can't be picked */
  self?: string;
  /** Different for each row, so every label belongs to one input */
  prefix?: string;
  set: (v: unknown) => void;
  fill?: (patch: Item) => void;
};

function Input({ field: f, value, options, self, prefix = 'f', set, fill }: InputProps) {
  const id = `${prefix}-${f.name}`;
  const box = f.half ? 'field half' : 'field';
  const label = (
    <label htmlFor={id}>
      {f.label}
      {!f.required && <span> (optional)</span>}
    </label>
  );

  if (f.type === 'key') return null;
  if (f.type === 'image' || f.type === 'images') return <PictureField field={f} value={value as string | string[]} set={set} />;
  if (f.type === 'rows') return <Rows field={f} rows={value as Item[]} options={options} set={set} />;
  if (f.type === 'check') {
    return (
      <div className={box}>
        <label className="a-check">
          <input type="checkbox" role="switch" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} />
          {f.label}
        </label>
      </div>
    );
  }
  if (f.type === 'picks') {
    const on = value as string[];
    return (
      <fieldset className="field">
        <legend>{f.label}</legend>
        {f.hint && <p className="a-hint">{f.hint}</p>}
        <div className="a-picks">
          {options[f.from!].map((o) => (
            <label key={o.id}>
              <input
                type="checkbox"
                checked={on.includes(o.id)}
                onChange={(e) => set(e.target.checked ? [...on, o.id] : on.filter((x) => x !== o.id))}
              />
              {o.name}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (f.type === 'pick') {
    const list = f.from ? options[f.from].filter((o) => o.id !== self) : f.options!.map((o) => ({ id: o, name: o }));
    return (
      <div className={box}>
        {label}
        <select id={id} value={value as string} required={f.required} onChange={(e) => set(e.target.value)}>
          <option value="">{f.hint ?? 'Choose'}</option>
          {list.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>
    );
  }
  const props = {
    id,
    value: value as string,
    required: f.required,
    placeholder: f.hint,
    onChange: (e: { target: { value: string } }) => set(e.target.value),
  };
  if (f.type === 'area' || f.type === 'lines') {
    const rows = Math.min(14, Math.max(3, props.value.split('\n').length + 1));
    return (
      <div className={box}>
        {label}
        <textarea rows={rows} {...props} />
      </div>
    );
  }
  const type = { number: 'number', date: 'date', link: 'url', email: 'email' }[f.type as string] ?? 'text';
  return (
    <div className={box}>
      {label}
      <input type={type} {...props} min={f.min} max={f.max} step={f.type === 'number' ? (f.whole ? 1 : 'any') : undefined} />
      {f.name === 'id' && fill && <FromYoutube link={props.value} fill={fill} />}
    </div>
  );
}

/** Fills in the title, artist, date and length from the video. */
function FromYoutube({ link, fill }: { link: string; fill: (patch: Item) => void }) {
  const [note, setNote] = useState('');
  const [busy, start] = useTransition();
  const look = () =>
    start(async () => {
      setNote('');
      const v = await readVideo(link).catch(() => ({ error: 'That didn’t work. Check your connection.' }));
      if ('error' in v) return setNote(v.error);
      fill({ title: v.title, artist: v.channel, ...(v.date && { date: v.date }), ...(v.seconds && { seconds: v.seconds }) });
      setNote(v.seconds && v.date ? 'Filled in. Please tidy up the title and artist.' : 'Filled in. Please add the date and the length yourself.');
    });
  return (
    <div className="a-fill">
      <button type="button" className="btn btn-line" disabled={busy || !link} onClick={look}>
        {busy ? 'Looking…' : 'Fill in from YouTube'}
      </button>
      <p role="status">{note}</p>
    </div>
  );
}

function Rows({ field: f, rows, options, set }: { field: Field; rows: Item[]; options: Props['options']; set: (v: unknown) => void }) {
  return (
    <fieldset className="field a-rows">
      <legend>{f.label}</legend>
      {rows.map((row, i) => (
        <div key={i} className="a-row">
          {f.fields!.map((sub) => (
            <Input
              key={sub.name}
              prefix={`${f.name}-${i}`}
              field={sub}
              value={row[sub.name]}
              options={options}
              set={(v) => set(rows.with(i, { ...row, [sub.name]: v }))}
            />
          ))}
          <button type="button" className="a-link" aria-label={`Remove row ${i + 1} from ${f.label}`} onClick={() => set(rows.filter((_, n) => n !== i))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-line a-small" onClick={() => set([...rows, open(f.fields!, {})])}>
        Add a row
      </button>
    </fieldset>
  );
}
