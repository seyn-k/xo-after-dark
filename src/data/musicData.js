/*
  XO AFTER DARK: every album, song, mood and era on the site lives in this file.

  ADD A SONG
    1. Copy `trackTemplate` into the `tracks` list and fill it in.
    2. To rank it, put its id in `topTracks`. The order there is the ranking.
    3. To put it on a cassette, put its id in `onRepeat`.
    4. For in-page playback, paste its Spotify share link as `spotify`.
       Without one, the song opens a Spotify search instead.
    Its `moods` decide which nights it appears under in the mood selector.

  ADD A NEW SONG TO THE HERO SLIDESHOW
    Add an entry to `latest`.

  ADD ARTWORK FOR A NEW RELEASE
    1. Drop a square image in artwork-source/, named after the release id
       (for example artwork-source/my-release.jpg).
    2. Run `npm run artwork`.
    3. Add the release to `otherReleases` and use its id as the track's `albumId`.

  Titles, years and tracklists were checked against the Apple Music catalogue.
*/

import { spotifyIds } from './spotifyIds.js';

export const ARTIST = 'The Weeknd';

export const spotifySearch = (title, artist = ARTIST) =>
  `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`)}`;

/* ---------- Artwork ---------- */

const files = import.meta.glob('../assets/albums/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Returns { src, srcSet } for a release id, or null if no artwork exists yet. */
export function getArtwork(id) {
  const url = (size) => files[`../assets/albums/${id}-${size}.webp`];
  if (!url(640)) return null;
  return {
    src: url(640),
    srcSet: [320, 640, 1200].filter(url).map((size) => `${url(size)} ${size}w`).join(', '),
  };
}

/* ---------- Latest songs: the hero slideshow, newest last ---------- */

const clips = import.meta.glob('../assets/hero/*.{mp4,webp}', { eager: true, query: '?url', import: 'default' });

/**
 * Fullscreen footage for a slide, from src/assets/hero/, or null. Name the files after the song id:
 * hong-kong.mp4, and hong-kong.webp for the still that shows while the clip loads.
 */
export function getFootage(id) {
  const src = clips[`../assets/hero/${id}.mp4`];
  return src ? { src, poster: clips[`../assets/hero/${id}.webp`] } : null;
}

/**
 * `video` is the official YouTube upload behind the "Watch video" button.
 * `scene`, from components/ui/scenes.jsx, fills the screen when the slide has no footage.
 */
export const latest = [
  {
    id: 'hong-kong',
    title: 'Hong Kong',
    lines: ['Hong', 'Kong'],
    artist: ARTIST,
    credit: 'The Weeknd with Faye Wong',
    released: 'October 2026',
    video: { id: 'hX9S94XsySk', label: 'official music video' },
    scene: 'neon-street',
    spotify: 'https://open.spotify.com/track/1824ElVTa8XiWOjOlujl81',
  },
  {
    id: 'my-only-vice',
    title: 'My Only Vice',
    lines: ['My only', 'vice'],
    artist: 'Justice, The Weeknd',
    credit: 'Justice and The Weeknd',
    released: 'December 2026',
    // The song's own upload is a still cover, so this is the official Game Awards performance.
    video: { id: 'casgaAIJcSs', label: 'live at The Game Awards' },
    scene: 'coast-road',
    spotify: 'https://open.spotify.com/track/4y7O0hMC3IlGnTrORMxj9f',
  },
];

/* ---------- Albums ---------- */

export const albums = [
  {
    id: 'house-of-balloons',
    title: 'House of Balloons',
    year: 2011,
    accent: '#B9B4AC',
    mood: 'The party after everyone should have gone home.',
    songs: ['High For This', 'What You Need', 'House of Balloons / Glass Table Girls', 'The Morning', 'Wicked Games', 'The Party & The After Party', 'Coming Down', 'Loft Music', 'The Knowing'],
  },
  {
    id: 'thursday',
    title: 'Thursday',
    year: 2011,
    accent: '#D8A45D',
    mood: 'Hazy, narcotic, and a little cruel.',
    songs: ['Lonely Star', 'Life of the Party', 'Thursday', 'The Zone (feat. Drake)', 'The Birds, Pt. 1', 'The Birds, Pt. 2', 'Gone', 'Rolling Stone', 'Heaven or Las Vegas'],
  },
  {
    id: 'echoes-of-silence',
    title: 'Echoes of Silence',
    year: 2011,
    accent: '#C4474F',
    mood: 'The coldest room in the house, at 5 a.m.',
    songs: ['D.D.', 'Montreal', 'Outside', 'XO / The Host', 'Initiation', 'Same Old Song (feat. Juicy J)', 'The Fall', 'Next', 'Echoes Of Silence'],
  },
  {
    id: 'kiss-land',
    title: 'Kiss Land',
    year: 2013,
    accent: '#3FD98B',
    mood: 'Green neon, hotel corridors, a city that is not home.',
    songs: ['Professional', 'The Town', 'Adaptation', 'Love In the Sky', 'Belong To the World', 'Live For (feat. Drake)', 'Wanderlust', 'Kiss Land', 'Pretty', 'Tears In the Rain'],
  },
  {
    id: 'beauty-behind-the-madness',
    title: 'Beauty Behind the Madness',
    year: 2015,
    accent: '#CFC9C0',
    mood: 'Torn paper, black and white, a star arriving.',
    songs: ['Real Life', 'Losers (feat. Labrinth)', 'Tell Your Friends', 'Often', 'The Hills', 'Acquainted', "Can't Feel My Face", 'Shameless', 'Earned It (Fifty Shades of Grey)', 'In the Night', 'As You Are', 'Dark Times (feat. Ed Sheeran)', 'Prisoner (feat. Lana Del Rey)', 'Angel'],
  },
  {
    id: 'starboy',
    title: 'Starboy',
    year: 2016,
    accent: '#FF3B5C',
    mood: 'Fast cars, red light, expensive loneliness.',
    songs: ['Starboy (feat. Daft Punk)', 'Party Monster', 'False Alarm', 'Reminder', "Rockin'", 'Secrets', 'True Colors', 'Stargirl Interlude (feat. Lana Del Rey)', 'Sidewalks (feat. Kendrick Lamar)', 'Six Feet Under', 'Love To Lay', 'A Lonely Night', 'Attention', 'Ordinary Life', 'Nothing Without You', 'All I Know (feat. Future)', 'Die For You', 'I Feel It Coming (feat. Daft Punk)'],
  },
  {
    id: 'my-dear-melancholy',
    title: 'My Dear Melancholy,',
    year: 2018,
    accent: '#E0703A',
    mood: 'Six songs for the week after it ends.',
    songs: ['Call Out My Name', 'Try Me', 'Wasted Times', 'I Was Never There', 'Hurt You', 'Privilege'],
  },
  {
    id: 'after-hours',
    title: 'After Hours',
    year: 2020,
    featured: true,
    accent: '#FF3030',
    mood: 'A red suit, a city that never dims, and a long drive away from yourself.',
    songs: ['Alone Again', 'Too Late', 'Hardest To Love', 'Scared To Live', 'Snowchild', 'Escape From LA', 'Heartless', 'Faith', 'Blinding Lights', 'In Your Eyes', 'Save Your Tears', 'Repeat After Me (Interlude)', 'After Hours', 'Until I Bleed Out'],
  },
  {
    id: 'dawn-fm',
    title: 'Dawn FM',
    year: 2022,
    accent: '#A98BD6',
    mood: 'A radio station playing at the end of the tunnel.',
    songs: ['Dawn FM', 'Gasoline', 'How Do I Make You Love Me?', 'Take My Breath', 'Sacrifice', 'A Tale By Quincy', 'Out of Time', 'Here We Go… Again (feat. Tyler, The Creator)', 'Best Friends', 'Is There Someone Else?', 'Starry Eyes', 'Every Angel is Terrifying', "Don't Break My Heart", "I Heard You're Married (feat. Lil Wayne)", 'Less Than Zero', 'Phantom Regret by Jim'],
  },
  {
    // Released as singles and one small set per episode, never as one album, so there is no
    // official cover for the whole. These are The Weeknd's songs, in release order; the sleeve is the Double Fantasy single's.
    id: 'the-idol',
    title: 'The Idol',
    year: 2023,
    accent: '#C3182B',
    mood: 'Songs from the HBO series: velvet, spotlight, and nobody to trust.',
    songs: ['Double Fantasy (feat. Future)', 'Popular (feat. Playboi Carti & Madonna)', 'The Lure (Main Theme)', 'Family (feat. Suzanna Son)', 'A Lesser Man', 'Take Me Back', 'One Of The Girls (feat. JENNIE & Lily Rose Depp)', 'Jealous Guy', 'Fill The Void (feat. Lily Rose Depp & Ramsey)', 'Like A God', 'False Idols (feat. Lil Baby & Suzanna Son)', 'Dollhouse (feat. Lily Rose Depp)'],
  },
  {
    id: 'hurry-up-tomorrow',
    title: 'Hurry Up Tomorrow',
    year: 2025,
    accent: '#D8A45D',
    mood: 'The curtain call, sung straight into the light.',
    songs: ['Wake Me Up', 'Cry For Me', "I Can't F*****g Sing", 'São Paulo', "Until We're Skin & Bones", 'Baptized In Fear', 'Open Hearts', 'Opening Night', 'Reflections Laughing', 'Enjoy The Show', 'Given Up On Me', "I Can't Wait To Get There", 'Timeless', 'Niagara Falls', 'Take Me Back To LA', 'Big Sleep', 'Give Me Mercy', 'Drive', 'The Abyss', 'Red Terror', 'Without a Warning', 'Hurry Up Tomorrow'],
  },
];

/** Releases by other artists that The Weeknd appears on. */
export const otherReleases = [
  {
    id: 'hyperion',
    title: 'Hyperion',
    artist: 'Gesaffelstein',
    year: 2019,
    accent: '#FF3030',
    mood: 'Black gloss and cold machinery.',
  },
  {
    id: 'we-still-dont-trust-you',
    title: "We Still Don't Trust You",
    artist: 'Future & Metro Boomin',
    year: 2024,
    accent: '#D9D4CD',
    mood: 'Midnight synths under a trap record.',
  },
];

const releases = [...albums, ...otherReleases];
export const getAlbum = (id) => releases.find((album) => album.id === id);

/* ---------- Tracks ---------- */

/** Copy this into `tracks`. Entries with no title are ignored. */
export const trackTemplate = {
  id: '', // unique, lowercase, dashes: 'blinding-lights'
  title: '', // 'Blinding Lights'
  artist: ARTIST, // or 'Gesaffelstein, The Weeknd'
  albumId: '', // an id from `albums` or `otherReleases`
  moods: [], // any of: after-hours, heartbreak, neon-nights, xo-classics, dawn
  spotify: '', // 'https://open.spotify.com/track/...' (optional, enables playback)
};

const track = (id, title, albumId, moods, artist = ARTIST, spotify) => ({ id, title, artist, albumId, moods, spotify });

export const tracks = [
  track('lost-in-the-fire', 'Lost in the Fire', 'hyperion', ['after-hours', 'neon-nights'], 'Gesaffelstein, The Weeknd', 'https://open.spotify.com/track/2vXKRlJBXyOcvZYTdNeckS'),
  track('we-still-dont-trust-you', "We Still Don't Trust You", 'we-still-dont-trust-you', ['neon-nights', 'after-hours'], 'Future, Metro Boomin, The Weeknd', 'https://open.spotify.com/track/7sVbKoBdhXtYCEOO6qC1SN'),

  track('high-for-this', 'High For This', 'house-of-balloons', ['xo-classics']),
  track('wicked-games', 'Wicked Games', 'house-of-balloons', ['xo-classics', 'heartbreak']),
  track('the-morning', 'The Morning', 'house-of-balloons', ['xo-classics']),
  track('the-zone', 'The Zone (feat. Drake)', 'thursday', ['xo-classics']),
  track('the-birds-pt-1', 'The Birds, Pt. 1', 'thursday', ['xo-classics']),
  track('montreal', 'Montreal', 'echoes-of-silence', ['xo-classics']),
  track('echoes-of-silence', 'Echoes Of Silence', 'echoes-of-silence', ['xo-classics', 'heartbreak']),

  track('wanderlust', 'Wanderlust', 'kiss-land', ['neon-nights']),
  track('belong-to-the-world', 'Belong To the World', 'kiss-land', ['after-hours']),

  track('the-hills', 'The Hills', 'beauty-behind-the-madness', ['after-hours']),
  track('often', 'Often', 'beauty-behind-the-madness', ['after-hours']),
  track('cant-feel-my-face', "Can't Feel My Face", 'beauty-behind-the-madness', ['neon-nights']),

  track('starboy', 'Starboy (feat. Daft Punk)', 'starboy', ['neon-nights']),
  track('die-for-you', 'Die For You', 'starboy', ['heartbreak']),
  track('i-feel-it-coming', 'I Feel It Coming (feat. Daft Punk)', 'starboy', ['neon-nights', 'dawn']),

  track('call-out-my-name', 'Call Out My Name', 'my-dear-melancholy', ['heartbreak']),
  track('i-was-never-there', 'I Was Never There', 'my-dear-melancholy', ['heartbreak', 'after-hours']),

  track('after-hours', 'After Hours', 'after-hours', ['after-hours', 'heartbreak']),
  track('blinding-lights', 'Blinding Lights', 'after-hours', ['neon-nights']),
  track('save-your-tears', 'Save Your Tears', 'after-hours', ['neon-nights', 'heartbreak']),
  track('until-i-bleed-out', 'Until I Bleed Out', 'after-hours', ['after-hours']),

  track('gasoline', 'Gasoline', 'dawn-fm', ['dawn']),
  track('take-my-breath', 'Take My Breath', 'dawn-fm', ['neon-nights', 'dawn']),
  track('out-of-time', 'Out of Time', 'dawn-fm', ['dawn', 'heartbreak']),
  track('starry-eyes', 'Starry Eyes', 'dawn-fm', ['dawn']),
  track('less-than-zero', 'Less Than Zero', 'dawn-fm', ['dawn']),

  track('open-hearts', 'Open Hearts', 'hurry-up-tomorrow', ['neon-nights', 'dawn']),
  track('hurry-up-tomorrow', 'Hurry Up Tomorrow', 'hurry-up-tomorrow', ['dawn']),
].filter((t) => t.title);

const byId = (id) => tracks.find((t) => t.id === id);

/** Senthil's ranking. First id is number one. */
export const topTracks = ['lost-in-the-fire', 'we-still-dont-trust-you'].map(byId).filter(Boolean);

/** Cassettes in the mixtape: one per record, in release order. Not a ranking. */
export const onRepeat = [
  'wicked-games',
  'the-zone',
  'montreal',
  'wanderlust',
  'the-hills',
  'starboy',
  'call-out-my-name',
  'blinding-lights',
  'out-of-time',
  'open-hearts',
].map(byId).filter(Boolean);

export const tracksByAlbum = (albumId) => tracks.filter((t) => t.albumId === albumId);
export const tracksByMood = (moodId) => tracks.filter((t) => t.moods.includes(moodId));

/* ---------- Playback ---------- */

/** Spotify URI for a song, or null if there is no id for it. */
export function songUri({ title, albumId, spotify }) {
  const own = spotify?.match(/track[/:](\w+)/)?.[1];
  if (own) return `spotify:track:${own}`;
  const index = getAlbum(albumId)?.songs?.indexOf(title) ?? -1;
  const id = spotifyIds[albumId]?.tracks?.[index];
  return id ? `spotify:track:${id}` : null;
}

/** What the player needs to know about a song. */
export const toSong = (song) => ({ title: song.title, artist: song.artist ?? ARTIST, uri: songUri(song) });

/** Every song on a release, in order. */
export function albumSongs(albumId) {
  const album = getAlbum(albumId);
  const songs = album.songs ? album.songs.map((title) => ({ title, albumId })) : tracksByAlbum(albumId);
  return songs.map(toSong);
}

/* ---------- Identity ---------- */

export const identity = [
  { id: 'artist', label: 'Favourite artist', value: 'The Weeknd', station: 'Artist' },
  { id: 'era', label: 'Favourite era', value: 'After Hours', station: 'Era' },
  { id: 'sound', label: 'Favourite sound', value: 'Alternative R&B / Synth-pop', station: 'Sound' },
  { id: 'mood', label: 'Listening mood', value: 'After midnight', station: 'Mood' },
];

/* ---------- Eras ---------- */

export const eras = [
  {
    id: 'trilogy',
    year: 2011,
    title: 'Trilogy era',
    albumIds: ['house-of-balloons', 'thursday', 'echoes-of-silence'],
    color: '#8C8780',
    text: 'Three free mixtapes in one year, from a voice nobody could put a face to. Smoke, samples and rooms with the lights off.',
    songs: ['Wicked Games', 'The Morning', 'The Zone (feat. Drake)', 'Montreal', 'Echoes Of Silence'],
  },
  {
    id: 'kiss-land',
    year: 2013,
    title: 'Kiss Land',
    albumIds: ['kiss-land'],
    color: '#1F9D63',
    text: 'The debut album. Tour life shot like a horror film, lit in toxic green.',
    songs: ['Professional', 'Belong To the World', 'Wanderlust', 'Kiss Land', 'Tears In the Rain'],
  },
  {
    id: 'beauty-behind-the-madness',
    year: 2015,
    title: 'Beauty Behind the Madness',
    albumIds: ['beauty-behind-the-madness'],
    color: '#77716A',
    text: 'The underground walks into the arena and keeps its shadow. Monochrome, ripped at the edges.',
    songs: ['The Hills', "Can't Feel My Face", 'Often', 'Acquainted', 'Angel'],
  },
  {
    id: 'starboy',
    year: 2016,
    title: 'Starboy',
    albumIds: ['starboy'],
    color: '#D3123C',
    text: 'The old hair is gone and the cross is neon. Luxury as armour, with Daft Punk at both ends of the record.',
    songs: ['Starboy (feat. Daft Punk)', 'Reminder', 'Party Monster', 'Die For You', 'I Feel It Coming (feat. Daft Punk)'],
  },
  {
    id: 'my-dear-melancholy',
    year: 2018,
    title: 'My Dear Melancholy,',
    albumIds: ['my-dear-melancholy'],
    color: '#B4481C',
    text: 'Back into the dark for six songs. Even the title stops at a comma.',
    songs: ['Call Out My Name', 'Try Me', 'Wasted Times', 'I Was Never There', 'Hurt You', 'Privilege'],
  },
  {
    id: 'after-hours',
    year: 2020,
    title: 'After Hours',
    albumIds: ['after-hours'],
    color: '#D71920',
    text: 'The red suit, the bandages, the city at speed. Synths built for headlights and choruses built for regret.',
    songs: ['Blinding Lights', 'After Hours', 'Save Your Tears', 'Heartless', 'In Your Eyes', 'Until I Bleed Out'],
  },
  {
    id: 'dawn-fm',
    year: 2022,
    title: 'Dawn FM',
    albumIds: ['dawn-fm'],
    color: '#654B88',
    text: 'An album broadcast as a radio station, hosted by Jim Carrey, for listeners stuck between the dark and whatever comes next.',
    songs: ['Gasoline', 'Take My Breath', 'Sacrifice', 'Out of Time', 'Less Than Zero'],
  },
  {
    id: 'hurry-up-tomorrow',
    year: 2025,
    title: 'Hurry Up Tomorrow',
    albumIds: ['hurry-up-tomorrow'],
    color: '#B57A34',
    text: 'The last part of the trilogy that began with After Hours. Morning, finally, and all that it costs.',
    songs: ['Wake Me Up', 'Cry For Me', 'Open Hearts', 'Timeless', 'Hurry Up Tomorrow'],
  },
];

/* ---------- Moods ---------- */

export const moods = [
  { id: 'after-hours', title: 'After Hours', text: 'Dark, emotional R&B.', color: '#D71920' },
  { id: 'heartbreak', title: 'Heartbreak', text: 'Melancholic tracks.', color: '#B4481C' },
  { id: 'neon-nights', title: 'Neon Nights', text: 'Synth-pop and energetic songs.', color: '#FF2D6B' },
  { id: 'xo-classics', title: 'XO Classics', text: 'Early Weeknd atmosphere.', color: '#8C8780' },
  { id: 'dawn', title: 'Dawn', text: 'Dreamy, futuristic sounds.', color: '#7E5FAB' },
];
