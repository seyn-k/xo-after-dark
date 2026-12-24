import { getAlbum, getArtwork } from '../../data/musicData.js';

/** Album cover. Falls back to a typographic sleeve if a release has no image yet. */
export default function Artwork({ id, sizes = '320px', className = '', imgClassName = '', eager = false, decorative = false }) {
  const art = getArtwork(id);
  const album = getAlbum(id);
  const label = album ? `${album.title} album cover` : '';

  return (
    <span className={`art block aspect-square ${className}`}>
      {art ? (
        <img
          src={art.src}
          srcSet={art.srcSet}
          sizes={sizes}
          alt={decorative ? '' : label}
          width="640"
          height="640"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className={`size-full object-cover ${imgClassName}`}
        />
      ) : (
        <span className="headline absolute inset-0 grid place-items-center p-3 text-center text-xl text-neon">
          {album?.title ?? 'XO'}
        </span>
      )}
    </span>
  );
}
