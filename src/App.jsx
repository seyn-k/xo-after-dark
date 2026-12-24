import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { getAlbum } from './data/musicData.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Stats from './components/Stats.jsx';
import AlbumUniverse from './components/AlbumUniverse.jsx';
import TopTracks from './components/TopTracks.jsx';
import OnRepeat from './components/OnRepeat.jsx';
import MusicalTimeline from './components/MusicalTimeline.jsx';
import MoodSelector from './components/MoodSelector.jsx';
import Footer from './components/Footer.jsx';
import AlbumModal from './components/ui/AlbumModal.jsx';
import CursorGlow from './components/ui/CursorGlow.jsx';
import Interlude from './components/ui/Interlude.jsx';
import { PlayerProvider } from './components/ui/Player.jsx';

export default function App() {
  const [opened, setOpened] = useState(null);
  const trigger = useRef(null);

  const openAlbum = useCallback((id, event) => {
    const button = event.currentTarget;
    trigger.current = button;
    const art = button.querySelector('img') ?? button;
    setOpened({ album: getAlbum(id), origin: art.getBoundingClientRect() });
  }, []);

  const closeAlbum = useCallback(() => setOpened(null), []);

  return (
    <MotionConfig reducedMotion="user">
      <PlayerProvider onLyricsOpen={closeAlbum}>
      <div inert={Boolean(opened)}>
        <a href="#main" className="fixed top-3 left-3 z-60 -translate-y-24 bg-blood px-4 py-3 focus:translate-y-0">
          Skip to the archive
        </a>
        <Navbar />
        <main id="main">
          <Hero />
          <Stats />
          <AlbumUniverse onOpen={openAlbum} />
          <TopTracks onOpen={openAlbum} />
          <OnRepeat />
          <Interlude>Headlights, wet asphalt, one more song before home.</Interlude>
          <MusicalTimeline onOpen={openAlbum} />
          <MoodSelector />
        </main>
        <Footer />
      </div>
      <AnimatePresence onExitComplete={() => trigger.current?.focus({ preventScroll: true })}>
        {opened && <AlbumModal key={opened.album.id} {...opened} onClose={closeAlbum} />}
      </AnimatePresence>
      </PlayerProvider>
      <CursorGlow />
      <div className="grain" aria-hidden="true" />
    </MotionConfig>
  );
}
