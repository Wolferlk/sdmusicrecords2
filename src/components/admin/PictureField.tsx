'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Field } from '@/lib/admin/schema';

const SIDE = 1600;

/** Makes the picture smaller here, so it uploads fast and the page stays light. */
async function shrink(file: File) {
  const pic = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(pic.width, pic.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pic.width * scale);
  canvas.height = Math.round(pic.height * scale);
  canvas.getContext('2d')!.drawImage(pic, 0, 0, canvas.width, canvas.height);
  pic.close();
  // A browser that can't write WebP gives a PNG instead, which keeps see-through parts as well.
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.86));
  if (!blob) throw new Error('No picture');
  return blob;
}

async function upload(file: File): Promise<string> {
  let blob: Blob;
  try {
    blob = await shrink(file);
  } catch {
    throw new Error('This file can’t be read as a picture. Please use a JPG, PNG or WebP.');
  }
  const res = await fetch('/api/admin/images', { method: 'POST', headers: { 'content-type': blob.type }, body: blob }).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(body?.error ?? 'The picture didn’t upload. Please try again.');
  return body.src;
}

export default function PictureField({ field: f, value, set }: { field: Field; value: string | string[]; set: (v: unknown) => void }) {
  const many = f.type === 'images';
  const list = many ? (value as string[]) : value ? [value as string] : [];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function add(files: File[]) {
    setBusy(true);
    setError('');
    const added: string[] = [];
    try {
      for (const file of files) added.push(await upload(file));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
    if (added.length) set(many ? [...list, ...added] : added[0]);
  }

  return (
    <fieldset className="field">
      <legend>
        {f.label}
        {(!f.required || many) && <span> (optional)</span>}
      </legend>
      {f.hint && <p className="a-hint">{f.hint}</p>}
      <div className="a-pics">
        {list.map((src) => (
          <div key={src}>
            <Image src={src} alt="" width={320} height={320} sizes="160px" />
            <button type="button" className="a-link" onClick={() => set(many ? list.filter((x) => x !== src) : '')}>
              Remove
            </button>
          </div>
        ))}
        <label className="a-drop">
          <input
            type="file"
            accept="image/*"
            multiple={many}
            disabled={busy}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = ''; // so the same file can be picked again
              if (files.length) add(files);
            }}
          />
          {busy ? 'Uploading…' : many ? 'Add photos' : list.length ? 'Replace picture' : 'Choose a picture'}
        </label>
      </div>
      <p role="status" className="a-error">
        {error}
      </p>
    </fieldset>
  );
}
