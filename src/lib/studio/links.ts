/** Used by the page and by the server. */

const closed: [RegExp, string][] = [
  [/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|googlevideo\.com)$/, 'YouTube'],
  [/(^|\.)spotify\.com$/, 'Spotify'],
  [/(^|\.)music\.apple\.com$/, 'Apple Music'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
];

/** Services that don't allow their audio to be taken out */
export function refusal(url: URL) {
  const who = closed.find(([host]) => host.test(url.hostname))?.[1];
  const instead = who === 'YouTube' ? 'If the video is yours, download it from YouTube Studio and upload that file here.' : 'If the song is yours, upload the original file instead.';
  return who && `${who} doesn’t allow audio to be taken from its links. ${instead}`;
}

/** Where the owner of a YouTube video can download it: the three dots on this page, then Download. */
export function ownerPage(url: URL) {
  if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)) return undefined;
  const id = url.searchParams.get('v') ?? url.pathname.split('/').pop() ?? '';
  return /^[\w-]{11}$/.test(id) ? `https://studio.youtube.com/video/${id}/edit` : 'https://studio.youtube.com';
}

/** Turns a Google Drive or Dropbox share link into the file itself. */
export function direct(url: URL) {
  const id = url.hostname === 'drive.google.com' && (url.pathname.match(/\/d\/([\w-]+)/)?.[1] ?? url.searchParams.get('id'));
  if (id) return new URL(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
  if (/(^|\.)dropbox\.com$/.test(url.hostname)) {
    const u = new URL(url);
    u.searchParams.set('dl', '1');
    return u;
  }
  return url;
}

export function readUrl(text: string) {
  try {
    const u = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : `https://${text.trim()}`);
    return u.hostname.includes('.') ? u : null;
  } catch {
    return null;
  }
}

export const nameFrom = (url: string) => {
  try {
    const last = new URL(url).pathname.split('/').filter(Boolean).pop() ?? '';
    return decodeURIComponent(last).replace(/\.\w{2,4}$/, '').replace(/[_+]+/g, ' ') || 'Audio from a link';
  } catch {
    return 'Audio from a link';
  }
};

export type FoundAudio = { url: string; name: string };
