import type { Part } from '@/lib/content';

// What can be edited in the admin panel. The forms are drawn from this, and the server checks every save against it.

export type Field = {
  name: string;
  label: string;
  /**
   * lines: one item per line. link: a web address. pick: one of `options`, or of another part when `from` is set.
   * key: an id nobody sees. rows: a small table with its own `fields`.
   */
  type: 'text' | 'area' | 'lines' | 'number' | 'date' | 'check' | 'pick' | 'picks' | 'image' | 'images' | 'link' | 'email' | 'rows' | 'key';
  hint?: string;
  required?: boolean;
  half?: boolean;
  options?: string[];
  from?: 'artists' | 'releases';
  fields?: Field[];
  /** The value has to look like this… */
  match?: RegExp;
  /** …or people see this. */
  wrong?: string;
  /** Takes the useful part out of a pasted link */
  clean?: (v: string) => string;
  /** Smallest and largest number */
  min?: number;
  max?: number;
  /** Whole numbers only */
  whole?: boolean;
};

export type PartInfo = {
  title: string;
  /** "song", as in "Add a song" */
  one: string;
  about: string;
  fields: Field[];
  /** The field shown as the name of an item */
  name: 'title' | 'name';
  /** The order on the website is the order in the list */
  sorted?: boolean;
  /** The website needs at least one of these */
  keepOne?: boolean;
};

export const youtubeId = (v: string) => v.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1] ?? v;
const spotify = (kind: string) => (v: string) => v.match(new RegExp(`${kind}[/:]([A-Za-z0-9]{22})`))?.[1] ?? v;

const artistIds: Field = { name: 'artistIds', label: 'Artists on the label', type: 'picks', from: 'artists', hint: 'The song also shows on their pages. Leave all empty for a guest.' };
const links: Field = {
  name: 'links',
  label: 'Links',
  type: 'rows',
  fields: [
    { name: 'label', label: 'Name', type: 'text', required: true, hint: 'YouTube' },
    { name: 'href', label: 'Link', type: 'link', required: true, hint: 'https://' },
  ],
};
const video: Field[] = [
  { name: 'id', label: 'YouTube link', type: 'text', required: true, clean: youtubeId, match: /^[\w-]{11}$/, wrong: 'Please paste a YouTube video link.', hint: 'https://www.youtube.com/watch?v=' },
  { name: 'title', label: 'Title', type: 'text', required: true, half: true },
  { name: 'artist', label: 'Artist, as shown', type: 'text', required: true, half: true, hint: 'Wolfer ft. Oshen' },
  { name: 'date', label: 'Release date', type: 'date', required: true, half: true },
  { name: 'seconds', label: 'Length in seconds', type: 'number', required: true, half: true, min: 1, max: 86_400, hint: 'Must match the video' },
  artistIds,
];

