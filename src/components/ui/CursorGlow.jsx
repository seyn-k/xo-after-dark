import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/** A neon ring that trails the real cursor. The system cursor stays visible. */
export default function CursorGlow() {
  const [enabled, setEnabled] = useState(false);
  const ref = useRef(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const spring = { stiffness: 420, damping: 34, mass: 0.5 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sync = () => setEnabled(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let idle;
    const hide = () => {
      if (ref.current) ref.current.dataset.hidden = true;
    };
    // The page gets no mouse events over the Spotify frame, so the ring would freeze
    // at its edge. Hide it over the player, and whenever the pointer goes quiet.
    const move = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      clearTimeout(idle);
      idle = setTimeout(hide, 900);
      if (!ref.current) return;
      ref.current.dataset.active = Boolean(event.target.closest?.('a, button'));
      ref.current.dataset.hidden = Boolean(event.target.closest?.('.player-dock'));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      clearTimeout(idle);
      window.removeEventListener('pointermove', move);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div ref={ref} className="cursor-glow" style={{ x: sx, y: sy }} aria-hidden="true">
      <span />
    </motion.div>
  );
}
