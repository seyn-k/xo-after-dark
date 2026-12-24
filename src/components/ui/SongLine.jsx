import { Play, Search } from 'lucide-react';
import { spotifySearch } from '../../data/musicData.js';
import { usePlayer } from './Player.jsx';
import QueueButton from './QueueButton.jsx';

/** One song in a list: the line plays it and carries on through `list`. */
export default function SongLine({ song, list, className = '', children }) {
  const { title, artist, uri } = song;
  const { isPlaying, toggle } = usePlayer();
  const playing = isPlaying(uri);
  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => toggle(song, list)}
        aria-label={uri ? `${playing ? 'Pause' : 'Play'} ${title}` : `Search Spotify for ${title}`}
        className={`art-zoom group flex min-h-12 min-w-0 flex-1 items-center gap-3 py-2 text-left transition-colors duration-300 hover:text-neon focus-visible:-outline-offset-2 ${playing ? 'text-neon' : ''}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">{children}</span>
        {playing ? (
          <span className="bars shrink-0" aria-hidden="true"><i /><i /><i /></span>
        ) : (
          <Play size={16} fill="currentColor" aria-hidden="true" className="shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
        )}
      </button>
      <QueueButton song={song} className="text-ash" />
      <a
        href={spotifySearch(title, artist)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Search Spotify for ${title} (opens in a new tab)`}
        className="grid size-11 shrink-0 place-items-center text-ash transition-colors hover:text-neon focus-visible:-outline-offset-2"
      >
        <Search size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
