# SD Music Records

The SD Music Records website, built with Next.js (App Router), React and TypeScript.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000.

`npm run build` makes the production version and `npm run start` serves it.
`npm run typecheck` and `npm run lint` check the code.

## Change the content

All text and prices live in `src/data`. The pages update themselves.

| File | What it holds |
|---|---|
| `artists.ts` | Artists, biographies, links, Spotify ids |
| `tracks.ts` | Every song: its release page, its card and the live radio all come from here |
| `releases.ts` | Only releases that need their own text or track list |
| `studios.ts` | Studios, photos, equipment, contact details |
| `pricing.ts` | Packages, add-ons, advance payments |
| `platforms.ts` | The "Earn from your music" page |
| `forms.ts` | The questions in each form |
| `site.ts` | Address, phone, email, menu |

Pictures go in `public/artists`, `public/releases` and `public/studios`.
A release without a `cover` gets one designed from its title.
Parts without content (a biography, a track list, studio photos) are left off the page until you add them.

Colours and type are at the top of `src/app/globals.css`.

## Add a song

Copy a line in `tracks.ts` and change these parts. The song then gets a release page, a card and a place in the radio.

- `id`: the part after `v=` in the YouTube link. The video must allow embedding.
- `title`: different from every other song, because the page's address is made from it.
- `artistIds`: ids from `artists.ts`, so the song shows on those artists' pages. Use `[]` for a guest.
- `kind`: `'Cover'` or `'Remix'`. Leave it out for an original.
- `date`: the day it came out. The newest songs come first.
- `seconds`: must match the video's length, or the radio drifts.
- `cover`: a square picture in `public/releases`. Leave it out to get one designed from the title.
- `liveCover`: `true` also puts the song in the Live cover series on the home page.

## Live radio

`/listen` plays every song in `tracks.ts` one after another, all day. The position comes from the clock, so everyone
hears the same moment. Nothing plays until the visitor presses a button.

YouTube requires its player to stay visible and at least 200 x 200 pixels, so don't hide or shrink it.

To show an artist's Spotify player, set `spotifyId` in `artists.ts` (the part after `/artist/` in the Spotify link).

## Music tools

`/tools/editor` is a multitrack editor and `/tools/merge` joins songs. Both run in the visitor's browser with the Web Audio
API, so uploads and recordings never reach the server. The editor keeps the last project in the browser's IndexedDB.

- `src/lib/studio/engine.ts`: playing, effects and the WAV export. Both tools use it.
- `src/lib/studio/library.ts`: decoding, size limits and saving.
- `src/app/api/audio/route.ts`: fetches audio from a pasted link. It refuses private addresses, anything that isn't audio,
  and services that don't allow it (`src/lib/studio/links.ts`).

## Forms

Every form is saved in MongoDB, in the `submissions` collection. Copy `.env.example` to `.env.local`, fill in
`MONGODB_URI` and `MONGODB_DB`, then restart. Never commit `.env.local`.

To read them, open the cluster in MongoDB Atlas and choose Browse Collections. If the database can't be reached, the
visitor is offered an email with the message filled in.

To also get each form by email, create an [EmailJS](https://dashboard.emailjs.com) service and a template that uses
`{{to_email}}`, `{{subject}}` and `{{message}}`, and fill in its three keys. Messages go to `formsTo` in
`src/data/site.ts`.

## Put it online

The host must run Node.js, because the forms need a server. Give it the same settings as `.env.local`, and allow it
under Network Access in MongoDB Atlas.

Set `NEXT_PUBLIC_SITE_URL` to the site's address so links shared on social media show the right picture.
