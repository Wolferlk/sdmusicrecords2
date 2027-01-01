export type Artist = {
  id: string;
  name: string;
  genres: string[];
  image: string;
  /** Wide picture for the artist's page. Leave out to use the portrait only. */
  cover?: string;
  /** Leave out until the artist's real biography is ready. */
  bio?: string[];
  links?: { label: string; href: string }[];
  /** The last part of their Spotify link. Songs from YouTube are in tracks.ts. */
  spotifyId?: string;
  /** id of the group this artist belongs to */
  memberOf?: string;
};

const img = (name: string) => `/artists/${name}.webp`;

export const artists: Artist[] = [
  {
    id: 'Denethwiduranga',
    name: 'Deneth Viduranga',
    genres: ['Drum & Bass'],
    image: img('deneth'),
    cover: img('deneth-cover'),
    links: [{ label: 'YouTube', href: 'https://www.youtube.com/@DENETH_VIDURANGA' }],
  },
  {
    id: 'Wolfer',
    name: 'Wolfer',
    genres: ['Future Bass', 'House', 'Dance/Electronic'],
    image: img('wolfer'),
    cover: img('wolfer-cover'),
    bio: [
      'Meet Wolfer, the dynamic DJ/Producer, composer, and mentor from Sri Lanka. Born in 2001, his musical journey started at 14, fueled by an unyielding passion.',
      "Specializing in Dance/Electronic, Future Bass, House Music, and EDM, Wolfer collaborates with Sri Lanka's top artists. In 2023, he showcased his brilliance in the Rider film, directed by Rajith Hiran and produced by Anushka Idunil.",
      'As founder of SD MUSIC RECORDS and owner of a cutting-edge studio, Wolfer mentors emerging artists, sharing his wisdom. With a degree in Electronic Music Composition and advanced mixing/mastering, he collaborates with industry giants.',
      "In 2024, Wolfer's first live show for 3000 fans marked a milestone, showcasing his electrifying stage presence. This solidified his status as a force in electronic music.",
    ],
    links: [
      { label: 'Instagram', href: 'https://www.instagram.com/wolfer_sl/' },
      { label: 'Facebook', href: 'https://www.facebook.com/SASINDU.A.DILURANGA' },
      { label: 'YouTube', href: 'https://www.youtube.com/@SASINDUDILURANGA' },
      { label: 'Spotify', href: 'https://open.spotify.com/artist/1BDgRUInxjvI7BrgASGJUd' },
      { label: 'Website', href: 'https://sasindudiluranga.vercel.app/' },
    ],
    spotifyId: '1BDgRUInxjvI7BrgASGJUd',
  },
  {
    id: 'cothelo',
    name: 'C.Othello',
    genres: ['R&B', 'Pop', 'Funk'],
    image: img('cothello'),
  },
  {
    id: 'Vishvidilthara',
    name: 'Vishvi Dilthara',
    genres: ['Pop', 'Acoustic'],
    image: img('vishvi'),
    cover: img('vishvi-cover'),
  },
  {
    id: 'Ramithabandaranayeka',
    name: 'Ramitha Bandaranayeka',
    genres: ['Pop', 'Techno', 'Drum & Bass'],
    image: img('ramitha'),
    cover: img('ramitha-cover'),
  },
  {
    id: 'WeAreBrothers',
    name: 'We Are Brothers',
    genres: ['Pop', 'Acoustic'],
    image: img('brothers'),
    bio: [
      'We Are Brothers is a talented music artist team based in Sri Lanka, dedicated to producing remarkable cover songs with a vision to venture into original compositions in the future.',
      'The group comprises gifted individuals including Amalsha Sapumal, Oshen Walimuni, Vishen Sanjana, Buwneka Hasaranga, Kavindu Nipun, Yehan Yugantha, Sasindu Diluranga, Pasindu Hashan, Malindu Ishan, and Oshada Vihanga.',
      'In 2023, We Are Brothers reached a significant milestone by signing a contract with SD Music Records. Their harmonious blend of talents has earned them a strong following, and they continue to captivate audiences with their soulful renditions of popular songs.',
    ],
    links: [
      { label: 'YouTube', href: 'https://www.youtube.com/@WeAreBrotherssl' },
      { label: 'Spotify', href: 'https://open.spotify.com/artist/5ajmxFKVTfNM0FZYRPCiko' },
    ],
    spotifyId: '5ajmxFKVTfNM0FZYRPCiko',
  },
  {
    id: 'Vishensanajana',
    name: 'Vishen Sanjana',
    genres: ['Pop', 'Acoustic'],
    image: img('vishen'),
    cover: img('vishen-cover'),
    memberOf: 'WeAreBrothers',
  },
  {
    id: 'OshadaVihanga',
    name: 'Oshada Vihanga',
    genres: ['Indie Pop', 'Classic'],
    image: img('oshada'),
    cover: img('oshada-cover'),
    memberOf: 'WeAreBrothers',
  },
  {
    id: 'KavinduNipun',
    name: 'Kavindu Nipun',
    genres: ['Pop', 'Acoustic'],
    image: img('kavindu'),
    cover: img('kavindu-cover'),
    memberOf: 'WeAreBrothers',
  },
  {
    id: 'Oshenwalimuni',
    name: 'Oshen Walimuni',
    genres: ['EDM', 'Pop', 'Acoustic'],
    image: img('oshen'),
    memberOf: 'WeAreBrothers',
  },
  {
    id: 'Paramiumayanga',
    name: 'Parami Umayanga',
    genres: ['Pop', 'Acoustic'],
    image: img('parami'),
    cover: img('parami-cover'),
  },
  {
    id: 'hasiruchathuranga',
    name: 'Hasiru Chathuranga',
    genres: ['Pop', 'Acoustic'],
    image: img('hasiru'),
    cover: img('hasiru-cover'),
    links: [{ label: 'YouTube', href: 'https://www.youtube.com/@hasiru3441' }],
  },
  {
    id: 'DahamiDananjana',
    name: 'Dahami Dananjana',
    genres: ['Pop', 'Acoustic'],
    image: img('dahami'),
  },
];

/** Also matches old links such as /artists/Dahami%20Dananjana. */
export function findArtist(artists: Artist[], id: string) {
  const key = id.replace(/%20|\s/g, '').toLowerCase();
  return artists.find((a) => a.id.toLowerCase() === key);
}
