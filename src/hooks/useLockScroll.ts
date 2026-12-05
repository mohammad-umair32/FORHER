import { useEffect } from 'react';
import { useLenis } from 'lenis/react';

/**
 * Locks body scroll and pauses Lenis whenever a modal or overlay is active,
 * restoring exact scroll position on close.
 */
export function useLockScroll(locked: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!locked) return;
    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;

    lenis?.stop();
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      window.scrollTo(0, scrollY);
      lenis?.start();
    };
  }, [locked, lenis]);
}
