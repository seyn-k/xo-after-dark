import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** An official video over the whole screen, in YouTube's own player. It starts on a click, so it has sound. */
export default function VideoTheater({ video, title, onClose }) {
  const dialog = useRef(null);

  // A layout effect, so the dialog closes before it is removed and focus returns to the button.
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.documentElement.classList.add('is-locked');
    return () => {
      document.documentElement.classList.remove('is-locked');
      element.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`${title}, ${video.label}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-black text-bone open:flex"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2 md:px-6">
        <p className="min-w-0 truncate">
          {title}, <span className="text-ash">{video.label}</span>
        </p>
        <button type="button" onClick={onClose} aria-label="Close video" className="grid size-11 shrink-0 place-items-center transition-colors hover:text-neon">
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
        title={`${title}, ${video.label}`}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="min-h-0 w-full flex-1"
      />
    </dialog>
  );
}
