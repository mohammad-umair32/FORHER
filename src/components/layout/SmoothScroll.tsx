import { ReactNode } from 'react';
import { ReactLenis } from 'lenis/react';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SmoothScrollProps {
  children: ReactNode;
}

/**
 * Smooth scrolling via Lenis on pointer devices; native momentum scrolling on touch & reduced motion.
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();

  if (isTouch || reduced) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
