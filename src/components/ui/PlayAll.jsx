import { Play, Shuffle } from 'lucide-react';
import { usePlayer } from './Player.jsx';

/** Plays a whole list in order, or shuffled. */
export default function PlayAll({ songs, name, label = 'Play all', className = '' }) {
  const { playAll } = usePlayer();
  const playable = songs.filter((song) => song.uri);
  if (!playable.length) return null;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <button
        type="button"
        onClick={() => playAll(playable, false)}
        aria-label={`${label}: ${name}`}
        className="inline-flex min-h-11 items-center gap-2.5 border border-blood bg-blood px-5 text-sm font-medium transition duration-500 ease-film hover:shadow-[0_0_40px_rgb(255_48_48/0.65)]"
      >
        <Play size={16} fill="currentColor" aria-hidden="true" />
        {label}
      </button>
      {playable.length > 1 && (
        <button
          type="button"
          onClick={() => playAll(playable, true)}
          aria-label={`Shuffle ${name}`}
          className="inline-flex min-h-11 items-center gap-2.5 border border-bone/35 px-5 text-sm font-medium transition duration-500 ease-film hover:border-neon hover:text-neon"
        >
          <Shuffle size={16} aria-hidden="true" />
          Shuffle
        </button>
      )}
    </div>
  );
}
