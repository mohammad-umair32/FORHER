import { AnimatePresence, motion } from 'motion/react';
import { LineStyle } from '../../data/scenes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../lib/cn';

interface SubtitleProps {
  text: string | null;
  styleType?: LineStyle;
}

export function Subtitle({ text, styleType = 'subtitle' }: SubtitleProps) {
  const reduced = useReducedMotion();

  return (
    <div className="pointer-events-none relative z-20 flex w-full justify-center px-5 sm:px-8">
      <AnimatePresence mode="wait">
        {text && (
          <motion.p
            key={text}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'max-w-[38ch] text-center text-balance leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)]',
              styleType === 'whisper'
                ? 'font-serif italic text-xl sm:text-2xl text-tungsten/95 tracking-wide'
                : 'font-sans text-base sm:text-xl font-normal text-cream tracking-[0.01em]'
            )}
          >
            {text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
