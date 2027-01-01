import { lookup, type LookupAddress } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { Readable } from 'node:stream';
import { direct, nameFrom, readUrl, refusal, type FoundAudio } from '@/lib/studio/links';

// Brings audio from a link into the studio tools, because most sites don't let a browser read their files directly.
// It only ever opens public web addresses, and only ever passes on audio, or a video to take the sound from.

export const maxDuration = 60;

const MAX_AUDIO = 150 * 1024 * 1024;
const MAX_PAGE = 3 * 1024 * 1024;
const PER_MINUTE = 20;
const recent = new Map<string, number[]>();

class Refused extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

const closed = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const)
  closed.addSubnet(net, bits, 'ipv4');
const open6 = new BlockList();
open6.addSubnet('2000::', 3, 'ipv6');
// Inside the public range, but these can carry a private address
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16]] as const) closed.addSubnet(net, bits, 'ipv6');

const isPublic = (ip: string) =>
  isIP(ip) === 4 ? !closed.check(ip, 'ipv4') : isIP(ip) === 6 && open6.check(ip, 'ipv6') && !closed.check(ip, 'ipv6');

/** Checks the address that is really connected to, so a name can't point somewhere private after the check. */
const safeLookup: LookupFunction = (host, options, done) => {
  lookup(host, { ...options, all: true }, (err, found) => {
    if (err) return done(err, '', 4);
    const list = found as LookupAddress[];
    if (!list.length || !list.every((a) => isPublic(a.address))) return done(new Refused('That link can’t be opened.'), '', 4);
    if (options.all) done(null, list);
    else done(null, list[0].address, list[0].family);
  });
};

function get(url: URL, signal: AbortSignal) {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || (isIP(host) && !isPublic(host)))
    throw new Refused('That link can’t be opened.');
  return new Promise<http.IncomingMessage>((resolve, reject) => {
    const req = (url.protocol === 'https:' ? https : http).get(
      url,
      { lookup: safeLookup, signal, agent: false, headers: { 'user-agent': 'Mozilla/5.0 (compatible; StudioImport/1.0)', accept: 'audio/*,text/html;q=0.8,*/*;q=0.5' } },
      resolve,
    );
    req.setTimeout(15_000, () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}

async function follow(start: URL, signal: AbortSignal) {
  let url = start;
  for (let i = 0; i < 6; i++) {
    const no = refusal(url);
    if (no) throw new Refused(no, 422);
    const res = await get(url, signal);
    const to = res.headers.location;
    if (!to || !res.statusCode || res.statusCode < 300 || res.statusCode >= 400) return { res, url };
    res.destroy();
    url = new URL(to, url);
  }
  throw new Refused('That link leads round in circles.');
}

const AUDIO = /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac)(\?|#|$)/i;
const VIDEO = /\.(mp4|m4v|mov|webm)$/i;

/** Audio files that a web page or a podcast feed mentions */
function scan(html: string, base: URL): FoundAudio[] {
  const found = new Map<string, FoundAudio>();
  const add = (raw: string, sure: boolean) => {
    try {
      const u = new URL(raw.replace(/&amp;/g, '&').replace(/\\\//g, '/'), base);
      if (/^https?:$/.test(u.protocol) && (sure || AUDIO.test(u.pathname)) && !refusal(u)) found.set(u.href, { url: u.href, name: nameFrom(u.href) });
    } catch {}
  };
  for (const [tag] of html.matchAll(/<(?:audio|meta|enclosure)\b[^>]{0,2000}>/gi)) {
    const value = tag.match(/\b(?:src|content|url)\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!value) continue;
    if (/^<audio/i.test(tag) || /og:audio(?::url|:secure_url)?["']/i.test(tag)) add(value, !/^(audio|video)\//.test(value));
    else add(value, false);
  }
  for (const m of html.matchAll(/["'](https?:[^"'<>\s]{4,800}|[^"'<>\s:]{1,400}\.(?:mp3|wav|m4a|aac|ogg|oga|opus|flac)(?:\?[^"'<>\s]{0,400})?)["']/gi)) add(m[1], false);
  return [...found.values()].slice(0, 30);
}

async function readPage(res: http.IncomingMessage) {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of res) {
    parts.push(part as Buffer);
    size += (part as Buffer).length;
    if (size > MAX_PAGE) break;
  }
  return Buffer.concat(parts).toString('utf8');
}

/** Passes the file on, and stops if it turns out bigger than allowed. */
async function* limited(res: http.IncomingMessage) {
  let size = 0;
  for await (const part of res) {
    size += (part as Buffer).length;
    if (size > MAX_AUDIO) throw new Error('too big');
    yield part;
  }
}

function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (times.length >= PER_MINUTE) return true;
  recent.set(ip, [...times, now]);
  return false;
}

export async function GET(req: Request) {
  const fail = (status: number, error: string) => Response.json({ error }, { status });
  // Only our own pages may use this, so other sites can't borrow it
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return fail(403, 'Unsupported request.');
  if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local')) return fail(429, 'That’s a lot of links at once. Wait a minute and try again.');
  const asked = readUrl(new URL(req.url).searchParams.get('url')?.slice(0, 2000) ?? '');
  if (!asked) return fail(400, 'That doesn’t look like a link.');

  try {
    const { res, url } = await follow(direct(asked), AbortSignal.any([req.signal, AbortSignal.timeout(55_000)]));
    if (res.statusCode !== 200) {
      res.destroy();
      return fail(422, 'That link didn’t open. Check that it’s public and still works.');
    }
    const type = (res.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    if (/^(text\/html|application\/(xhtml\+xml|rss\+xml|atom\+xml|xml)|text\/xml)$/.test(type)) {
      // Compressed pages are not asked for, so the text can be read as it is
      const found = scan(await readPage(res), url);
      res.destroy();
      return found.length ? Response.json({ found }) : fail(422, 'No audio files were found on that page.');
    }
    const file = res.headers['content-disposition']?.match(/filename="?([^";]+)"?/i)?.[1] ?? url.pathname;
    if (!/^(audio\/|video\/(mp4|x-m4v|quicktime|webm)|application\/ogg)/.test(type) && !(/octet-stream|force-download|^$/.test(type) && (AUDIO.test(file) || VIDEO.test(file)))) {
      res.destroy();
      return fail(422, 'That link isn’t an audio or video file.');
    }
    if (Number(res.headers['content-length']) > MAX_AUDIO) {
      res.destroy();
      return fail(413, 'That file is too big. The limit is 150 MB.');
    }
    return new Response(Readable.toWeb(Readable.from(limited(res))) as ReadableStream, {
      headers: {
        'content-type': 'application/octet-stream',
        'content-disposition': 'attachment',
        'x-content-type-options': 'nosniff',
        'cache-control': 'no-store',
        'x-audio-name': encodeURIComponent(nameFrom(new URL(`/${file.replace(/^\//, '')}`, url).href)),
      },
    });
  } catch (e) {
    if (e instanceof Refused) return fail(e.status, e.message);
    return fail(422, 'That link didn’t open. Check that it’s public and still works.');
  }
}
