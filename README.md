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
| `artists.ts` | Artists, biographies, links, Spotify and YouTube players |
| `releases.ts` | Songs, cover art, track lists |
| `studios.ts` | Studios, photos, equipment, contact details |
| `pricing.ts` | Packages, add-ons, advance payments |
| `platforms.ts` | The "Earn from your music" page |
| `site.ts` | Address, phone, email, menu |

Pictures go in `public/artists`, `public/releases` and `public/studios`.
A release without a `cover` gets one designed from its title.
Parts without content (a biography, a track list, studio photos) are left off the page until you add them.

Colours and type are at the top of `src/app/globals.css`.

## Forms

Without any setup, the forms open the visitor's email app with the message filled in.

To send straight from the site, create an [EmailJS](https://dashboard.emailjs.com) service and a template that uses
`{{to_email}}`, `{{subject}}` and `{{message}}`. Copy `.env.example` to `.env.local`, fill in the three keys and
restart. Messages go to `formsTo` in `src/data/site.ts`.

## Put it online

Set `NEXT_PUBLIC_SITE_URL` to the site's address so links shared on social media show the right picture.
