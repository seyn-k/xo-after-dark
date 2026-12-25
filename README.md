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
so the feature runs only in `npm run dev` and the desktop icon, and is left out of the published site.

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

## Desktop icon (Windows)

`npm run app` makes a personal build with lyrics and puts an XO After Dark icon on the desktop.
The icon opens the site in a Chrome or Edge window through Node, with no terminal, and the hidden server stops shortly after the window closes.
It needs internet for Spotify. Run the command again after changing the site or moving this folder. Do not publish `release/`: it includes lyrics.

## Hero slideshow

Songs come from `latest` in `src/data/musicData.js`. "Watch video" opens the official upload in YouTube's own player; no copies are stored here.
Each slide fills the screen with a drawn scene. To use real footage instead, add `src/assets/hero/<song id>.mp4`: a short, silent 1080p clip under about 8 MB that you made or that has a free licence.
Add its first frame as `<song id>.webp` too, which shows while the clip loads.

Current footage, both edited, from Mixkit under its Stock Video Free License:
[neon signs](https://mixkit.co/free-stock-video/neon-signs-with-japanese-letters-4447/) and [night drive](https://mixkit.co/free-stock-video/timelapse-of-a-drive-through-the-city-streets-at-night-50989/).
