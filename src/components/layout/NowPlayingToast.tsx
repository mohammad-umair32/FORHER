import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAudioEngine } from '../../hooks/useAudioEngine';

export function NowPlayingToast() {
  const { currentTrack, muted } = useAudioEngine();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!currentTrack || muted) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 3600);
    return () => clearTimeout(timer);
  }, [currentTrack?.id, muted]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-3 sm:left-5 bottom-12 sm:bottom-14 z-40"
    >
      <AnimatePresence>
        {visible && currentTrack && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.35 }}
            className="rounded-full bg-ink/80 border border-cream/15 backdrop-blur-md px-3.5 py-1.5 font-mono text-[11px] text-cream/85 shadow-lg"
          >
            ♪ {currentTrack.title} · {currentTrack.artist}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
