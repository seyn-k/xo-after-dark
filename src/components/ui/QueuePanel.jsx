import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function QueuePanel({ entries, index, onGo, onRemove, onClear, onClose }) {
  const panel = useRef(null);
  const upcoming = entries.slice(index + 1);

  useEffect(() => {
    panel.current.focus({ preventScroll: true });
  }, []);

  const remove = (key) => {
    onRemove(key);
    panel.current.focus({ preventScroll: true });
  };

  return (
    <motion.section
      ref={panel}
      id="queue-panel"
      tabIndex={-1}
      aria-label="Queue"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        onClose();
      }}
      className="absolute right-0 bottom-full flex max-h-[60svh] w-full flex-col border-t border-blood/50 bg-night/95 outline-none md:right-6 md:mb-4 md:w-96 md:border"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between gap-4 px-5 pt-3">
        <h2 className="headline text-2xl">Up next</h2>
        {upcoming.length > 0 && (
          <button type="button" onClick={onClear} className="min-h-11 text-sm text-ash transition-colors hover:text-neon">
            Clear
          </button>
        )}
      </div>
      <p className="px-5 pb-3 text-sm text-ash">
        Playing now: <span className="text-neon">{entries[index]?.title}</span>
      </p>
      {upcoming.length ? (
        <ol className="overflow-y-auto overscroll-contain border-t border-bone/15 px-5 pb-3">
          {upcoming.map((song, i) => (
            <li key={song.key} className="flex items-center border-b border-bone/10">
              <button type="button" onClick={() => onGo(index + 1 + i)} aria-label={`Skip to ${song.title}`} className="min-h-12 min-w-0 flex-1 py-2 text-left transition-colors hover:text-neon focus-visible:-outline-offset-2">
                <span className="block truncate">{song.title}</span>
                <span className="block truncate text-sm text-ash">
                  {song.artist}
                  {song.added && ', added by you'}
                </span>
              </button>
              <button type="button" onClick={() => remove(song.key)} aria-label={`Remove ${song.title} from the queue`} className="grid size-11 shrink-0 place-items-center text-ash transition-colors hover:text-neon focus-visible:-outline-offset-2">
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-t border-bone/15 px-5 py-5">Nothing queued. Use the plus next to any song to line it up.</p>
      )}
    </motion.section>
  );
}
