import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { albumUri, eras, getAlbum, songUri } from '../data/musicData.js';
import Artwork from './ui/Artwork.jsx';
import PlayButton from './ui/PlayButton.jsx';
import SongLine from './ui/SongLine.jsx';
import { RevealLines } from './ui/Reveal.jsx';

/** An era can span several records, so find the one that holds the song. */
const eraSongUri = (era, title) =>
  era.albumIds.map((albumId) => songUri({ title, albumId })).find(Boolean) ?? null;

const ease = [0.16, 1, 0.3, 1];

function EraArt({ era, onOpen }) {
  const many = era.albumIds.length > 1;
  return (
    <div className={many ? 'grid grid-cols-3 gap-3 lg:block lg:pb-6' : ''}>
      {era.albumIds.map((id, i) => (
        <motion.button
          key={id}
          type="button"
          onClick={(event) => onOpen(id, event)}
          aria-label={`Open ${getAlbum(id).title}`}
          className={`art-zoom relative block w-full shadow-[0_30px_80px_-20px_#000] hover:z-10 focus-visible:z-10 ${
            many ? ['lg:w-3/5', 'lg:-mt-[32%] lg:ml-auto lg:w-3/5', 'lg:-mt-[32%] lg:w-3/5'][i % 3] : ''
          }`}
          initial={{ opacity: 0, y: 50, rotate: i % 2 ? 3 : -3 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1, delay: i * 0.1, ease }}
        >
          <Artwork id={id} sizes={many ? '(min-width: 1024px) 22vw, 30vw' : '(min-width: 1024px) 34vw, 90vw'} decorative />
        </motion.button>
      ))}
    </div>
  );
}

export default function MusicalTimeline({ onOpen }) {
  const [index, setIndex] = useState(() => eras.findIndex((era) => era.id === 'after-hours'));
  const tabs = useRef([]);
  const rail = useRef(null);
  const era = eras[index];

  // Keep the chosen year in view on narrow screens, without moving the page.
  useEffect(() => {
    const tab = tabs.current[index];
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.current.scrollTo({
      left: tab.offsetLeft - (rail.current.clientWidth - tab.offsetWidth) / 2,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, [index]);

  const onKeyDown = (event) => {
    const last = eras.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next].focus();
  };

  return (
    <section id="eras" className="relative isolate overflow-hidden py-24 md:py-36">
      <AnimatePresence>
        <motion.div
          key={era.id}
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: `radial-gradient(75% 60% at 75% 55%, ${era.color}, transparent 72%), radial-gradient(50% 45% at 0% 100%, ${era.color}88, transparent 70%)` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      </AnimatePresence>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-night),transparent_25%,transparent_75%,var(--color-night))]" />

      <div className="gutter">
        <RevealLines lines={['Eight eras,', 'one long night.']} className="headline headline-xl" />
      </div>

      <div ref={rail} className="no-scrollbar gutter mt-12 overflow-x-auto md:mt-16">
        <div role="tablist" aria-label="Musical eras" onKeyDown={onKeyDown} className="relative flex min-w-max lg:min-w-0">
          <span aria-hidden="true" className="absolute inset-x-0 bottom-[7px] h-px bg-bone/30" />
          {eras.map((item, i) => {
            const selected = i === index;
            return (
              <button
                key={item.id}
                ref={(node) => { tabs.current[i] = node; }}
                role="tab"
                type="button"
                id={`era-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="era-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setIndex(i)}
                className="group relative w-36 shrink-0 pr-4 text-left focus-visible:-outline-offset-2 lg:w-auto lg:flex-1"
              >
                <span className={`headline block text-3xl transition-colors duration-500 xl:text-4xl ${selected ? 'text-bone' : 'text-bone/60 group-hover:text-bone'}`}>{item.year}</span>
                <span className={`mt-1 block min-h-10 text-sm leading-tight transition-colors duration-500 ${selected ? 'text-bone' : 'text-ash'}`}>{item.title}</span>
                <span className="relative mt-3 block size-[15px] rounded-full border border-bone/60 bg-night">
                  {selected && (
                    <motion.span layoutId="era-dot" className="absolute inset-[2px] rounded-full bg-neon shadow-[0_0_18px_5px_rgb(255_48_48/0.8)]" transition={{ duration: 0.7, ease }} />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id="era-panel" aria-labelledby={`era-tab-${era.id}`} className="gutter relative mt-12 md:mt-16 lg:min-h-[44rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={era.id}
            className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,34vw)_1fr] lg:gap-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <EraArt era={era} onOpen={onOpen} />
            <motion.div initial={{ x: 40 }} animate={{ x: 0 }} transition={{ duration: 1, ease }}>
              <h3 className="headline text-[clamp(2.6rem,6vw,6.5rem)]">{era.title}</h3>
              <p className="whisper mt-5 max-w-xl text-2xl md:text-3xl">{era.text}</p>
              <ul className="mt-8 grid max-w-2xl gap-x-8 sm:grid-cols-2">
                {era.songs.map((song) => (
                  <li key={song} className="border-t border-bone/25">
                    <SongLine title={song} uri={eraSongUri(era, song)}>{song}</SongLine>
                  </li>
                ))}
              </ul>
              {era.albumIds.length === 1 && (
                <PlayButton title={`the album ${era.title}`} uri={albumUri(era.albumIds[0])} label="Play album" className="mt-8" />
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
