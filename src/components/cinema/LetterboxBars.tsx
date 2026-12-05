import { cn } from '../../lib/cn';

interface LetterboxBarsProps {
  visible: boolean;
}

/**
 * Top and bottom cinema letterbox bars.
 * Thin on portrait mobile viewports to preserve screen height; deeper on widescreen desktop.
 */
export function LetterboxBars({ visible }: LetterboxBarsProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 z-20 bg-bars transition-transform duration-700 ease-out h-[3.5svh] sm:h-[7svh]',
          visible ? 'translate-y-0' : '-translate-y-full'
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-bars transition-transform duration-700 ease-out h-[3.5svh] sm:h-[7svh]',
          visible ? 'translate-y-0' : 'translate-y-full'
        )}
      />
    </>
  );
}
