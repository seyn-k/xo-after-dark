import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import street from '../../assets/street-2000.webp';
import streetSmall from '../../assets/street-1024.webp';
import Soundwave from './Soundwave.jsx';

/** Full-screen passage between sections: a slit of red street that opens as you scroll. */
export default function Interlude({ children }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const clip = useTransform(scrollYProgress, [0.12, 0.45], ['inset(46% 18% 46% 18%)', 'inset(0% 0% 0% 0%)']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.35, 1.05]);
  const opacity = useTransform(scrollYProgress, [0.28, 0.45, 0.7, 0.85], [0, 1, 1, 0]);

  return (
    <div ref={ref} className="relative h-[170vh]">
      <div className="sticky top-0 grid h-svh place-items-center overflow-hidden">
        <motion.div className="absolute inset-0" style={reduced ? undefined : { clipPath: clip }}>
          <motion.img
            src={street}
            srcSet={`${streetSmall} 1024w, ${street} 2000w`}
            sizes="100vw"
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-[50%_80%] brightness-60"
            style={reduced ? undefined : { scale }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-night),transparent_30%,transparent_65%,var(--color-night))]" />
        </motion.div>
        <Soundwave className="absolute inset-x-0 top-1/2 h-[46vh] -translate-y-1/2 opacity-70" />
        <motion.p className="whisper gutter relative max-w-5xl text-balance text-center text-[clamp(2.4rem,6.5vw,6rem)] leading-[1.05]" style={reduced ? undefined : { opacity }}>
          {children}
        </motion.p>
      </div>
    </div>
  );
}
