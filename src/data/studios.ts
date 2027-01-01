export type Studio = {
  id: string;
  name: string;
  services: string[];
  /** Put real photos in public/studios and list them here, e.g. '/studios/room-1.webp'. */
  photos: string[];
  location?: string[];
  equipment: string[];
  phone: string;
  email: string;
  links?: { label: string; href: string }[];
};

const equipment = [
  'Analog synthesizers',
  'Electric guitars',
  'Drum kit',
  'Mixing console',
  'Recording microphones',
];

export const studios: Studio[] = [
  {
    id: 'sdmrstudio',
    name: 'SD Music Records Studio',
    services: ['Recording', 'Mixing & mastering', 'Music production'],
    photos: [],
    location: ['24a Pokuna Road', 'Keraminiya, Ambalangoda', 'Galle, Sri Lanka'],
    equipment,
    phone: '077 823 1121',
    email: 'sasiofficial25@gmail.com',
  },
  {
    id: 'HitWaveAudioLab',
    name: 'Hit Wave Audio Lab',
    services: ['Recording studio'],
    photos: [],
    equipment,
    phone: '076 398 5806',
    email: 'hitwaveaudiolab@gmail.com',
    links: [
      { label: 'YouTube', href: 'https://youtube.com/@HitWaveAudioLab' },
      { label: 'Facebook', href: 'https://www.facebook.com/southerncaudioproduction/' },
    ],
  },
  {
    id: 'OrigaStudio',
    name: 'Origa Studio',
    services: ['Recording studio', 'Podcasting studio', 'Dubbing studio'],
    photos: [],
    equipment,
    phone: '077 823 1121',
    email: 'sasiofficial25@gmail.com',
  },
];

export function findStudio(id: string) {
  return studios.find((s) => s.id.toLowerCase() === id.toLowerCase());
}
