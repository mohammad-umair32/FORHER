import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { IoClose } from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useLockScroll } from '../../hooks/useLockScroll';
import { getFitCheckMedia, getTrailerMedia, objectPositionFromFocus } from '../../lib/manifest';
import { Button } from '../ui/Button';

interface TrailerProps {
  open: boolean;
  onClose: () => void;
}

const SLAMS = [
  'THIS DECEMBER',
  `ONE GIRL · ${CONFIG.herName.toUpperCase()}`,
  `${CONFIG.candles} CANDLES`,
  `${getFitCheckMedia().length} FIT CHECKS · ZERO RETAKES`,
  `HAPPY 21ST, ${CONFIG.herNickname.toUpperCase()}`,
];

export function Trailer({ open, onClose }: TrailerProps) {
  useLockScroll(open);
  const { playSfx } = useAudioEngine();
  const [step, setStep] = useState(0);
  const images = getTrailerMedia();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) {
      setStep(0);
      return;
    }

    playSfx('projector');
    let finishTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= SLAMS.length) {
          clearInterval(interval);
          finishTimer = setTimeout(() => onCloseRef.current(), 1800);
          return s;
        }
        playSfx('shutter');
        return s + 1;
      });
    }, 2400);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(interval);
      if (finishTimer) clearTimeout(finishTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, playSfx]);

  if (!open) return null;
  const currentImg = images[step % Math.max(1, images.length)];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Official birthday film trailer"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-bars text-cream p-5 pt-safe pb-safe"
    >
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-xs tracking-[0.2em] text-amber/90">
          OFFICIAL TEASER · 35MM
        </span>
        <Button variant="ghost" onClick={onClose}>
          <IoClose className="h-4 w-4" />
          <span>Skip</span>
        </Button>
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-hidden my-4 rounded-2xl border border-cream/10">
        {currentImg && (
          <img
            src={currentImg.src}
            alt=""
            style={{ objectPosition: objectPositionFromFocus(currentImg.focus) }}
            className="absolute inset-0 h-full w-full object-cover opacity-45 scale-105 transition-all duration-1000"
          />
        )}
        <div className="absolute inset-0 bg-ink/50" />

        <AnimatePresence mode="wait">
          <motion.h2
            key={step}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 px-6 text-center font-serif text-4xl sm:text-6xl font-light tracking-wide text-cream text-balance"
          >
            {SLAMS[step]}
          </motion.h2>
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex items-center justify-center gap-2">
        {SLAMS.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 w-8 rounded-full transition-colors ${
              i <= step ? 'bg-amber' : 'bg-cream/20'
            }`}
          />
        ))}
      </div>
    </div>,
    document.body
  );
}
