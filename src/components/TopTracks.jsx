import { getAlbum, getArtwork, toSong, topTracks } from '../data/musicData.js';
import Artwork from './ui/Artwork.jsx';
import PlayAll from './ui/PlayAll.jsx';
import PlayButton from './ui/PlayButton.jsx';
import QueueButton from './ui/QueueButton.jsx';
import SpotifyLink from './ui/SpotifyLink.jsx';
import { FadeUp, RevealLines } from './ui/Reveal.jsx';

const songs = topTracks.map(toSong);

function Row({ track, rank, onOpen }) {
  const album = getAlbum(track.albumId);
  const art = getArtwork(track.albumId);

  return (
    <li className="group relative overflow-hidden border-t border-bone/15 last:border-b">
      {art && (
        <img
          src={art.src}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full scale-125 object-cover opacity-0 blur-2xl transition duration-1000 ease-film group-focus-within:opacity-30 group-hover:scale-110 group-hover:opacity-30"
        />
      )}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-[linear-gradient(to_right,rgb(139_0_0/0.75),transparent_75%)] transition-transform duration-1000 ease-film group-focus-within:scale-x-100 group-hover:scale-x-100"
      />
      <div className="gutter relative grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-6 py-10 md:gap-x-10 lg:grid-cols-[minmax(7rem,14vw)_auto_1fr_auto] lg:py-14">
        <span aria-label={`Number ${rank}`} className="headline outline-text text-[clamp(6rem,15vw,15rem)] leading-none transition duration-700 group-hover:text-neon group-hover:[text-shadow:0_0_60px_rgb(255_48_48/0.6)]">
          {rank}
        </span>
        <button
          type="button"
          onClick={(event) => onOpen(track.albumId, event)}
          aria-label={`Open ${album.title}`}
          className="art-zoom w-32 justify-self-end transition-transform duration-700 ease-film group-hover:-rotate-2 sm:w-44 lg:w-52"
        >
          <Artwork id={track.albumId} sizes="208px" decorative />
        </button>
        <div className="max-lg:col-span-2">
          <h3 className="headline text-[clamp(2.4rem,5vw,5rem)] transition-[letter-spacing] duration-700">{track.title}</h3>
          <p className="mt-3 text-lg">{track.artist}</p>
          <p className="text-ash">
            {album.title}, {album.year}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 max-lg:col-span-2 lg:flex-col">
          <PlayButton song={songs[rank - 1]} list={songs} />
          <QueueButton song={songs[rank - 1]} label="Add to queue" className="border border-bone/35 px-5 text-sm font-medium hover:border-neon" />
          <SpotifyLink title={track.title} artist={track.artist} />
        </div>
      </div>
    </li>
  );
}

export default function TopTracks({ onOpen }) {
  return (
    <section id="never-skip" className="relative py-24 md:py-36">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_40%_at_80%_38%,rgb(139_0_0/0.45),transparent_70%)]" />
      <div className="gutter relative">
        <RevealLines lines={['The songs', 'I never skip.']} className="headline headline-xl" />
        <PlayAll songs={songs} name="the songs I never skip" className="mt-8" />
      </div>
      <FadeUp className="relative mt-14 md:mt-20">
        <ol>
          {topTracks.map((track, i) => (
            <Row key={track.id} track={track} rank={i + 1} onOpen={onOpen} />
          ))}
        </ol>
      </FadeUp>
    </section>
  );
}
