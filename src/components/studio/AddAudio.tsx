'use client';

import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { fromFile, fromLink } from '@/lib/studio/import';
import type { Recording } from '@/lib/studio/library';
import type { FoundAudio } from '@/lib/studio/links';

type Props = {
  onAdd: (r: Recording) => void;
  /** Keep the files for the next visit */
  save: boolean;
  disabled?: boolean;
  /** Bigger, for when there is nothing else on the page yet */
  first?: boolean;
  children?: ReactNode;
};

/** Brings in audio: files from the computer, dropped files, or a link. From a video only the sound is used. */
export default function AddAudio({ onAdd, save, disabled, first, children }: Props) {
  const files = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState<{ text: string; owner?: string }[]>([]);
  const [found, setFound] = useState<FoundAudio[]>([]);
  const [over, setOver] = useState(false);
  const off = disabled || Boolean(busy);

  async function take(jobs: { name: string; run: () => Promise<Recording | FoundAudio[]> }[]) {
    setErrors([]);
    const bad: typeof errors = [];
    for (const job of jobs) {
      setBusy(`Adding ${job.name}`);
      try {
        const r = await job.run();
        if (Array.isArray(r)) setFound(r);
        else onAdd(r);
      } catch (e) {
        const text = e instanceof Error ? e.message : `${job.name} couldn’t be added.`;
        bad.push({ text, owner: e instanceof Error && typeof e.cause === 'string' ? e.cause : undefined });
      }
    }
    setErrors(bad);
    setBusy('');
    return !bad.length;
  }
  const takeFiles = (list: FileList | null) => take([...(list ?? [])].map((f) => ({ name: f.name, run: () => fromFile(f, save) })));
  const dropped = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!off) void takeFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`add ${first ? 'add-first' : ''} ${over ? 'over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={dropped}
    >
      {children}
      <div className="add-row">
        <button type="button" className={`btn ${first ? 'btn-red' : 'btn-line'}`} disabled={off} onClick={() => files.current?.click()}>
          Upload audio
        </button>
        <input
          ref={files}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.flac,video/mp4,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm"
          multiple
          hidden
          aria-label="Audio or video files"
          onChange={(e) => {
            void takeFiles(e.target.files).then(() => {
              if (files.current) files.current.value = '';
            });
          }}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFound([]);
            if (link.trim()) void take([{ name: 'the link', run: () => fromLink(link, save) }]).then((ok) => ok && setLink(''));
          }}
        >
          <input
            type="text"
            inputMode="url"
            placeholder="Paste a link to audio"
            aria-label="Link to an audio file or a page with audio"
            value={link}
            disabled={off}
            onChange={(e) => setLink(e.target.value)}
          />
          <button className="btn btn-line" disabled={off}>
            Get audio
          </button>
        </form>
      </div>
      <div aria-live="polite">
        {busy && <p className="add-busy">{busy}</p>}
        {errors.map((e) => (
          <p key={e.text} className="add-error">
            {e.text}
            {e.owner && (
              <>
                {' '}
                <a href={e.owner} target="_blank" rel="noreferrer">
                  Open it in YouTube Studio
                </a>
                , press the three dots, then Download.
              </>
            )}
          </p>
        ))}
      </div>
      {found.length > 0 && (
        <div className="found">
          <p>
            That page has {found.length} audio files. Pick the ones you want.
            <button type="button" className="link" onClick={() => setFound([])}>
              Close the list
            </button>
          </p>
          <ul>
            {found.map((f) => (
              <li key={f.url}>
                <button
                  type="button"
                  disabled={off}
                  onClick={() => void take([{ name: f.name, run: () => fromLink(f.url, save) }]).then((ok) => ok && setFound((all) => all.filter((x) => x.url !== f.url)))}
                >
                  {f.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
