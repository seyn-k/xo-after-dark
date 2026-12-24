import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { findLyrics } from './lyrics.js';

/** Seconds into the song now, carried forward between Spotify's updates. */
const now = ({ position, at, paused }) => (position + (paused ? 0 : performance.now() - at)) / 1000;

/** Lyrics that hang in the page beside the player and follow the song. */
export default function Lyrics({ song, seconds, clock }) {
  const [state, setState] = useState({ status: 'loading' });
  const [active, setActive] = useState(-1);
  const [offset, setOffset] = useState(0);
  const list = useRef(null);
  const { title, artist } = song;

  useEffect(() => {
    if (!seconds) return;
    let gone = false;
    setState({ status: 'loading' });
    setActive(-1);
    findLyrics({ title, artist, seconds }).then(
      (lyrics) => !gone && setState(lyrics ? { status: 'ready', lyrics } : { status: 'none' }),
      () => !gone && setState({ status: 'error' }),
    );
    return () => {
      gone = true;
    };
  }, [title, artist, seconds]);

  const lyrics = state.lyrics;
  const synced = Boolean(lyrics?.synced.length);

  useEffect(() => {
    if (!synced) return;
    const tick = () => {
      const time = now(clock.current) + 0.2;
      setActive(lyrics.synced.findLastIndex((line) => line.time <= time));
    };
    tick();
    const timer = setInterval(tick, 120);
    return () => clearInterval(timer);
  }, [synced, lyrics, clock]);

  useEffect(() => {
    if (!synced) return;
    const place = () => {
      const line = list.current?.children[Math.max(active, 0)];
      if (line) setOffset(line.offsetTop + line.offsetHeight / 2);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [synced, active]);

  const message = {
    loading: 'Finding the words…',
    none: 'No lyrics found for this one.',
    error: 'The lyrics could not load. Close and open them to try again.',
  }[state.status];
  const plain = lyrics && !synced ? lyrics.plain : [];

  return (
    <motion.aside
      aria-label={`Lyrics for ${title}`}
      className="lyrics"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {message && <p role="status" className="lyrics-note">{message}</p>}
      {synced && (
        <ol ref={list} className="lyrics-roll" style={{ transform: `translateY(${-offset}px)` }}>
          {lyrics.synced.map((line, i) => (
            <li key={`${line.time}-${i}`} data-near={Math.min(Math.abs(i - active), 4)} aria-current={i === active || undefined}>
              {line.text || '· · ·'}
            </li>
          ))}
        </ol>
      )}
      {plain.length > 0 && (
        <div className="lyrics-still" tabIndex={0}>
          <p className="mb-6 font-sans text-sm not-italic text-bone/80">
            No timing for this song, so scroll along.
          </p>
          {plain.map((line, i) => (
            <p key={i}>{line || '\u00a0'}</p>
          ))}
        </div>
      )}
    </motion.aside>
  );
}
