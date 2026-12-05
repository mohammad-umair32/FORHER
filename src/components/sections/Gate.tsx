import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getCountdownParts } from '../../lib/format';
import { getBackdropMedia, getReelMedia } from '../../lib/manifest';
import { LightLeak } from '../cinema/LightLeak';
import { Button } from '../ui/Button';
import { Ticket } from '../ui/Ticket';

interface GateProps {
  onEnter: () => void;
}

export function Gate({ onEnter }: GateProps) {
  const { unlockAndPrime, playCue, playSfx } = useAudioEngine();
  const reduced = useReducedMotion();
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<'ticket' | 'countdown'>('ticket');
  const [countNumber, setCountNumber] = useState(3);

  const [countdown, setCountdown] = useState(() =>
    CONFIG.unlockAt ? getCountdownParts(CONFIG.unlockAt) : { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true }
  );

  // Optional unlockAt countdown
  useEffect(() => {
    if (!CONFIG.unlockAt) return;
    const id = setInterval(() => {
      setCountdown(getCountdownParts(CONFIG.unlockAt!));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Preload fonts + opening photos over ~1.8s (with hard 2.8s ceiling so it never stalls)
  useEffect(() => {
    const start = performance.now();
    const minDuration = 1800;
    const maxDuration = 2800;
    const heroBackdrop = getBackdropMedia(0);
    const urls = [
      ...(heroBackdrop ? [heroBackdrop] : []),
      ...getReelMedia().slice(0, 3),
    ]
      .slice(0, 3)
      .map((img) => img.srcSmall || img.src);

    let loadedCount = 0;
    const total = Math.max(1, urls.length + 1);

    if (document.fonts?.ready) {
      document.fonts.ready.then(
        () => { loadedCount += 1; },
        () => { loadedCount += 1; }
      );
    } else {
      loadedCount += 1;
    }

    urls.forEach((url) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        loadedCount += 1;
      };
      img.src = url;
    });

    const timer = setInterval(() => {
      const elapsed = performance.now() - start;
      const timeFraction = Math.min(1, elapsed / minDuration);
      const assetFraction = Math.min(1, loadedCount / total);
      const combined = Math.min(timeFraction, 0.35 + assetFraction * 0.65);
      setLoadProgress(combined);

      if ((elapsed >= minDuration && loadedCount >= total) || elapsed >= maxDuration) {
        setLoadProgress(1);
        setReady(true);
        clearInterval(timer);
      }
    }, 60);

    return () => clearInterval(timer);
  }, []);

  const handleTakeSeat = () => {
    // Synchronous iOS audio context & HTMLAudioElement unlock inside tap handler
    unlockAndPrime();
    playSfx('projector');
    playCue('opening');

    if (reduced) {
      onEnterRef.current();
      return;
    }

    setPhase('countdown');
    setCountNumber(3);
  };

  useEffect(() => {
    if (phase !== 'countdown') return;
    const t1 = setTimeout(() => {
      setCountNumber(2);
      playSfx('projector');
    }, 950);
    const t2 = setTimeout(() => {
      setCountNumber(1);
      playSfx('projector');
    }, 1900);
    const t3 = setTimeout(() => {
      onEnterRef.current();
    }, 2850);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [phase, playSfx]);

  if (phase === 'countdown') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bars text-cream px-6">
        <div className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center">
          {/* Classic film leader crosshair & slow sweeping arc (no strobing) */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full text-cream/30"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="68" fill="none" stroke="currentColor" strokeWidth="1" />
            <line x1="100" y1="0" x2="100" y2="200" stroke="currentColor" strokeWidth="1" />
            <line x1="0" y1="100" x2="200" y2="100" stroke="currentColor" strokeWidth="1" />
            <motion.circle
              key={countNumber}
              cx="100"
              cy="100"
              r="78"
              fill="none"
              stroke="#F4B26A"
              strokeWidth="2.5"
              strokeDasharray="490"
              initial={{ strokeDashoffset: 490 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, ease: 'linear' }}
              transform="rotate(-90 100 100)"
            />
          </svg>
          <span className="font-serif text-7xl sm:text-8xl font-light text-cream tabular-nums">
            {countNumber}
          </span>
        </div>
        <p className="mt-8 font-mono text-xs tracking-[0.22em] text-muted">
          LIGHTS DIMMING · {CONFIG.herName}
        </p>
      </div>
    );
  }

  return (
    <main className="relative min-h-[100svh] w-full flex flex-col items-center justify-center bg-ink px-4 py-10 overflow-hidden">
      <LightLeak tone="amber" position="top-left" className="opacity-50" />
      <LightLeak tone="teal" position="bottom-right" className="opacity-50" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <Ticket
          progress={loadProgress}
          isPrinting={!ready}
          footerSlot={
            !countdown.reached ? (
              <div className="text-center space-y-2">
                <p className="font-serif text-lg text-tungsten">
                  {MESSAGES_COPY.gate.lockedTitle}
                </p>
                <p className="font-mono text-sm text-cream tabular-nums">
                  {String(countdown.days).padStart(2, '0')}d :{' '}
                  {String(countdown.hours).padStart(2, '0')}h :{' '}
                  {String(countdown.minutes).padStart(2, '0')}m :{' '}
                  {String(countdown.seconds).padStart(2, '0')}s
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <Button
                  size="lg"
                  disabled={!ready}
                  onClick={handleTakeSeat}
                  className="w-full justify-center"
                >
                  {ready ? MESSAGES_COPY.gate.readyButton : MESSAGES_COPY.gate.printingLabel}
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-muted">
                  {MESSAGES_COPY.gate.volumeHint}
                </p>
              </div>
            )
          }
        />
      </div>
    </main>
  );
}
