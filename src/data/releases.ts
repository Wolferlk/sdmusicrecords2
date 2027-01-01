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
  tracks?: { title: string; duration: string }[];
};

export const releases: Release[] = [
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
  { id: 'Paavi', title: 'Paavi', artist: 'We Are Brothers', artistIds: ['WeAreBrothers'], type: 'Single' },
  {
    id: 'Amma',
    title: 'Amma',
    artist: 'Deneth Viduranga & Wolfer',
    artistIds: ['Denethwiduranga', 'Wolfer'],
    type: 'Single',
  },
  { id: 'MAthaken', title: 'Mathaken', artist: 'Seniru Ruvith', artistIds: [], type: 'Single' },
  {
    id: 'Liyana',
    title: 'Liyana',
    artist: 'Wolfer & Oshen Walimuni',
    artistIds: ['Wolfer', 'Oshenwalimuni'],
    type: 'Single',
  },
];

export function findRelease(id: string) {
  return releases.find((r) => r.id.toLowerCase() === id.toLowerCase());
}
