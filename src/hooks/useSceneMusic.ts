import { useEffect, useRef } from 'react';
import { audioEngine } from '../lib/audio';

/**
 * Triggers a music cue when an element occupies the center of the viewport.
 */
export function useSceneMusic(
  ref: React.RefObject<HTMLElement | null>,
  cue: string | undefined,
  enabled = true
) {
  const activeRef = useRef(false);

  useEffect(() => {
    if (!enabled || !cue || !ref.current) return;

    const el = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !activeRef.current) {
            activeRef.current = true;
            audioEngine.playCue(cue);
          } else if (!entry.isIntersecting) {
            activeRef.current = false;
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, cue, enabled]);
}
