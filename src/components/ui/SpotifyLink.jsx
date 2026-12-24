import { Search } from 'lucide-react';
import { spotifySearch } from '../../data/musicData.js';

export default function SpotifyLink({ title, artist, className = '' }) {
  return (
    <a
      href={spotifySearch(title, artist)}
      target="_blank"
      rel="noreferrer"
      aria-label={`Search Spotify for ${title} (opens in a new tab)`}
      className={`inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap border border-blood px-5 text-sm font-medium transition duration-500 ease-film hover:border-neon hover:bg-blood hover:shadow-[0_0_36px_rgb(255_48_48/0.5)] ${className}`}
    >
      <Search size={16} aria-hidden="true" />
      Search on Spotify
    </a>
  );
}
