import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { albums } from '../data/musicData.js';
import Artwork from './ui/Artwork.jsx';
import { FadeUp, RevealLines } from './ui/Reveal.jsx';

const featured = albums.find((album) => album.featured) ?? albums[0];
const shelf = albums.filter((album) => album !== featured);

function Featured({ onOpen }) {
  return (
    <button
      type="button"
      onClick={(event) => onOpen(featured.id, event)}
      aria-label={`Open ${featured.title}, ${featured.year}`}
      className="art-zoom group relative mt-14 grid w-full items-center text-left md:mt-20 md:grid-cols-12"
    >
      <span aria-hidden="true" className="absolute -inset-x-10 inset-y-0 bg-[radial-gradient(50%_55%_at_60%_50%,rgb(215_25_32/0.5),transparent_75%)]" />
      <Artwork
        id={featured.id}
        sizes="(min-width: 768px) 58vw, 92vw"
        decorative
        className="shadow-[0_0_120px_-20px_rgb(215_25_32/0.7)] transition-shadow duration-1000 group-hover:shadow-[0_0_160px_-10px_rgb(255_48_48/0.8)] md:col-span-7 md:col-start-6 md:row-start-1"
      />
      <span className="relative z-10 block max-md:-mt-[0.55em] max-md:text-[23vw] md:col-span-9 md:col-start-1 md:row-start-1">
        <span className="headline block text-[23vw] leading-[0.95] md:text-[15vw]">
          After
          <br />
          <span className="neon-text">Hours</span>
        </span>
        <span className="mt-5 block max-w-xs text-base md:mt-8">
          <span className="whisper block text-2xl md:text-3xl">{featured.mood}</span>
          <span className="mt-4 flex items-center gap-3 text-ash transition-colors group-hover:text-bone">
            <Maximize2 size={16} aria-hidden="true" />
            {featured.year}, open the sleeve
          </span>
        </span>
      </span>
    </button>
  );
}

function Shelf({ onOpen }) {
  const [active, setActive] = useState(5);
  return (
    <ul className="hidden h-[min(42vw,38rem)] gap-1.5 lg:flex">
      {shelf.map((album, i) => {
        const open = i === active;
        return (
          <li key={album.id} data-open={open} className="spine relative overflow-hidden bg-soot" style={{ '--tone': album.accent }}>
            <button
              type="button"
              className="absolute inset-0 text-left focus-visible:-outline-offset-4"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={(event) => onOpen(album.id, event)}
              aria-label={`Open ${album.title}, ${album.year}. ${album.mood}`}
            >
              <span className="absolute inset-y-0 left-1/2 block aspect-square h-full min-w-full -translate-x-1/2">
                <Artwork id={album.id} sizes="42vw" decorative className="size-full" />
              </span>
              <span
                className={`headline absolute bottom-5 left-1/2 -translate-x-1/2 rotate-180 text-2xl whitespace-nowrap transition-opacity duration-500 [writing-mode:vertical-rl] ${open ? 'opacity-0' : 'opacity-100'}`}
              >
                {album.title}
              </span>
              <span
                className={`absolute inset-x-0 bottom-0 block bg-linear-to-t from-night via-night/85 to-transparent px-7 pt-28 pb-7 transition-opacity duration-500 ${open ? 'opacity-100 delay-300' : 'opacity-0'}`}
              >
                <span className="block w-[34vw] max-w-lg">
                  <span className="headline block text-5xl">{album.title}</span>
                  <span className="mt-2 block text-bone/85">
                    {album.year}. <span className="whisper text-xl">{album.mood}</span>
                  </span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Grid({ onOpen }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:hidden">
      {shelf.map((album) => (
        <li key={album.id}>
          <button type="button" onClick={(event) => onOpen(album.id, event)} className="art-zoom block w-full text-left">
            <Artwork id={album.id} sizes="(min-width: 640px) 30vw, 45vw" decorative />
            <span className="headline mt-3 block text-xl">{album.title}</span>
            <span className="block text-sm text-ash">{album.year}</span>
            <span className="whisper mt-1 block text-lg text-bone/85">{album.mood}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function AlbumUniverse({ onOpen }) {
  return (
    <section id="albums" className="relative overflow-hidden py-24 md:py-36">
      <div className="gutter relative">
        <RevealLines lines={['The album', 'universe.']} className="headline headline-xl" />
        <FadeUp>
          <Featured onOpen={onOpen} />
        </FadeUp>
        <FadeUp className="mt-24 md:mt-32">
          <Shelf onOpen={onOpen} />
          <Grid onOpen={onOpen} />
        </FadeUp>
      </div>
    </section>
  );
}
