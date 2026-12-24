import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { getAlbum, onRepeat, spotifySearch, toSong } from '../data/musicData.js';
import Artwork from './ui/Artwork.jsx';
import PlayAll from './ui/PlayAll.jsx';
import QueueButton from './ui/QueueButton.jsx';
import { usePlayer } from './ui/Player.jsx';
import { FadeUp, RevealLines } from './ui/Reveal.jsx';

const songs = onRepeat.map(toSong);

function Tape({ track }) {
  const album = getAlbum(track.albumId);
  const song = toSong(track);
  const { isPlaying, toggle } = usePlayer();
  const playing = isPlaying(song.uri);
  const Icon = playing ? Pause : Play;

  return (
    <div className="w-[min(80vw,25rem)] py-6" style={{ '--tone': album.accent }}>
      <button
        type="button"
        onClick={() => toggle(song, songs)}
        aria-label={`${playing ? 'Pause' : 'Play'} ${track.title}, from ${album.title}`}
        data-playing={playing}
        className="tape-link group block w-full text-left"
      >
        <span className="tape block rounded-xl p-4">
          <span className="block overflow-hidden rounded-md" style={{ background: 'color-mix(in srgb, var(--tone) 82%, #000)' }}>
            <span className="flex h-36 bg-bone text-night">
              <Artwork id={album.id} sizes="144px" decorative className="h-full shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col justify-between p-3.5">
                <span className="headline line-clamp-3 text-2xl">{track.title}</span>
                <span className="block border-t border-night/30 pt-1.5 text-sm leading-tight">{album.title}</span>
              </span>
            </span>
            <span className="flex justify-center py-4">
              <span className="flex h-16 w-3/5 items-center justify-between rounded-full bg-night px-3 shadow-[inset_0_2px_10px_#000]">
                <span className="reel size-11" />
                <span className="h-7 flex-1 mx-3 rounded-sm bg-[linear-gradient(to_right,#3a2018_35%,#141416_35%)]" />
                <span className="reel size-11" />
              </span>
            </span>
          </span>
          <span className="mx-auto mt-4 flex h-9 w-3/5 items-center justify-between rounded-t-md bg-white/6 px-6">
            <span className="size-2.5 rounded-full bg-night" />
            <span className="size-2.5 rounded-full bg-night" />
            <span className="size-2.5 rounded-full bg-night" />
          </span>
        </span>
        <span className={`mt-5 flex items-center gap-2 transition-colors duration-500 ${playing ? 'text-neon' : 'group-hover:text-neon'}`}>
          <Icon size={16} fill="currentColor" aria-hidden="true" />
          {playing ? 'Playing' : 'Play this tape'}
        </span>
      </button>
      <div className="flex items-center gap-6 text-sm text-ash">
      <QueueButton song={song} label="Add to queue" />
      <a
        href={spotifySearch(track.title, track.artist)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Search Spotify for ${track.title} (opens in a new tab)`}
        className="inline-flex min-h-11 items-center transition-colors hover:text-neon"
      >
        Search on Spotify
      </a>
      </div>
    </div>
  );
}

export default function OnRepeat() {
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    const sync = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    const resize = new ResizeObserver(sync);
    resize.observe(el);
    return () => {
      el.removeEventListener('scroll', sync);
      resize.disconnect();
    };
  }, []);

  const step = (direction) => {
    const card = rail.current.querySelector('li');
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.current.scrollBy({ left: direction * (card.offsetWidth + 32), behavior: smooth ? 'smooth' : 'auto' });
  };

  const control =
    'grid size-12 place-items-center border border-bone/30 transition duration-300 enabled:hover:border-neon enabled:hover:text-neon enabled:hover:shadow-[0_0_24px_rgb(255_48_48/0.5)] disabled:opacity-30';

  return (
    <section id="mixtape" className="relative overflow-hidden bg-soot py-24 md:py-36">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_15%_100%,rgb(101_75_136/0.35),transparent_70%),linear-gradient(to_bottom,var(--color-night),transparent_20%,transparent_80%,var(--color-night))]" />
      <div className="gutter relative flex flex-wrap items-end justify-between gap-8">
        <div>
          <RevealLines lines={['The XO mixtape', 'On repeat']} className="headline text-[clamp(3rem,8.5vw,8.5rem)]" />
          <p className="mt-5 max-w-md text-lg text-ash">One cassette from every record, in the order they came out.</p>
          <PlayAll songs={songs} name="the XO mixtape" label="Play the mixtape" className="mt-6" />
        </div>
        <div className="flex gap-3">
          <button type="button" className={control} onClick={() => step(-1)} disabled={edge.start} aria-label="Previous cassettes">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className={control} onClick={() => step(1)} disabled={edge.end} aria-label="Next cassettes">
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <FadeUp className="relative mt-8 md:mt-12">
        <ul
          ref={rail}
          aria-label="Mixtape"
          className="no-scrollbar gutter flex snap-x snap-proximity gap-8 overflow-x-auto scroll-px-[clamp(1.25rem,4.5vw,5rem)]"
        >
          {onRepeat.map((track) => (
            <li key={track.id} className="shrink-0 snap-start">
              <Tape track={track} />
            </li>
          ))}
        </ul>
      </FadeUp>
    </section>
  );
}
