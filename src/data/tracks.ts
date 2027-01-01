export type Track = {
  /** The YouTube video id: the part after "v=" in the link. */
  id: string;
  title: string;
  artist: string;
  /** ids from artists.ts, so the song also shows on their pages */
  artistIds: string[];
  /** Leave out for an original song. */
  kind?: 'Cover' | 'Remix';
  /** The day it came out on YouTube. The newest songs come first on the releases page. */
  date: string;
  /** Exact length in seconds. The live radio is timed from it. */
  seconds: number;
  /** Square picture in public/releases. Leave out to get a cover designed from the title. */
  cover?: string;
  /** One or two sentences for the song's page */
  note?: string;
  /** Only for a song that is written out by hand in releases.ts */
  releaseId?: string;
  /** Also shows in the Live cover series on the home page. Its YouTube thumbnail must be HD. */
  liveCover?: boolean;
};

const art = (name: string) => `/releases/${name}.webp`;

/**
 * Every song on the site. Each one gets its own release page and plays in the live radio, in this order.
 * Give each song a different title, because the page's address is made from it.
 */
export const tracks: Track[] = [
  { id: 'Rdm_v1dMRcM', title: 'Nuhuru Heena', artist: 'Wolfer ft. Vishen Sanjana', artistIds: ['Wolfer', 'Vishensanajana'], date: '2023-06-24', seconds: 209.5, cover: art('Nuhuru_Heena') },
  { id: '0WbwxTb1i8s', title: 'Ran Samanalayo', artist: 'We Are Brothers', artistIds: ['WeAreBrothers'], kind: 'Cover', date: '2024-07-12', seconds: 266.1, releaseId: 'Ran_Samanalayo' },
  { id: 'oPUwAKngWE8', title: 'Bhawa Satana', artist: 'Deneth Viduranga & Wolfer', artistIds: ['Denethwiduranga', 'Wolfer'], date: '2024-08-09', seconds: 286.3, releaseId: 'Bhawa_Satana' },
  { id: '9OzZQic6UaI', title: 'Madiyama', artist: 'Wolfer ft. Oshen & Sanchali', artistIds: ['Wolfer', 'Oshenwalimuni'], date: '2021-10-29', seconds: 342.2, cover: art('Madiyama') },
  { id: 'sMJDh92HLjA', title: 'Kohe Ho Ma (Cover)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2024-12-08', seconds: 153.7, cover: art('Kohe_Ho_Ma'), note: 'Original song by Bashi and Yuki.' },
  { id: '0jhWgCxbEY8', title: 'Nuhuru Akase', artist: 'Deneth Viduranga & Wolfer', artistIds: ['Denethwiduranga', 'Wolfer'], date: '2024-12-13', seconds: 292.3, cover: art('Nuhuru_Akase'), note: 'Vocals, lyrics and melody by Deneth Viduranga. Music by Wolfer.' },
  { id: 'dcF1M8y63JM', title: 'Peaches (Wolfer Remix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2022-03-04', seconds: 149.2, cover: art('Peaches'), note: 'Original song by Justin Bieber.' },
  { id: 'UppSe4oBV1U', title: 'Isurumuni Pem', artist: 'Sarath Jayathunge', artistIds: [], date: '2024-10-14', seconds: 255.6, cover: art('Isurumuni_Pem') },
  { id: 'GJHN0AKgQlk', title: 'Diwyangana', artist: 'Wolfer ft. Oshen', artistIds: ['Wolfer', 'Oshenwalimuni'], date: '2023-01-20', seconds: 206.7, cover: art('Diwyangana') },
  { id: 'TVln_eoJa8M', title: 'Premiye Nuba', artist: 'Seniru Ruvith', artistIds: [], date: '2024-01-05', seconds: 357.3, releaseId: 'Premiye_Nuba' },
  { id: '-VXGgqRSsC8', title: 'Danunado', artist: 'Vishen & Sanjaya ft. SASi D', artistIds: ['Vishensanajana'], date: '2021-05-14', seconds: 344.6, cover: art('Danunado'), note: 'Lyrics by Sanjaya Maduranga. Music, mix and mastering by SASi D.' },
  { id: '89IGoMnVtvk', title: 'Viramayak (Cover)', artist: 'Vishvi Dilthara & Wolfer', artistIds: ['Vishvidilthara', 'Wolfer'], kind: 'Cover', date: '2021-08-21', seconds: 173.6, cover: art('Viramayak') },
  { id: '6Ew_oiyRHVM', title: 'Rider (Theme Song)', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2024-01-04', seconds: 172.3, cover: art('Rider'), note: 'The theme song of the film Rider.' },
  { id: 'BYfQRky_bsQ', title: 'Tum Hi Ho (Cover)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2022-03-30', seconds: 249.5, cover: art('Tum_Hi_Ho'), note: 'Original song from the film Aashiqui 2.' },
  { id: 'ZFqg7p8wN6k', title: 'Ra Pini Watunu', artist: 'Wolfer x Glazzy ft. Vishen & Vihanga', artistIds: ['Wolfer', 'Vishensanajana'], date: '2023-03-24', seconds: 232.4, cover: art('Ra_Pini_Watunu'), note: 'Lyrics by Vishen Sanjana.' },
  { id: 'e0n_HGAihA4', title: 'Hithin Alla', artist: 'Amila Ruwan', artistIds: [], date: '2023-08-17', seconds: 183.2, cover: art('Hithin_Alla'), note: 'Lyrics by Madhu Chatheeka, melody by Mujitha Mohan, music by Sasindu Diluranga.' },
  { id: 'zBMu0UtuyZI', title: 'Wolves (Wolfer Remix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2022-03-03', seconds: 186.8, cover: art('Wolves'), note: 'Original song by Selena Gomez and Marshmello.' },
  { id: '9CeeIkJ93Jg', title: 'Hansanariye', artist: 'Kavindu Nipun', artistIds: ['KavinduNipun'], date: '2021-02-25', seconds: 261, cover: art('Hansanariye') },
  { id: '-PgLUFg5B0E', title: 'Sihina Liya', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2023-12-23', seconds: 238.5, cover: art('Sihina_Liya') },
  { id: 'NaCdfX-D4Z4', title: 'Nela Ganumata (Cover)', artist: 'Seniru Ruvith', artistIds: [], kind: 'Cover', date: '2023-02-04', seconds: 255.7, cover: art('Nela_Ganumata'), note: 'Original song by Suneera Sumanga.' },
  { id: 'ijjEzJ4OdE4', title: 'Thamarasa (Cover)', artist: 'Oshada Vihanga', artistIds: ['OshadaVihanga'], kind: 'Cover', date: '2023-02-19', seconds: 187.4, cover: art('Thamarasa') },
  { id: '5Jxx7ZleD9Q', title: 'Adariye (Wolfer Remix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2020-12-14', seconds: 197.3, cover: art('Adariye'), note: 'Original song by Dhanith Sri.' },
  { id: 'IRzq_goswE4', title: 'Your Girl', artist: 'Wolfer ft. Sanchali Pramoda', artistIds: ['Wolfer'], date: '2023-02-24', seconds: 220, cover: art('Your_Girl') },
  { id: '6fRyK2bv-VI', title: 'Nihada Wu Ye (Cover)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2025-01-18', seconds: 185.4, cover: art('Nihada_Wu_Ye') },
  { id: 'YKgxFY8SXbY', title: 'Sneha Warsha', artist: 'Vishen ft. SASi D', artistIds: ['Vishensanajana'], date: '2021-08-18', seconds: 227.7, cover: art('Sneha_Warsha') },
  { id: '0zvGSTQg4TA', title: 'Sideways (Wolfer Extended Mix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2022-03-02', seconds: 214.7, cover: art('Sideways'), note: 'Original song by Illenium.' },
  { id: 'aT-blAeU-8c', title: 'Desert', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2022-04-04', seconds: 168.8, cover: art('Desert') },
  { id: '5karKEQoDZw', title: 'Thaniwennata Mage Lowe (Violin Cover)', artist: 'Bhagya Supun', artistIds: [], kind: 'Cover', date: '2024-10-12', seconds: 147.4, cover: art('Thaniwennata_Mage_Lowe') },
  { id: 'EyBn7kcWvi8', title: 'Mama Yanne Na', artist: 'Vishen Sanjana', artistIds: ['Vishensanajana'], date: '2022-05-04', seconds: 145, cover: art('Mama_Yanne_Na'), note: 'Music by Sasindu and Chamika.' },
  { id: '90ePQthyu1I', title: 'Shiwa Thandhawa', artist: 'Wolfer ft. Kavindu Nipun', artistIds: ['Wolfer', 'KavinduNipun'], date: '2021-07-05', seconds: 137.2, cover: art('Shiwa_Thandhawa') },
  { id: '6LXeMb12KU0', title: 'Ra Ahase (Cover)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2022-05-20', seconds: 213.3, cover: art('Ra_Ahase'), note: 'Original song by Billy Fernando.' },
  { id: 'kGFSJyFnyjE', title: 'Pizza (Wolfer Extended Mix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2022-03-02', seconds: 180.7, cover: art('Pizza'), note: 'Original song by Martin Garrix.' },
  { id: 'cUOsLJf6EUg', title: 'Dewaganak', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2021-08-02', seconds: 230.2, cover: art('Dewaganak') },
  { id: 'WPXraJoWomo', title: 'Maurya Rawaya', artist: 'Geeshan, Samadhi & Paarami', artistIds: [], date: '2020-05-28', seconds: 225.6, cover: art('Maurya_Rawaya'), note: 'The media song of Dharmasoka College. Lyrics by Shoba de Silwa, melody by Shaveen Krishantha, music by Sasindu Diluranga.' },
  { id: 'U_Lz_f8EqII', title: 'Unuhuma 3 x Kohe Yannada Ma (Mashup)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2023-10-11', seconds: 189.3, cover: art('Unuhuma_3') },
  { id: '-mgBCYT6WUU', title: 'Depiya Nagala (Short Cover)', artist: 'Parami Umayanga', artistIds: ['Paramiumayanga'], kind: 'Cover', date: '2021-11-24', seconds: 90, cover: art('Depiya_Nagala') },
  { id: 'hlX4fobPd3c', title: 'Squid Game (Wolfer Edit)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2022-01-09', seconds: 171.7, cover: art('Squid_Game') },
  { id: '9X-HkLFFNs4', title: 'Prathihari (Live)', artist: 'Hasiru Chathuranga', artistIds: ['hasiruchathuranga'], kind: 'Cover', date: '2024-03-29', seconds: 231.8, cover: art('Prathihari'), note: 'Recorded live on stage. Original song by Supun Perera.' },
  { id: '_-TYNBoWhy4', title: 'LSD', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2023-01-11', seconds: 185.4, cover: art('LSD') },
  { id: 'asoz94tScuQ', title: 'Build a Bitch (Wolfer Remix)', artist: 'Wolfer', artistIds: ['Wolfer'], kind: 'Remix', date: '2021-05-31', seconds: 140.3, cover: art('Build_a_Bitch'), note: 'Original song by Bella Poarch.' },
  { id: 'w7dRjYu2iVE', title: 'Mathaken', artist: 'Wolfer ft. Pavithra Dhananjani', artistIds: ['Wolfer'], date: '2022-06-24', seconds: 235.7, releaseId: 'MAthaken' },
  { id: 'QnbTYCVQQcI', title: 'Liyana', artist: 'Vishen, Buwaneka & Pavi ft. Wolfer', artistIds: ['Vishensanajana', 'Wolfer'], date: '2021-04-24', seconds: 260.7, releaseId: 'Liyana' },
  { id: 'WNmExbBZ7nQ', title: 'Hansiye', artist: 'Wolfer ft. Kavindu Nipun, Pavithra Dhananjani & Chamudi Dinara', artistIds: ['Wolfer', 'KavinduNipun'], date: '2022-02-18', seconds: 306.6, cover: art('Hansiye') },
  { id: 'dKHhZdM8R7g', title: 'Avilena Sithuvili', artist: 'Dheeshana ft. Dulangi', artistIds: [], date: '2021-10-31', seconds: 215.7, cover: art('Avilena_Sithuvili'), note: 'Rap lyrics by Prabod Madusanka. Mix and mastering by SD Music Productions.' },
  { id: 's_5dRk4_7ao', title: 'Sihineka', artist: 'Upeksha ft. SASi D', artistIds: [], date: '2021-09-26', seconds: 305.9, cover: art('Sihineka') },
  { id: 'aYOlC6cxWpA', title: 'Haguma', artist: 'Wolfer ft. Pavi', artistIds: ['Wolfer'], date: '2021-07-16', seconds: 252.4, cover: art('Haguma'), note: 'From the album Liyana. Lyrics by SASi D, rap lyrics by Chamudi Dinara, guitar by Oshen Walimuni.' },
  { id: 'bvkUAzeW9Pk', title: 'Supem Sinaha', artist: 'Parami Umayanga & Pavithra Dhananjani ft. SASi D', artistIds: ['Paramiumayanga'], date: '2021-02-13', seconds: 334.8, cover: art('Supem_Sinaha'), note: 'Lyrics, music, mix and mastering by SASi D. Guitar and sax by Oshen Walimuni.' },
  { id: 'Cv8ze1eSUFA', title: 'Liyana (Lyrics Video)', artist: 'Wolfer ft. Vishen, Buwaneka & Pavi', artistIds: ['Wolfer', 'Vishensanajana'], date: '2021-05-04', seconds: 243.3, cover: art('Liyana_Lyrics'), note: 'Lyrics by Buwaneka Hasaranga. Mix and mastering by SASi D.' },
  { id: 'p0XsLkbaK84', title: 'Sihinenwath Nuba', artist: 'Parami Umayanga ft. Sasi', artistIds: ['Paramiumayanga'], date: '2020-06-13', seconds: 258.1, cover: art('Sihinenwath_Nuba'), note: 'Lyrics and music by Sasindu Diluranga. Mix and mastering by SASi D.' },
  { id: '1ml_9kW3-lI', title: 'Ra Ahase', artist: 'Sarath Jayathunge', artistIds: [], date: '2022-11-21', seconds: 231.4, cover: art('Ra_Ahase_Sarath'), note: 'Lyrics and melody by Sarath Jayathunge. Music, mix and mastering by Sasindu Diluranga.' },
  { id: 'Q2linSQ1Am4', title: 'Paavi', artist: 'We Are Brothers', artistIds: ['WeAreBrothers', 'Wolfer', 'Oshenwalimuni', 'Vishensanajana'], date: '2023-07-06', seconds: 256.8, releaseId: 'Paavi' },
  { id: 'wbdVMC6G-jI', title: 'Kiri Kodu Hithata (Live Cover)', artist: 'We Are Brothers ft. Dahami Dananjana', artistIds: ['WeAreBrothers', 'DahamiDananjana'], kind: 'Cover', date: '2025-12-26', seconds: 281, cover: art('Kiri_Kodu_Hithata'), note: 'Original song by Nirosha Virajini. Mix and mastering by Sasindu Diluranga.', liveCover: true },
  { id: 'kdREcnxsEU8', title: 'Mashup 01 (Live Cover)', artist: 'We Are Brothers', artistIds: ['WeAreBrothers'], kind: 'Cover', date: '2025-10-10', seconds: 273.2, cover: art('Mashup_01'), note: 'From the Captain’s Ship Museum session. Mix and mastering by Sasindu Diluranga.', liveCover: true },
  { id: 'YAsN4fkV0LY', title: 'Saima Cut Wela (Live Cover)', artist: 'We Are Brothers ft. Dulaj Dhaneshwara', artistIds: ['WeAreBrothers'], kind: 'Cover', date: '2025-07-18', seconds: 223.4, cover: art('Saima_Cut_Wela'), note: 'From the Captain’s Ship Museum session. Original song by Sunil Perera and the Gypsies. Mix and mastering by Sasindu Diluranga.', liveCover: true },
];

/** The Live cover series, newest first */
export const liveCovers = tracks.filter((t) => t.liveCover).sort((a, b) => b.date.localeCompare(a.date));

/** Long recordings. They play on request and aren't part of the radio or the releases. */
export const sets: Track[] = [
  { id: 'MMS3axd4Flg', title: 'Live DJ session', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2023-01-09', seconds: 6146.5 },
  { id: '1StT8_GHV8o', title: 'Wolfer’s Radio', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2022-04-13', seconds: 2636 },
  { id: 'HNgXIeua_LA', title: 'Live at Sunfire Festival 2024', artist: 'Wolfer', artistIds: ['Wolfer'], date: '2024-02-27', seconds: 46.5 },
];

const loop = tracks.reduce((sum, t) => sum + t.seconds, 0);

/** What the radio plays at a given moment. It comes from the clock alone, so everyone gets the same answer. */
export function onAir(now = Date.now()) {
  let at = (now / 1000) % loop;
  let index = 0;
  while (at >= tracks[index].seconds && index < tracks.length - 1) at -= tracks[index++].seconds;
  return { track: tracks[index], at, left: tracks[index].seconds - at, next: tracks[(index + 1) % tracks.length] };
}

export const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  const [h, m, sec] = [Math.floor(t / 3600), Math.floor((t % 3600) / 60), String(t % 60).padStart(2, '0')];
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};
