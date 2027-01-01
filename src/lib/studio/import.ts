import { addRecording, type Recording } from './library';
import { ownerPage, readUrl, refusal, type FoundAudio } from './links';

/** `save` keeps the file for the editor's next visit. */
export const fromFile = (f: File, save: boolean) => addRecording(f, f.name.replace(/\.\w{2,4}$/, ''), undefined, save);

/** Gives the recording, or a list to choose from when the link is a page with several. */
export async function fromLink(text: string, save: boolean): Promise<Recording | FoundAudio[]> {
  const url = readUrl(text);
  if (!url) throw new Error('That doesn’t look like a link.');
  const no = refusal(url);
  if (no) throw new Error(no, { cause: ownerPage(url) });
  const res = await fetch(`/api/audio?url=${encodeURIComponent(url.href)}`);
  if (res.headers.get('content-type')?.startsWith('application/json')) {
    const body = (await res.json()) as { error?: string; found?: FoundAudio[] };
    if (!body.found) throw new Error(body.error ?? 'That link didn’t open.');
    return body.found.length === 1 ? fromLink(body.found[0].url, save) : body.found;
  }
  if (!res.ok) throw new Error('That link didn’t open. Try again in a moment.');
  const name = decodeURIComponent(res.headers.get('x-audio-name') ?? '') || 'Audio from a link';
  let blob: Blob;
  try {
    blob = await res.blob();
  } catch {
    throw new Error('The download stopped part of the way. Try again, or upload the file instead.');
  }
  return addRecording(blob, name, undefined, save);
}