export const parts: Record<Exclude<Part, 'site'>, PartInfo> = {
  tracks: {
    title: 'Songs',
    one: 'song',
    about: 'Every song gets its own page, a card in Releases and a place in the live radio.',
    name: 'title',
    fields: [
      ...video,
      { name: 'kind', label: 'Kind', type: 'pick', options: ['Cover', 'Remix'], hint: 'Original', half: true },
      { name: 'releaseId', label: 'Use a page from Albums & pages', type: 'pick', from: 'releases', hint: 'No, make its own page', half: true },
      { name: 'cover', label: 'Cover', type: 'image', hint: 'A square picture. Without one, a cover is designed from the title.' },
      { name: 'note', label: 'Text on the song’s page', type: 'area', hint: 'One or two sentences' },
      { name: 'liveCover', label: 'Show in the Live cover series on the home page', type: 'check' },
    ],
  },
  artists: {
    title: 'Artists',
    one: 'artist',
    about: 'Shown on the home page and the Artists page, in this order.',
    name: 'name',
    sorted: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'genres', label: 'Genres', type: 'lines', required: true, hint: 'One per line' },
      { name: 'image', label: 'Portrait', type: 'image', required: true, hint: 'An upright picture, 4:5 looks best.' },
      { name: 'cover', label: 'Wide picture', type: 'image', hint: 'Shown across their page' },
      { name: 'bio', label: 'Biography', type: 'lines', hint: 'One paragraph per line' },
      links,
      { name: 'spotifyId', label: 'Spotify artist link', type: 'text', clean: spotify('artist'), match: /^[A-Za-z0-9]{22}$/, wrong: 'Please paste a Spotify artist link.', hint: 'https://open.spotify.com/artist/', half: true },
      { name: 'memberOf', label: 'Member of', type: 'pick', from: 'artists', hint: 'No group', half: true },
    ],
  },
  releases: {
    title: 'Albums & pages',
    one: 'album or page',
    about: 'Albums, and releases that need their own text or track list. Ordinary songs don’t need to be here.',
    name: 'title',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, half: true },
      { name: 'artist', label: 'Artist, as shown', type: 'text', required: true, half: true },
      { name: 'type', label: 'Type', type: 'pick', options: ['Single', 'Album'], required: true, half: true },
      { name: 'date', label: 'Release date', type: 'date', half: true },
      artistIds,
      { name: 'cover', label: 'Cover', type: 'image', hint: 'A square picture. Without one, a cover is designed from the title.' },
      { name: 'description', label: 'Text', type: 'area' },
      { name: 'spotifyPlaylist', label: 'Spotify playlist link', type: 'text', clean: spotify('playlist'), match: /^[A-Za-z0-9]{22}$/, wrong: 'Please paste a Spotify playlist link.', hint: 'Adds a Spotify player to the page' },
      {
        name: 'tracks',
        label: 'Track list',
        type: 'rows',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'artist', label: 'Artist', type: 'text' },
          { name: 'duration', label: 'Length', type: 'text', required: true, match: /^\d{1,2}(:\d{2}){1,2}$/, wrong: 'Please write the length like 3:45.', hint: '3:45' },
          { name: 'releaseId', label: 'Page address', type: 'text', hint: 'Ra_Pini_Watunu', match: /^[\w-]+$/, wrong: 'The page address is the last part of its link, such as Ra_Pini_Watunu.' },
        ],
      },
    ],
  },
  sets: {
    title: 'Live sets',
    one: 'live set',
    about: 'Long recordings on the Listen page. They aren’t part of the radio.',
    name: 'title',
    sorted: true,
    fields: video,
  },
  plans: {
    title: 'Packages & prices',
    one: 'package',
    about: 'The Pricing page and the booking form use these.',
    name: 'name',
    sorted: true,
    keepOne: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'price', label: 'Price in LKR', type: 'number', required: true, min: 0, max: 100_000_000, whole: true, half: true },
      { name: 'per', label: 'Price is per', type: 'pick', options: ['hour', 'day'], hint: 'The whole package', half: true },
      { name: 'popular', label: 'Mark as popular', type: 'check' },
      { name: 'includes', label: 'What’s included', type: 'lines', required: true, hint: 'One per line' },
      {
        name: 'addOns',
        label: 'Extras',
        type: 'rows',
        required: true,
        fields: [
          { name: 'id', label: '', type: 'key' },
          { name: 'label', label: 'Name', type: 'text', required: true },
          { name: 'price', label: 'Price in LKR', type: 'number', required: true, min: 0, max: 100_000_000, whole: true },
          { name: 'unit', label: 'Per', type: 'text', hint: 'hour' },
          { name: 'max', label: 'Most', type: 'number', min: 1, max: 100, whole: true, hint: '1' },
        ],
      },
      { name: 'advance', label: 'Advance in LKR', type: 'number', min: 1, max: 100_000_000, whole: true, half: true },
      { name: 'time', label: 'Production time', type: 'text', hint: '2–3 weeks after confirmation', half: true },
      { name: 'notes', label: 'Notes', type: 'lines', required: true, hint: 'One per line' },
    ],
  },
  studios: {
    title: 'Studios',
    one: 'studio',
    about: 'Shown on the Studios page, in this order.',
    name: 'name',
    sorted: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'services', label: 'Services', type: 'lines', required: true, hint: 'One per line' },
      { name: 'photos', label: 'Photos', type: 'images', required: true },
      { name: 'equipment', label: 'Equipment', type: 'lines', required: true, hint: 'One per line' },
      { name: 'location', label: 'Address', type: 'lines', hint: 'One line of the address per line' },
      { name: 'phone', label: 'Phone', type: 'text', required: true, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true },
      links,
    ],
  },
  platforms: {
    title: 'Earning guide',
    one: 'platform',
    about: 'The “Earn from your music” page.',
    name: 'name',
    sorted: true,
    keepOne: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, half: true },
      { name: 'category', label: 'Category', type: 'text', required: true, half: true },
      { name: 'intro', label: 'Introduction', type: 'area', required: true },
      {
        name: 'ways',
        label: 'Ways to earn',
        type: 'rows',
        required: true,
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'detail', label: 'Detail', type: 'text', required: true },
        ],
      },
      { name: 'requirements', label: 'Requirements', type: 'lines', required: true, hint: 'One per line' },
      { name: 'earning', label: 'Earning', type: 'text', required: true, half: true },
      { name: 'earningNote', label: 'Earning note', type: 'text', required: true, half: true },
    ],
  },
};

