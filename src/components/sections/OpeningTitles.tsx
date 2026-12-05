import { useRef } from 'react';
import { motion } from 'motion/react';
import { IoPlayOutline } from 'react-icons/io5';
import { MESSAGES_COPY } from '../../data/messages';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { getBackdropMedia, getCastMedia, getReelMedia } from '../../lib/manifest';
import { KenBurnsImage } from '../cinema/KenBurnsImage';
import { LetterboxBars } from '../cinema/LetterboxBars';
import { LightLeak } from '../cinema/LightLeak';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';

interface OpeningTitlesProps {
  onOpenTrailer: () => void;
}

export function OpeningTitles({ onOpenTrailer }: OpeningTitlesProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useSceneMusic(sectionRef, 'opening', true);

  const heroImg = getBackdropMedia(6) || getReelMedia()[35] || getCastMedia('her');
  const { opening } = MESSAGES_COPY;

  return (
    <SectionShell id="opening" chapterId="opening" className="bg-bars">
      <div
        ref={sectionRef}
        className="relative min-h-[100svh] w-full flex flex-col items-center justify-center px-5 py-20 overflow-hidden"
      >
        <LetterboxBars visible />

        {heroImg && (
          <div aria-hidden="true" className="absolute inset-0 opacity-45">
            <KenBurnsImage item={heroImg} variant={2} priority alt="" />
            <div className="absolute inset-0 bg-gradient-to-b from-bars/80 via-ink/50 to-ink" />
          </div>
        )}

        <LightLeak tone="amber" position="center" className="opacity-50" />

        <div className="relative z-10 mx-auto max-w-3xl text-center space-y-8">
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="font-mono text-xs tracking-[0.26em] text-amber/90 uppercase"
          >
            {opening.presents}
          </motion.p>

          <motion.h1
            initial={reduced ? false : { opacity: 0, letterSpacing: '0.16em' }}
            animate={{ opacity: 1, letterSpacing: '0.04em' }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-4xl sm:text-6xl md:text-7xl font-light text-cream text-balance leading-[1.08]"
          >
            {opening.title}
          </motion.h1>

          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="font-serif italic text-xl sm:text-2xl text-tungsten/90 text-balance"
          >
            {opening.tagline}
          </motion.p>

          <div className="pt-4 space-y-2 text-xs sm:text-sm text-cream/75 font-serif tracking-wide">
            <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase pb-2">
              {opening.byline}
            </p>
            {opening.credits.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="secondary" onClick={onOpenTrailer}>
              <IoPlayOutline className="h-4 w-4 text-amber" />
              <span>Watch the trailer</span>
            </Button>
          </div>
        </div>

        <div className="absolute bottom-14 sm:bottom-16 inset-x-0 text-center z-10 pointer-events-none">
          <p className="font-mono text-[11px] tracking-[0.25em] text-cream/65 uppercase animate-pulse">
            {opening.scrollCue} ↓
          </p>
        </div>
      </div>
    </SectionShell>
  );
}
