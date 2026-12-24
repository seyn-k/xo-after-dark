import { Pause, Play } from 'lucide-react';
import { usePlayer } from './Player.jsx';

export default function PlayButton({ title, artist, uri, label = 'Play', className = '' }) {
  const { isPlaying, toggle } = usePlayer();
  if (!uri) return null;
  const playing = isPlaying(uri);
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={() => toggle(uri, { title, artist })}
      aria-label={`${playing ? 'Pause' : 'Play'} ${title}`}
      className={`inline-flex min-h-11 items-center justify-center gap-2.5 border border-blood bg-blood px-5 text-sm font-medium transition duration-500 ease-film hover:shadow-[0_0_40px_rgb(255_48_48/0.65)] ${className}`}
    >
      <Icon size={16} fill="currentColor" aria-hidden="true" />
      {playing ? 'Pause' : label}
    </button>
  );
}
