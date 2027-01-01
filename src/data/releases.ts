import type { Track } from './tracks';

export type Release = {
  id: string;
  title: string;
  artist: string;
  /** ids from artists.ts, for links between the pages */
  artistIds: string[];
  type: 'Single' | 'Album';
  /** Leave out to get a cover designed from the title. */
  cover?: string;
  description?: string;
  /** `releaseId` links a song to its own page. */
  tracks?: { title: string; artist?: string; duration: string; releaseId?: string }[];
  /** For a release without a song in tracks.ts: the day it came out */
  date?: string;
  /** The part after /playlist/ in a Spotify link. Adds a Spotify player to the page. */
  spotifyPlaylist?: string;
  /** Filled in from tracks.ts when the song is on YouTube */
  song?: Track;
  /** Filled in: which colours a designed cover gets */
  tone?: number;
};

/** Releases with their own text or track list. Every other song gets its page straight from tracks.ts. */
export const written: Release[] = [
  {
    id: 'Shades_of_Romance',
    title: 'Shades of Romance',
    artist: 'Wolfer',
    artistIds: ['Wolfer'],
    type: 'Album',
    cover: '/releases/Shades_of_Romance.webp',
    description: 'The electronic album by Wolfer, with Oshen Walimuni, Vishen Sanjana, Pavithra Dhananjani, Sanchali Promodha, Glazzy and Viha.',
    // The day its last song came out
    date: '2023-07-07',
    spotifyPlaylist: '3aPnzUOqrJloIVBLjkSvOH',
    tracks: [
      { title: 'Diwyangana', artist: 'Wolfer, Oshen Walimuni', duration: '3:13', releaseId: 'Diwyangana' },
      { title: 'Paavi', artist: 'Wolfer, Oshen Walimuni', duration: '4:17', releaseId: 'Paavi' },
      { title: 'Your Girl', artist: 'Wolfer, Sanchali Promodha', duration: '3:33', releaseId: 'Your_Girl' },
      { title: 'Unusum Ra', artist: 'Wolfer, Oshen Walimuni', duration: '3:48', releaseId: 'electric-soul' },
      { title: 'Ra Pini Watunu', artist: 'Wolfer, Glazzy, Viha, Vishen', duration: '3:46', releaseId: 'Ra_Pini_Watunu' },
      { title: 'Nuhuru Heena', artist: 'Wolfer, Vishen Sanjana', duration: '3:19', releaseId: 'Nuhuru_Heena' },
      { title: 'Mathaken', artist: 'Wolfer, Pavithra Dhananjani', duration: '3:29', releaseId: 'MAthaken' },
      { title: 'LSD', artist: 'Wolfer', duration: '2:52', releaseId: 'LSD' },
      { title: 'Lady Mario', artist: 'Wolfer', duration: '2:37' },
    ],
  },
  {
    id: 'Ran_Samanalayo',
    title: 'Ran Samanalayo',
    artist: 'We Are Brothers',
    artistIds: ['WeAreBrothers'],
    type: 'Single',
    cover: '/releases/ran.webp',
    description: 'A cover by We Are Brothers of the original song by Sunil Edirisinghe.',
    tracks: [
      { title: 'Ran Samanalayo', duration: '3:45' },
      { title: 'Ran Samanalayo (Radio Mix)', duration: '4:12' },
    ],
  },
  {
    id: 'Bhawa_Satana',
    title: 'Bhawa Satana',
    artist: 'Deneth Viduranga & Wolfer',
    artistIds: ['Denethwiduranga', 'Wolfer'],
    type: 'Single',
    cover: '/releases/bhawa.webp',
  },
  {
    id: 'Premiye_Nuba',
    title: 'Premiye Nuba',
    artist: 'Seniru Ruvith',
    artistIds: [],
    type: 'Single',
    cover: '/releases/premiye.webp',
    tracks: [
      { title: 'Premiye Nuba', duration: '4:30' },
      { title: 'Premiye Nuba (Acoustic)', duration: '4:15' },
    ],
  },
  {
    id: 'electric-soul',
    title: 'Unusum Ra',
    artist: 'Wolfer & Oshen Walimuni',
    artistIds: ['Wolfer', 'Oshenwalimuni'],
    type: 'Single',
    cover: '/releases/unusum.webp',
    tracks: [
      { title: 'Unusum Ra', duration: '3:45' },
      { title: 'Unusum Ra (Acoustic)', duration: '3:45' },
    ],
  },
  {
    id: 'Paavi',
    title: 'Paavi',
    artist: 'We Are Brothers',
    artistIds: ['WeAreBrothers', 'Wolfer', 'Oshenwalimuni', 'Vishensanajana'],
    type: 'Single',
    cover: '/releases/Paavi.webp',
  },
  {
    id: 'Amma',
    title: 'Amma',
    artist: 'Deneth Viduranga & Wolfer',
    artistIds: ['Denethwiduranga', 'Wolfer'],
    type: 'Single',
  },
  {
    id: 'MAthaken',
    title: 'Mathaken',
    artist: 'Wolfer ft. Pavithra Dhananjani',
    artistIds: ['Wolfer'],
    type: 'Single',
    cover: '/releases/Mathaken.webp',
    description: 'Melody and vocals by Pavithra Dhananjani. Music by Wolfer.',
  },
  {
    id: 'Liyana',
    title: 'Liyana',
    artist: 'Vishen, Buwaneka & Pavi ft. Wolfer',
    artistIds: ['Vishensanajana', 'Wolfer'],
    type: 'Single',
    cover: '/releases/Liyana.webp',
    description: 'Lyrics by Buwaneka Hasaranga. Music by Wolfer, mix and mastering by SASi D.'
  },
];

/** A song's own page is named after its title. A title without English letters uses the YouTube id. */
export const address = (t: Pick<Track, 'id' | 'title'>) => t.title.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || t.id;

const dateOf = (r: Release) => r.song?.date ?? r.date ?? '';

/** The written releases and every other song, newest first. Releases without a date come last. */
export function makeReleases(own: Release[], tracks: Track[]): Release[] {
  const linked = own.map((r) => ({ ...r, song: tracks.find((t) => t.releaseId === r.id) }));
  const used = new Set(linked.map((r) => r.song?.id));
  return [
    ...linked,
    ...tracks
      .filter((t) => !used.has(t.id))
      .map((t) => ({
        id: address(t),
        title: t.title,
        artist: t.artist,
        artistIds: t.artistIds,
        type: 'Single' as const,
        cover: t.cover,
        description: t.note,
        song: t,
      })),
  ]
    .sort((a, b) => dateOf(b).localeCompare(dateOf(a)))
    .map((r, i) => ({ ...r, tone: i % 4 }));
}

/** The kind of song, for the filter and the release page */
export const kindOf = (r: Release) => r.song?.kind ?? 'Original';