const phone = { match: /^\+\d{8,15}$/, wrong: 'Write WhatsApp numbers like +94778231121, without spaces.' };
export const siteFields: Field[] = [
  { name: 'tagline', label: 'Headline on the home page', type: 'text', required: true },
  { name: 'description', label: 'Text under it', type: 'area', required: true },
  { name: 'address', label: 'Address', type: 'lines', required: true, hint: 'One line of the address per line' },
  { name: 'phone', label: 'Phone', type: 'text', required: true, half: true },
  { name: 'email', label: 'Email shown on the site', type: 'email', required: true, half: true },
  { name: 'whatsapp', label: 'WhatsApp numbers', type: 'lines', required: true, hint: 'One per line, like +94778231121', ...phone },
  { name: 'formsTo', label: 'Send email copies of the forms to', type: 'email', required: true },
];

export type ListPart = keyof typeof parts;
export const isPart = (v: unknown): v is ListPart => typeof v === 'string' && Object.hasOwn(parts, v);
export type Item = Record<string, unknown>;

const isObject = (v: unknown): v is Item => typeof v === 'object' && v !== null && !Array.isArray(v);
// A list the pages always expect, so it is saved even when it's empty
const mayBeEmpty = new Set(['photos', 'addOns', 'notes']);
const image = /^\/(artists|releases|studios|media)\/[\w.-]+$/;

class Wrong extends Error {}

function text(f: Field, raw: unknown, max: number) {
  let v = typeof raw === 'string' ? raw.trim() : '';
  if (v && f.clean) v = f.clean(v);
  if (v.length > max) throw new Wrong(`“${f.label}” is too long.`);
  if (v && f.match && !f.match.test(v)) throw new Wrong(f.wrong!);
  return v;
}

function read(f: Field, raw: unknown): unknown {
  const list = Array.isArray(raw) ? raw.slice(0, 200) : [];
  switch (f.type) {
    case 'number': {
      if (raw === '' || raw === undefined || raw === null) return undefined;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < f.min! || n > f.max!) throw new Wrong(`Please check “${f.label}”. It should be a number from ${f.min} to ${f.max}.`);
      if (f.whole && !Number.isInteger(n)) throw new Wrong(`“${f.label}” should be a whole number.`);
      return n;
    }
    case 'check':
      return raw === true || undefined;
    case 'date': {
      const v = text(f, raw, 10);
      if (v && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)))) throw new Wrong(`Please check “${f.label}”.`);
      return v;
    }
    case 'link': {
      const v = text(f, raw, 500);
      if (v && !(/^https?:\/\//i.test(v) && URL.canParse(v))) throw new Wrong('Links need to start with https://.');
      return v;
    }
    case 'email': {
      const v = text(f, raw, 200);
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Wrong(`Please check “${f.label}”.`);
      return v;
    }
    case 'pick': {
      const v = text(f, raw, 100);
      if (v && f.options && !f.options.includes(v)) throw new Wrong(`Please check “${f.label}”.`);
      return v;
    }
    case 'image': {
      const v = text(f, raw, 200);
      if (v && !image.test(v)) throw new Wrong('Please upload the picture again.');
      return v;
    }
    case 'images':
      return list.map((x) => read({ ...f, type: 'image' }, x)).filter(Boolean);
    case 'picks':
      return list.filter((x) => typeof x === 'string' && x.length <= 100);
    case 'lines':
      return list.map((x) => text(f, x, 3000)).filter(Boolean);
    case 'rows':
      return list.filter(isObject).map((x) => readItem(f.fields!, x));
    default:
      return text(f, raw, f.type === 'area' ? 5000 : 300);
  }
}

function readItem(fields: Field[], raw: Item): Item {
  const item: Item = {};
  for (const f of fields) {
    const v = read(f, raw[f.name]);
    const empty = v === undefined || v === '' || (Array.isArray(v) && !v.length);
    if (!empty || f.type === 'picks' || (f.type !== 'key' && mayBeEmpty.has(f.name))) item[f.name] = v;
    else if (f.required) throw new Wrong(`Please fill in “${f.label}”.`);
  }
  return item;
}

/** Keeps only the known fields and checks each one. */
export function readFields(fields: Field[], raw: unknown): { item: Item } | { error: string } {
  if (!isObject(raw)) return { error: 'That didn’t save. Please reload the page.' };
  try {
    return { item: readItem(fields, raw) };
  } catch (e) {
    if (e instanceof Wrong) return { error: e.message };
    throw e;
  }
}
