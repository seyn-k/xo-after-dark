import { useState } from 'react';
import { motion } from 'framer-motion';
import { identity } from '../data/musicData.js';
import { FadeUp, RevealLines } from './ui/Reveal.jsx';

const position = (index) => `${12.5 + index * 25}%`;

export default function Stats() {
  const [tuned, setTuned] = useState(0);

  return (
    <section id="identity" className="relative overflow-hidden py-24 md:py-40">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_60%,rgb(101_75_136/0.5),transparent_70%),radial-gradient(45%_40%_at_10%_85%,rgb(216_164_93/0.16),transparent_70%)]"
      />
      <div className="gutter relative">
        <RevealLines lines={['The sound', 'of a generation.']} className="headline headline-xl" />

        <FadeUp className="mt-14 md:mt-20">
          <div className="relative border border-amber/35 bg-[linear-gradient(to_bottom,#1a1210,#0d0a12)] px-3 pt-5 pb-4 shadow-[inset_0_0_60px_rgb(216_164_93/0.12),0_0_80px_-20px_rgb(101_75_136/0.9)] md:px-6" aria-hidden="true">
            <div className="grid grid-cols-4 text-center text-sm md:text-base">
              {identity.map((item, i) => (
                <span key={item.id} className={`transition-colors duration-500 ${i === tuned ? 'text-amber' : 'text-amber/55'}`}>
                  {item.station}
                </span>
              ))}
            </div>
            <div className="dial-ticks relative mt-3 h-12">
              <motion.span
                className="absolute -top-2 -bottom-1 w-0.5 bg-neon shadow-[0_0_16px_3px_rgb(255_48_48/0.8)]"
                initial={false}
                animate={{ left: position(tuned) }}
                transition={{ type: 'spring', stiffness: 60, damping: 11 }}
              />
            </div>
          </div>
        </FadeUp>

        <dl className="mt-6">
          {identity.map((item, i) => (
            <motion.div
              key={item.id}
              className="grid items-baseline gap-1 border-b border-bone/12 py-6 md:grid-cols-[14rem_1fr] md:py-7"
              onPointerEnter={() => setTuned(i)}
              onViewportEnter={() => setTuned(i)}
              viewport={{ margin: '-45% 0px -45% 0px' }}
            >
              <dt className="text-ash">{item.label}</dt>
              <dd
                className={`headline text-[clamp(2.1rem,6.2vw,6rem)] transition duration-700 ${
                  i === tuned ? 'text-amber [text-shadow:0_0_50px_rgb(216_164_93/0.45)]' : 'text-bone/75'
                }`}
              >
                {item.value}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
