import { useEffect, useState } from 'react';
import { Check, ListPlus } from 'lucide-react';
import { usePlayer } from './Player.jsx';

/** Adds one song to the queue. With a `label` it reads as text, otherwise it is an icon. */
export default function QueueButton({ song, label, className = '' }) {
  const { add } = usePlayer();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(timer);
  }, [done]);

  if (!song.uri) return null;
  const Icon = done ? Check : ListPlus;
  return (
    <button
      type="button"
      onClick={() => {
        add(song);
        setDone(true);
      }}
      aria-label={`Add ${song.title} to the queue`}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 transition-colors hover:text-neon focus-visible:-outline-offset-2 ${done ? 'text-neon' : ''} ${className}`}
    >
      <Icon size={17} aria-hidden="true" />
      {label && (done ? 'Added' : label)}
      <span role="status" className="sr-only">{done ? `${song.title} added to the queue` : ''}</span>
    </button>
  );
}
