import { youtubeId } from './schema';

export type VideoDetails = { id: string; title: string; channel: string; date?: string; seconds?: number };

/** Reads a video's public details, to fill in the song form. */
export async function videoDetails(link: string): Promise<VideoDetails | { error: string }> {
  const id = youtubeId(link.trim());
  if (!/^[\w-]{11}$/.test(id)) return { error: 'Please paste a YouTube video link.' };
  const watch = `https://www.youtube.com/watch?v=${id}`;
  const get = (url: string) =>
    fetch(url, { signal: AbortSignal.timeout(8000), cache: 'no-store', headers: { 'accept-language': 'en', 'user-agent': 'Mozilla/5.0' } });
  try {
    const [about, page] = await Promise.all([
      get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`),
      get(watch).then((r) => r.text(), () => ''),
    ]);
    if (about.status === 401 || about.status === 403) return { error: 'This video doesn’t allow playing on other websites. Allow embedding in YouTube Studio first.' };
    if (!about.ok) return { error: 'YouTube doesn’t show this video. Is it private or deleted?' };
    const { title, author_name } = (await about.json()) as { title: string; author_name: string };
    const ms = Number(page.match(/"approxDurationMs":"(\d+)"/)?.[1]);
    const whole = Number(page.match(/"lengthSeconds":"(\d+)"/)?.[1]);
    return {
      id,
      title,
      channel: author_name,
      date: page.match(/"publishDate":"(\d{4}-\d{2}-\d{2})/)?.[1],
      seconds: (ms ? Math.round(ms / 100) / 10 : whole) || undefined,
    };
  } catch {
    return { error: 'YouTube didn’t answer. Try again, or fill in the details yourself.' };
  }
}
