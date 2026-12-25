import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Clapperboard, Pause, Play } from 'lucide-react';
import { getFootage, latest, toSong } from '../data/musicData.js';
import PlayButton from './ui/PlayButton.jsx';
import { usePlayer } from './ui/Player.jsx';
import QueueButton from './ui/QueueButton.jsx';
import VideoTheater from './ui/VideoTheater.jsx';
import XoLogo from './ui/XoLogo.jsx';
import { scenes } from './ui/scenes.jsx';

const ease = [0.16, 1, 0.3, 1];
const songs = latest.map(toSong);

/** The new scene wipes in over the old one, which slides away underneath. */
const wipe = {
  enter: { clipPath: 'inset(0% 0% 0% 98%)', scale: 1.14, zIndex: 1 },
  show: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, x: '0%', zIndex: 1, transition: { duration: 1.5, ease } },
  leave: { x: '-12%', scale: 1.06, zIndex: 0, transition: { duration: 1.5, ease } },
};
const fade = { enter: { opacity: 0 }, show: { opacity: 1 }, leave: { opacity: 0 } };

/** Fullscreen footage for a slide. The drawn scene shows if the file cannot play. */
function Footage({ src, poster, playing, fallback }) {
  const video = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (playing) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [playing]);

  if (failed) return fallback;
  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="auto"
      onError={() => setFailed(true)}
      className="hero-footage size-full object-cover"
    />
  );
}

function SlideTitle({ lines, reduced }) {
  let count = 0;
  return lines.map((line) => (
    <span key={line} className="block whitespace-nowrap">
      {[...line].map((letter, i) => {
        const delay = 0.35 + (count += 1) * 0.045;
        return (
          <motion.span
            key={i}
            className="inline-block whitespace-pre"
            initial={reduced ? false : { opacity: 0, y: '0.6em', rotate: 7, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, delay, ease }}
          >
            {letter}
          </motion.span>
        );
      })}
    </span>
  ));
}

export default function Hero() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const visible = useInView(ref, { amount: 0.4 });
  const { isPlaying, pause } = usePlayer();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [watching, setWatching] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '28%']);
  const dim = useTransform(scrollYProgress, [0, 0.9], [0, 0.85]);

  // Fetch every still early, so no slide opens on black.
  useEffect(() => {
    for (const { id } of latest) {
      const poster = getFootage(id)?.poster;
      if (poster) new Image().src = poster;
    }
  }, []);

  const slide = latest[index];
  const song = songs[index];
  const Scene = scenes[slide.scene];
  const footage = getFootage(slide.id);
  // A slide stays put while its own song plays or its video is open.
  const running = !paused && visible && !watching && !isPlaying(song.uri);

  return (
    <section ref={ref} id="top" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10" style={reduced ? undefined : { y }}>
        <AnimatePresence initial={false}>
          <motion.div key={slide.id} className="absolute inset-0 overflow-hidden" variants={reduced ? fade : wipe} initial="enter" animate="show" exit="leave">
            {footage ? <Footage {...footage} playing={visible && !paused && !watching && !reduced} fallback={<Scene />} /> : <Scene />}
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgb(5_5_5/0.7),transparent_30%,transparent_55%,var(--color-night)_99%),linear-gradient(to_right,rgb(5_5_5/0.75),transparent_65%)]" />
      </motion.div>

      <div className="hero-body gutter relative flex flex-1 flex-col justify-between gap-8 pt-24 pb-8 [@media(min-width:768px)_and_(min-height:761px)]:pt-28 [@media(min-width:768px)_and_(min-height:761px)]:pb-10">
        <div className="flex flex-1 flex-col justify-between gap-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 0.3 }}>
            <h1 className="hero-lockup" aria-label="XO After Dark">
              <XoLogo className="hero-logo" />
              <span aria-hidden="true">After dark.</span>
            </h1>
            <p className="whisper mt-3 text-2xl text-bone/90 md:text-3xl">Lost in the music. Found in the night.</p>
          </motion.div>

          <div key={`${slide.id}-title`}>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} className="text-lg md:text-xl">
              {slide.credit}, <span className="text-bone/75">{slide.released}</span>
            </motion.p>
            <h2 className="hero-title mt-1" aria-label={slide.title}>
              <span aria-hidden="true">
                <SlideTitle lines={slide.lines} reduced={reduced} />
              </span>
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
          <div className="flex flex-wrap gap-3">
            <PlayButton song={song} list={songs} />
            <button
              type="button"
              onClick={() => {
                pause();
                setWatching(true);
              }}
              aria-haspopup="dialog"
              aria-label={`Watch ${slide.title}, ${slide.video.label}`}
              className="inline-flex min-h-11 items-center justify-center gap-2.5 border border-bone/40 bg-night/50 px-5 text-sm font-medium transition-colors hover:border-neon hover:text-neon"
            >
              <Clapperboard size={17} aria-hidden="true" />
              Watch video
            </button>
            <QueueButton song={song} label="Add to queue" className="border border-bone/40 bg-night/50 px-5 text-sm font-medium hover:border-neon" />
          </div>

          <div className="flex items-center gap-4 max-md:w-full">
            {latest.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index}
                className="group flex min-h-11 w-32 flex-col justify-center gap-2 text-left text-sm max-md:w-auto max-md:flex-1"
              >
                <span className={`transition-colors group-hover:text-neon ${i === index ? '' : 'text-bone/65'}`}>{item.title}</span>
                <span className="block h-0.5 w-full overflow-hidden bg-bone/25">
                  {i === index &&
                    (reduced ? (
                      <span className="block size-full bg-neon" />
                    ) : (
                      <span
                        className="slide-timer block size-full bg-neon"
                        style={{ animationPlayState: running ? 'running' : 'paused' }}
                        onAnimationEnd={() => setIndex((index + 1) % latest.length)}
                      />
                    ))}
                </span>
              </button>
            ))}
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                className="grid size-11 shrink-0 place-items-center border border-bone/40 bg-night/50 transition-colors hover:border-neon hover:text-neon"
              >
                {paused ? <Play size={15} fill="currentColor" aria-hidden="true" /> : <Pause size={15} fill="currentColor" aria-hidden="true" />}
              </button>
            )}
            <a href="#identity" aria-label="Scroll into the archive" className="group grid h-16 w-11 shrink-0 place-items-center max-md:hidden">
              <span className="scroll-beam block h-14 w-0.5 shadow-[0_0_16px_2px_rgb(255_48_48/0.7)] transition-shadow group-hover:shadow-[0_0_30px_6px_rgb(255_48_48/0.9)]" />
            </a>
          </div>
        </div>
      </div>
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-night" style={{ opacity: dim }} />
      {watching && <VideoTheater video={slide.video} title={slide.title} onClose={() => setWatching(false)} />}
    </section>
  );
}
