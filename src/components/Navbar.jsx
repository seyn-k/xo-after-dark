import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import XoLogo from './ui/XoLogo.jsx';

const LINKS = [
  ['#albums', 'Albums'],
  ['#never-skip', 'Never skip'],
  ['#mixtape', 'Mixtape'],
  ['#eras', 'Eras'],
  ['#mood', 'Mood'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const toggle = useRef(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia('(min-width: 768px)');
    const close = () => setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-700 ${
        solid || open ? 'bg-night' : 'bg-linear-to-b from-night/80 to-transparent'
      }`}
    >
      <nav aria-label="Main" className="gutter flex h-16 items-center justify-between">
        <a href="#top" aria-label="XO After Dark, back to top" className="flex min-h-11 items-center" onClick={() => setOpen(false)}>
          <XoLogo className="h-12 w-auto drop-shadow-[0_0_7px_rgb(255_48_48/0.9)]" />
        </a>
        <ul className="hidden gap-8 md:flex">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center text-sm text-bone/80 transition duration-300 hover:text-neon hover:[text-shadow:0_0_18px_rgb(255_48_48/0.9)]">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <button
          ref={toggle}
          type="button"
          className="-mr-3 grid size-11 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            className="gutter flex h-[calc(100dvh-4rem)] flex-col justify-center gap-2 overflow-y-auto bg-night pb-16 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} onClick={() => setOpen(false)} className="headline block py-2 text-6xl active:text-neon">
                  {label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
