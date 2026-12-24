import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import streetLarge from '../assets/street-2000.webp';
import streetMedium from '../assets/street-1024.webp';
import streetPortrait from '../assets/street-portrait.webp';
import Rain from './ui/Rain.jsx';
import XoLogo from './ui/XoLogo.jsx';

const ease = [0.16, 1, 0.3, 1];
const BARS = [0.9, 1.3, 0.7, 1.1, 1.5, 0.8, 1.2, 0.95, 1.4, 0.75, 1.05, 1.25, 0.85, 1.35];

function Equalizer() {
  return (
    <div className="eq flex h-14 items-end gap-1.5" aria-hidden="true">
      {BARS.map((seconds, i) => (
        <i key={i} style={{ animationDuration: `${seconds}s`, animationDelay: `${-i * 0.37}s`, '--rest': 0.25 + ((i * 7) % 10) / 14 }} />
      ))}
    </div>
  );
}

function TitleLine({ children, delay, className = '' }) {
  return (
    <motion.span
      className={`block w-fit ${className}`}
      initial={{ opacity: 0, y: '0.25em', filter: 'blur(18px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 1.7, delay, ease }}
    >
      {children}
    </motion.span>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '28%']);
  const dim = useTransform(scrollYProgress, [0, 0.9], [0, 0.85]);

  return (
    <section ref={ref} id="top" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <motion.div className="absolute inset-0 -z-10" style={reduced ? undefined : { y }}>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={streetPortrait} />
          <img
            src={streetLarge}
            srcSet={`${streetMedium} 1024w, ${streetLarge} 2000w`}
            sizes="100vw"
            alt="A rain-soaked city street at night, brake lights and signals burning red across the asphalt"
            fetchPriority="high"
            className="hero-street size-full object-cover object-[50%_70%]"
          />
        </picture>
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_5_5/0.75),rgb(5_5_5/0.1)_35%,rgb(5_5_5/0.15)_65%,var(--color-night)_98%),radial-gradient(90%_80%_at_60%_60%,transparent_30%,rgb(5_5_5/0.75))]" />
        <Rain className="absolute inset-0 size-full" />
      </motion.div>

      <div className="gutter relative flex flex-1 flex-col justify-end pt-20 pb-8 md:pb-10">
        <h1 className="hero-title relative" aria-label="XO After Dark">
          <span aria-hidden="true">
            <TitleLine delay={0.9} className="text-neon">
              <XoLogo className="hero-logo" />
            </TitleLine>
            <TitleLine delay={1.15} className="md:ml-[0.92em]">AFTER</TitleLine>
            <span className="relative block w-fit md:ml-[1.9em]">
              <TitleLine delay={1.4}>DARK.</TitleLine>
              <span className="hero-reflection absolute top-[96%] left-0 -z-10 block text-neon">DARK.</span>
            </span>
          </span>
        </h1>

        <motion.div
          className="mt-6 flex flex-col gap-6 md:mt-5 lg:flex-row lg:items-end lg:justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 2.1 }}
        >
          <div className="max-w-lg">
            <p className="whisper text-3xl md:text-4xl">Lost in the music. Found in the night.</p>
            <p className="mt-3 text-pretty text-bone/85">
              A personal archive of the songs, albums, and moments that make The Weeknd impossible to stop listening to.
            </p>
          </div>
          <a href="#identity" aria-label="Scroll into the archive" className="group absolute right-[clamp(1.25rem,4.5vw,5rem)] bottom-8 grid h-24 w-11 place-items-center max-md:top-24 max-md:bottom-auto">
            <span className="scroll-beam block h-20 w-0.5 shadow-[0_0_16px_2px_rgb(255_48_48/0.7)] transition-shadow group-hover:shadow-[0_0_30px_6px_rgb(255_48_48/0.9)]" />
          </a>
          <div className="flex shrink-0 items-end gap-6 lg:mr-20">
            <Equalizer />
            <p className="text-sm leading-snug text-bone/85">
              A personal listening archive
              <br />
              by Senthil Kumar
            </p>
          </div>
        </motion.div>
      </div>
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-night" style={{ opacity: dim }} />
    </section>
  );
}
