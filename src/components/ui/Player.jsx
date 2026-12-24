import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MicVocal, X } from 'lucide-react';
import { songByUri, spotifySearch } from '../../data/musicData.js';
import Lyrics from './Lyrics.jsx';

const SCRIPT = 'https://open.spotify.com/embed/iframe-api/v1';
// Spotify's previews run up to 30 seconds and start at an unknown point in the song.
const PREVIEW_SECONDS = 31;
// Lyrics are for personal use only, so they exist in `npm run dev` and never in a build.
const LYRICS_ENABLED = import.meta.env.DEV;
const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

// Spotify tints its player from the cover art. theme=0 asks for the dark version instead.
const darkUrl = (uri) => {
  const [, type, id] = uri.split(':');
  return `https://open.spotify.com/${type}/${id}?theme=0`;
};

let apiPromise;
/** Loads Spotify's iFrame API once, on the first play. */
function loadApi() {
  apiPromise ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onerror = () => {
      apiPromise = undefined;
      script.remove();
      reject(new Error('Spotify player did not load'));
    };
    document.body.append(script);
  });
  return apiPromise;
}

/** Spotify's own player, docked to the bottom of the page. */
function Dock({ item, controllerRef, onPlayback, onClose, canShowLyrics, lyricsOpen, onLyrics }) {
  const mount = useRef(null);
  const loaded = useRef(null);
  const progress = useRef(null);
  const [failed, setFailed] = useState(false);
  const { uri } = item;
  const wanted = useRef(uri);
  wanted.current = uri;

  useEffect(() => {
    let gone = false;
    let controller;
    // Spotify replaces the element it is given, so hand it one React does not own.
    const host = document.createElement('div');
    mount.current.append(host);

    loadApi().then(
      (api) => {
        if (gone) return;
        loaded.current = wanted.current;
        api.createController(host, { url: darkUrl(loaded.current), width: '100%', height: 80 }, (created) => {
          controller = created;
          if (gone) return created.destroy();
          let started = false;
          created.addListener('ready', () => {
            controllerRef.current = created;
            if (loaded.current !== wanted.current) {
              loaded.current = wanted.current;
              created.loadEntity(darkUrl(wanted.current));
            }
            if (!started) created.play();
            started = true;
          });
          created.addListener('playback_update', ({ data }) => {
            onPlayback(data);
            if (progress.current) progress.current.style.transform = `scaleX(${data.duration ? data.position / data.duration : 0})`;
          });
        });
      },
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
      controllerRef.current = null;
      controller?.destroy();
    };
  }, [controllerRef, onPlayback]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller || loaded.current === uri) return;
    loaded.current = uri;
    controller.loadEntity(darkUrl(uri));
    controller.play();
  }, [uri, controllerRef]);

  return (
    <motion.section
      aria-label="Spotify player"
      className="player-dock fixed inset-x-0 bottom-0 z-75 bg-linear-to-b from-[#1c0507] to-night px-3 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-10px_60px_rgb(215_25_32/0.35)]"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-wine/60">
        <div ref={progress} className="h-full origin-left scale-x-0 bg-neon shadow-[0_0_16px_2px_rgb(255_48_48/0.8)] transition-transform duration-1000 ease-linear" />
      </div>
      <div className="mx-auto flex max-w-4xl items-center gap-2">
        <div className="min-w-0 flex-1">
          {failed ? (
            <p role="alert" className="flex min-h-20 items-center">
              <span>
                The Spotify player could not load.{' '}
                <a className="underline underline-offset-4 hover:text-neon" href={spotifySearch(item.title, item.artist)} target="_blank" rel="noreferrer">
                  Open {item.title} on Spotify
                </a>
              </span>
            </p>
          ) : (
            <div ref={mount} className="min-h-20" />
          )}
          <p className="pt-1 text-center text-xs text-ash">
            Only hearing a preview?{' '}
            <a href="https://accounts.spotify.com/login" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-neon">
              Log in to Spotify
            </a>{' '}
            in this browser, then reload.
          </p>
        </div>
        {canShowLyrics && (
          <button
            type="button"
            onClick={onLyrics}
            aria-pressed={lyricsOpen}
            className={`flex size-11 shrink-0 flex-col items-center justify-center gap-0.5 text-xs transition duration-300 hover:text-neon ${lyricsOpen ? 'text-neon [filter:drop-shadow(0_0_8px_rgb(255_48_48/0.9))]' : ''}`}
          >
            <MicVocal size={20} aria-hidden="true" />
            Lyrics
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close player" className="grid size-11 shrink-0 place-items-center transition-colors hover:text-neon">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  );
}

export function PlayerProvider({ children, onLyricsOpen }) {
  const [item, setItem] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [fullSong, setFullSong] = useState(false);
  const [current, setCurrent] = useState({ uri: null, seconds: 0 });
  const controller = useRef(null);
  const clock = useRef({ position: 0, at: 0, paused: true });

  const onPlayback = useCallback((data) => {
    setPlaying(!data.isPaused);
    clock.current = { position: data.position, at: performance.now(), paused: data.isPaused || data.isBuffering };
    const seconds = Math.round(data.duration / 1000);
    if (!seconds) return;
    setFullSong(seconds > PREVIEW_SECONDS);
    setCurrent((was) => (was.uri === data.playingURI && was.seconds === seconds ? was : { uri: data.playingURI, seconds }));
  }, []);

  const toggle = useCallback(
    (uri, { title, artist }) => {
      if (!uri) return window.open(spotifySearch(title, artist), '_blank', 'noopener');
      if (item?.uri === uri) return controller.current?.togglePlay();
      setPlaying(false);
      setCurrent({ uri: null, seconds: 0 });
      clock.current = { position: 0, at: 0, paused: true };
      setItem({ uri, title, artist });
    },
    [item],
  );
  const close = useCallback(() => {
    setItem(null);
    setLyricsOpen(false);
    setFullSong(false);
    setPlaying(false);
  }, []);

  const toggleLyrics = () => {
    if (!lyricsOpen) onLyricsOpen?.();
    setLyricsOpen(!lyricsOpen);
  };
  const song = (current.uri && songByUri(current.uri)) ?? (item && { title: item.title, artist: item.artist ?? 'The Weeknd' });

  const value = useMemo(
    () => ({ toggle, isPlaying: (uri) => Boolean(uri) && playing && item?.uri === uri }),
    [toggle, playing, item],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {item && <div aria-hidden="true" className="h-28 bg-night" />}
      <AnimatePresence>
        {LYRICS_ENABLED && item && fullSong && lyricsOpen && <Lyrics key="lyrics" song={song} seconds={current.seconds} clock={clock} />}
      </AnimatePresence>
      <AnimatePresence>
        {item && (
          <Dock
            key="dock"
            item={item}
            controllerRef={controller}
            onPlayback={onPlayback}
            onClose={close}
            canShowLyrics={LYRICS_ENABLED && fullSong}
            lyricsOpen={lyricsOpen}
            onLyrics={toggleLyrics}
          />
        )}
      </AnimatePresence>
    </PlayerContext.Provider>
  );
}
