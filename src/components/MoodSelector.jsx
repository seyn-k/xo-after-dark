import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getAlbum, moods, toSong, tracksByMood } from '../data/musicData.js';
import Artwork from './ui/Artwork.jsx';
import PlayAll from './ui/PlayAll.jsx';
import SongLine from './ui/SongLine.jsx';
import { RevealLines } from './ui/Reveal.jsx';

const ease = [0.16, 1, 0.3, 1];

export default function MoodSelector() {
  const [moodId, setMoodId] = useState(moods[0].id);
  const mood = moods.find((item) => item.id === moodId);
  const songs = tracksByMood(moodId);
  const playable = songs.map(toSong);

  return (
    <section id="mood" className="relative isolate overflow-hidden pt-10 pb-24 md:pt-16 md:pb-36">
      <motion.div
        aria-hidden="true"
        className="absolute top-1/4 -left-[20vw] -z-10 size-[80vw] rounded-full opacity-40 blur-[110px]"
        initial={false}
        animate={{ backgroundColor: mood.color }}
        transition={{ duration: 1.4 }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-night),transparent_30%,transparent_70%,var(--color-night))]" />
      <div className="gutter">
        <RevealLines lines={['What kind of', 'night is it?']} className="headline headline-xl" />

        <div className="mt-14 grid items-start gap-12 md:mt-20 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div role="group" aria-label="Choose a mood" className="lg:sticky lg:top-28">
            {moods.map((item) => {
              const selected = item.id === moodId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMoodId(item.id)}
                  className="group block w-full py-2 text-left"
                >
                  <span
                    className={`headline block text-[clamp(2.4rem,5.4vw,5.2rem)] transition-all duration-700 ease-film ${
                      selected ? 'translate-x-3' : 'text-bone/45 group-hover:translate-x-2 group-hover:text-bone'
                    }`}
                    style={selected ? { textShadow: `0 0 14px ${item.color}, 0 0 50px ${item.color}` } : undefined}
                  >
                    {item.title}
                  </span>
                  <span className={`block transition-all duration-700 ease-film ${selected ? 'translate-x-3 text-bone' : 'text-ash'}`}>{item.text}</span>
                </button>
              );
            })}
          </div>

          <div>
            <p className="sr-only" role="status">{`${mood.title}: ${songs.length} songs`}</p>
            <PlayAll songs={playable} name={mood.title} label="Play this mood" className="mb-6" />
            <ul className="border-t border-bone/20">
              <AnimatePresence mode="popLayout" initial={false}>
                {songs.map((track, i) => (
                  <motion.li
                    key={track.id}
                    layout="position"
                    className="border-b border-bone/20"
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.8, delay: i * 0.04, ease }}
                  >
                    <SongLine song={playable[i]} list={playable} className="py-1">
                      <Artwork id={track.albumId} sizes="72px" decorative className="w-16 shrink-0 md:w-18" />
                      <span className="min-w-0 pl-1">
                        <span className="block text-lg font-medium md:text-xl">{track.title}</span>
                        <span className="block text-sm text-ash">{getAlbum(track.albumId).title}</span>
                      </span>
                    </SongLine>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
