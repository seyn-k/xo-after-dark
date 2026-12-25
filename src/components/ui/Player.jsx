import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ListMusic, MicVocal, Shuffle, SkipBack, SkipForward, X } from 'lucide-react';
import { spotifySearch } from '../../data/musicData.js';
import Lyrics from './Lyrics.jsx';
import QueuePanel from './QueuePanel.jsx';
import { createDecks } from './decks.js';
import { emptyQueue, queueReducer } from './queue.js';

const SCRIPT = 'https://open.spotify.com/embed/iframe-api/v1';
// Spotify's previews run up to 30 seconds and start at an unknown point in the song.
const PREVIEW_SECONDS = 31;
// Lyrics are for personal use only: they exist in `npm run dev` and the desktop icon, never in a published build.
const LYRICS_ENABLED = import.meta.env.DEV || import.meta.env.VITE_LYRICS === 'on';
// Wait until a song is under way before loading the one after it.
const CUE_AFTER = 3000;
const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

// Spotify tints its player from the cover art. theme=0 asks for the dark version instead.
const darkUrl = (uri) => {
  const [, type, id] = uri.split(':');
  return `https://open.spotify.com/${type}/${id}?theme=0`;
};

const track = ({ key, uri }) => ({ key, url: darkUrl(uri) });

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

const iconButton =
  'relative flex h-11 min-w-11 shrink-0 flex-col items-center justify-center gap-0.5 text-xs transition duration-300 enabled:hover:text-neon disabled:opacity-30';
const lit = 'text-neon [filter:drop-shadow(0_0_8px_rgb(255_48_48/0.9))]';

/** Spotify's own player, docked to the bottom of the page, with the queue controls. */
function Dock({ item, next, playing, controllerRef, onPlayback, preview, controls, children }) {
  const mount = useRef(null);
  const progress = useRef(null);
  const [failed, setFailed] = useState(false);
  const wanted = useRef(item);
  wanted.current = item;

  useEffect(() => {
    let gone = false;
    let decks;
    loadApi().then(
      (api) => {
        if (gone) return;
        decks = createDecks({
          api,
          mount: mount.current,
          onPlayback(data) {
            onPlayback(data);
            if (progress.current) progress.current.style.transform = `scaleX(${data.duration ? data.position / data.duration : 0})`;
          },
          onSwitch() {
            if (progress.current) progress.current.style.transform = 'scaleX(0)';
          },
        });
        controllerRef.current = decks;
        decks.play(track(wanted.current));
      },
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
      controllerRef.current = null;
      decks?.destroy();
    };
  }, [controllerRef, onPlayback]);

  useEffect(() => {
    controllerRef.current?.play(track(item));
  }, [item, controllerRef]);

  useEffect(() => {
    if (!playing || !next) return undefined;
    const timer = setTimeout(() => controllerRef.current?.cue(track(next)), CUE_AFTER);
    return () => clearTimeout(timer);
  }, [playing, next, controllerRef]);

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
      {children}
      <div className="mx-auto flex max-w-5xl flex-col-reverse gap-x-3 md:flex-row md:items-center">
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
            <div ref={mount} className="grid min-h-20" />
          )}
          {preview && (
            <p className="pt-1 text-center text-xs text-ash">
              Playing previews.{' '}
              <a href="https://accounts.spotify.com/login" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-neon">
                Log in to Spotify
              </a>{' '}
              in this browser, then reload.
            </p>
          )}
        </div>
        {controls}
      </div>
    </motion.section>
  );
}

