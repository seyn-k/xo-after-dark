# XO AFTER DARK

A personal listening archive by Senthil Kumar. React, Vite, Tailwind CSS, Framer Motion, Lucide.

```
npm install
npm run dev       # http://localhost:5210
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## Add a song

Everything lives in `src/data/musicData.js`.

1. Add a `track(...)` line to `tracks` (or copy `trackTemplate`). `moods` decides where it shows in the mood selector.
2. To rank it, add its id to `topTracks`. The order there is the ranking.
3. To put it on a cassette, add its id to `onRepeat`.

4. To play it on the site, give it a `spotify` share link. Album songs already have ids in `src/data/spotifyIds.js`.

## Playback

Play buttons load Spotify's official embed player (iFrame API). No API key or backend.
Listeners logged in to Spotify in the same browser get full songs; others may get short previews.
The queue, shuffle and auto-advance are the site's own (`src/components/ui/queue.js`): Spotify's embed has none.
The Spotify script loads only after the first play click.

## Lyrics

The Lyrics button in the player looks up the current song on [LRCLIB](https://lrclib.net) and follows the playback time.
It appears only while a full song plays, not during previews.
Nothing is stored in this project. Lyrics are copyrighted and LRCLIB is not a licensed provider,
so the feature runs only in `npm run dev` and is left out of every production build.

## Add artwork

Put a square image in `artwork-source/` (create it if missing, it is not in git), named after the release id, then run `npm run artwork`.
A release with no image shows a typographic sleeve instead of a broken picture.

## Deploy

Every push to `main` publishes the site to GitHub Pages (see `.github/workflows/deploy.yml`).

Vercel also works: import the repository and it detects Vite.

## Credits

- Album data and covers: Apple Music catalogue. Covers belong to their respective owners.
- Street photograph: "Traffic lights", rawpixel, CC0.
- XO logo: [XO - 2.gif](https://commons.wikimedia.org/wiki/File:XO_-_2.gif) by YoungTunechiJr, Wikimedia Commons, CC BY-SA 4.0, traced to a vector. The mark belongs to XO.
