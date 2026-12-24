import { ArrowUp } from 'lucide-react';
import Soundwave from './ui/Soundwave.jsx';
import { FadeUp, RevealLines } from './ui/Reveal.jsx';

export default function Footer() {
  return (
    <footer className="relative flex min-h-svh flex-col justify-between overflow-hidden pt-32">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_100%,rgb(139_0_0/0.75),transparent_72%)]" />
      <div className="gutter relative">
        <RevealLines lines={['The night', 'is never over.']} className="headline text-[clamp(3.6rem,15vw,17rem)]" />
        <FadeUp delay={0.3}>
          <p className="whisper mt-8 max-w-2xl text-3xl md:text-4xl">
            Somewhere between the lights and the silence, the music stays.
          </p>
        </FadeUp>
      </div>
      <Soundwave className="relative my-8 h-44 md:h-56" />
      <div className="gutter relative flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-8">
        <div>
          <p className="text-lg">Curated by Senthil Kumar T R</p>
          <p className="text-bone/80">XO AFTER DARK · 2026 EDITION</p>
        </div>
        <p className="max-w-md text-sm text-bone/70">
          An unofficial fan archive, not affiliated with The Weeknd or XO. Album artwork and the XO logo belong to their respective owners.{' '}
          <a href="https://commons.wikimedia.org/wiki/File:XO_-_2.gif" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-neon">
            Logo image by YoungTunechiJr, CC BY-SA 4.0, modified
          </a>
          .
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-neon">
          Back to the start
          <ArrowUp size={18} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