export function PlayerProvider({ children, onLyricsOpen }) {
  const [queue, dispatch] = useReducer(queueReducer, emptyQueue);
  const [playing, setPlaying] = useState(false);
  const [panel, setPanel] = useState(null); // 'lyrics' or 'queue'
  const [seconds, setSeconds] = useState(0);
  const [fullSong, setFullSong] = useState(false);
  const controller = useRef(null);
  const clock = useRef({ position: 0, at: 0, paused: true });
  // True once the current song has been heard before its end, so that late
  // messages about the previous song cannot skip this one.
  const armed = useRef(false);
  const handoff = useRef(0);

  const { entries, index, shuffle } = queue;
  const item = entries[index] ?? null;
  const live = useRef(queue);
  live.current = queue;

  // A layout effect, so this happens before the dock loads the next song.
  useLayoutEffect(() => {
    armed.current = false;
    clearTimeout(handoff.current);
    clock.current = { position: 0, at: 0, paused: true };
    setPlaying(false);
    setSeconds(0);
  }, [item?.key]);

  const onPlayback = useCallback((data) => {
    const { position, duration, isPaused, isBuffering } = data;
    clearTimeout(handoff.current);
    // Spotify sends no "ended" event. A song is over when its position reaches its
    // length, or when it stops back at zero after nearly finishing.
    const rewound = isPaused && position === 0 && clock.current.position > duration - 2500;
    const ended = duration > 0 && armed.current && (position >= duration - 50 || rewound);
    if (ended) {
      armed.current = false;
      clock.current = { position: duration, at: performance.now(), paused: true };
      setPlaying(false);
      dispatch({ type: 'go', index: live.current.index + 1 });
      return;
    }
    if (duration > 0 && position < duration - 1500 && !isPaused && !isBuffering) armed.current = true;
    if (duration > 0 && position >= duration - 50) return;

    // Near the end, start the next song a moment early, so that no silence falls between them.
    const following = live.current.index + 1;
    const lead = controller.current?.leadFor(live.current.entries[following]?.key) ?? null;
    if (lead !== null && armed.current && !isPaused && !isBuffering && duration - position < 2500) {
      handoff.current = setTimeout(() => dispatch({ type: 'go', index: following }), Math.max(duration - position - lead, 0));
    }

    setPlaying(!isPaused);
    clock.current = { position, at: performance.now(), paused: isPaused || isBuffering };
    const length = Math.round(duration / 1000);
    if (!length) return;
    setFullSong(length > PREVIEW_SECONDS);
    setSeconds(length);
  }, []);

  /** Plays or pauses a song. Given the `list` it belongs to, playback carries on through it. */
  const toggle = useCallback((song, list) => {
    if (!song.uri) return window.open(spotifySearch(song.title, song.artist), '_blank', 'noopener');
    const { entries: now, index: at } = live.current;
    if (now[at]?.uri === song.uri) {
      const { position } = clock.current;
      const finished = position > 0 && clock.current.paused && !armed.current;
      return finished ? controller.current?.restart() : controller.current?.togglePlay();
    }
    const songs = (list ?? [song]).filter((s) => s.uri);
    dispatch({ type: 'start', songs, at: Math.max(songs.findIndex((s) => s.uri === song.uri), 0) });
  }, []);
  const playAll = useCallback((songs, mix) => dispatch({ type: 'start', songs, shuffle: mix }), []);
  const pause = useCallback(() => controller.current?.pause(), []);
  const add = useCallback((song) => dispatch({ type: 'add', song }), []);

  const back = () => {
    if (index === 0 || clock.current.position > 3000) controller.current?.restart();
    else dispatch({ type: 'go', index: index - 1 });
  };
  const close = () => {
    dispatch({ type: 'close' });
    setPanel(null);
    setFullSong(false);
  };
  const togglePanel = (name) => {
    if (name === 'lyrics' && panel !== 'lyrics') onLyricsOpen?.();
    setPanel(panel === name ? null : name);
  };

  const value = useMemo(
    () => ({ toggle, playAll, add, pause, isPlaying: (uri) => Boolean(uri) && playing && item?.uri === uri }),
    [toggle, playAll, add, pause, playing, item],
  );
  const waiting = entries.length - index - 1;

  const controls = (
    <div className="flex items-center justify-between md:gap-1">
      <button type="button" onClick={() => dispatch({ type: 'shuffle' })} aria-pressed={shuffle} aria-label="Shuffle" className={`${iconButton} ${shuffle ? lit : ''}`}>
        <Shuffle size={19} aria-hidden="true" />
      </button>
      <button type="button" onClick={back} aria-label="Previous song" className={iconButton}>
        <SkipBack size={20} fill="currentColor" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => dispatch({ type: 'go', index: index + 1 })} disabled={waiting < 1} aria-label="Next song" className={iconButton}>
        <SkipForward size={20} fill="currentColor" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => togglePanel('queue')}
        aria-expanded={panel === 'queue'}
        aria-controls="queue-panel"
        aria-label={`Queue, ${waiting} up next`}
        className={`${iconButton} ${panel === 'queue' ? lit : ''}`}
      >
        <ListMusic size={20} aria-hidden="true" />
        <span aria-hidden="true">Queue{waiting > 0 && ` ${waiting}`}</span>
      </button>
      {LYRICS_ENABLED && fullSong && (
        <button type="button" onClick={() => togglePanel('lyrics')} aria-pressed={panel === 'lyrics'} className={`${iconButton} ${panel === 'lyrics' ? lit : ''}`}>
          <MicVocal size={20} aria-hidden="true" />
          Lyrics
        </button>
      )}
      <button type="button" onClick={close} aria-label="Close player" className={iconButton}>
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {item && <div aria-hidden="true" className="h-44 bg-night md:h-32" />}
      <AnimatePresence>
        {LYRICS_ENABLED && item && fullSong && panel === 'lyrics' && <Lyrics key="lyrics" song={item} seconds={seconds} clock={clock} />}
      </AnimatePresence>
      <AnimatePresence>
        {item && (
          <Dock key="dock" item={item} next={entries[index + 1]} playing={playing} controllerRef={controller} onPlayback={onPlayback} preview={seconds > 0 && !fullSong} controls={controls}>
            <AnimatePresence>
              {panel === 'queue' && (
                <QueuePanel
                  key="queue"
                  entries={entries}
                  index={index}
                  onGo={(at) => dispatch({ type: 'go', index: at })}
                  onRemove={(key) => dispatch({ type: 'remove', key })}
                  onClear={() => dispatch({ type: 'clear' })}
                  onClose={() => setPanel(null)}
                />
              )}
            </AnimatePresence>
          </Dock>
        )}
      </AnimatePresence>
    </PlayerContext.Provider>
  );
}
