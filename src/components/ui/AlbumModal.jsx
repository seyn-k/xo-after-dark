import { useEffect, useLayoutEffect, useRef } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { ARTIST, albumUri, songUri, tracksByAlbum } from '../../data/musicData.js';
import Artwork from './Artwork.jsx';
import PlayButton from './PlayButton.jsx';
import SongLine from './SongLine.jsx';
import SpotifyLink from './SpotifyLink.jsx';

/** Opened sleeve. The cover grows out of the artwork that was clicked. */
export default function AlbumModal({ album, origin, onClose }) {
  const closeRef = useRef(null);
  const artRef = useRef(null);
  const reduced = useReducedMotion();
  const artist = album.artist ?? ARTIST;
  const songs = album.songs
    ? album.songs.map((title) => ({ title, artist, albumId: album.id }))
    : tracksByAlbum(album.id);

  useLayoutEffect(() => {
    if (!origin || reduced) return;
    const to = artRef.current.getBoundingClientRect();
    const controls = animate(
      artRef.current,
      {
        x: [origin.left + origin.width / 2 - (to.left + to.width / 2), 0],
        y: [origin.top + origin.height / 2 - (to.top + to.height / 2), 0],
        scale: [origin.height / to.height, 1],
      },
      { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
    );
    return () => controls.stop();
  }, [origin, reduced]);

  useEffect(() => {
    closeRef.current.focus({ preventScroll: true });
    document.documentElement.classList.add('is-locked');
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-title"
      className="fixed inset-0 z-70 overflow-y-auto overscroll-contain bg-night"
      style={{ '--tone': album.accent }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{ background: 'radial-gradient(70% 80% at 20% 45%, var(--tone), transparent 70%)' }}
      />
      <div className="gutter relative mx-auto grid min-h-full max-w-7xl items-center gap-8 pt-20 pb-36 md:grid-cols-2 md:gap-14 md:pt-16">
        <div ref={artRef} className="relative z-10 mx-auto w-full max-w-sm md:max-w-none">
          <Artwork id={album.id} sizes="(min-width: 768px) 45vw, 90vw" eager className="shadow-[0_40px_120px_-20px_rgb(0_0_0)]" />
        </div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
          <p className="text-ash">
            {artist}, {album.year}
          </p>
          <h2 id="album-title" className="headline mt-2 text-5xl md:text-6xl lg:text-7xl">{album.title}</h2>
          <p className="whisper mt-4 max-w-md text-2xl text-bone/90">{album.mood}</p>
          <ol className="mt-7 max-h-[38vh] overflow-y-auto border-y border-bone/15 pr-2 max-md:max-h-none" tabIndex={-1}>
            {songs.map((song, index) => (
              <li key={song.title}>
                <SongLine title={song.title} artist={song.artist} uri={songUri(song)}>
                  {album.songs && <span className="w-6 shrink-0 text-sm tabular-nums text-ash">{index + 1}</span>}
                  <span>{song.title}</span>
                </SongLine>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-3">
            <PlayButton title={`the album ${album.title}`} uri={albumUri(album.id)} label="Play album" />
            <SpotifyLink title={album.title} artist={artist} />
          </div>
        </motion.div>
      </div>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close album"
        className="fixed top-4 right-4 z-20 grid size-12 place-items-center border border-bone/25 bg-night/80 transition-colors hover:border-neon hover:text-neon md:top-6 md:right-8"
      >
        <X size={20} aria-hidden="true" />
      </button>
    </motion.div>
  );
}
