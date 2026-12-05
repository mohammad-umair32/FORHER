import { useEffect, useState } from 'react';
import { CONFIG } from '../data/config';
import { formatTimecode } from '../lib/format';

export interface TimecodeState {
  progress: number;
  timecode: string;
  activeChapterIndex: number;
  reel: number;
  sceneNumber: number;
}

export function useScrollTimecode(enabled: boolean): TimecodeState {
  const [state, setState] = useState<TimecodeState>({
    progress: 0,
    timecode: '00:00:00',
    activeChapterIndex: 0,
    reel: 0,
    sceneNumber: 1,
  });

  useEffect(() => {
    if (!enabled) return;

    let raf = 0;
    let timer = 0;
    let cachedSections: HTMLElement[] = [];

    const refreshSections = () => {
      cachedSections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter-id]'));
    };

    const compute = () => {
      raf = 0;
      if (cachedSections.length === 0) refreshSections();

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      const mid = window.innerHeight * 0.45;
      let activeIdx = 0;

      for (let i = 0; i < cachedSections.length; i++) {
        const rect = cachedSections[i].getBoundingClientRect();
        if (rect.top <= mid) {
          activeIdx = i;
        }
      }

      const nextChapter = CONFIG.chapters[activeIdx] ?? CONFIG.chapters[0];
      const nextTimecode = formatTimecode(progress, CONFIG.runtimeMinutes);
      const quantProgress = Math.round(progress * 100) / 100;
      const nextReel = nextChapter?.reel ?? 0;
      const nextSceneNumber = activeIdx + 1;

      setState((prev) => {
        if (
          prev.progress === quantProgress &&
          prev.timecode === nextTimecode &&
          prev.activeChapterIndex === activeIdx &&
          prev.reel === nextReel &&
          prev.sceneNumber === nextSceneNumber
        ) {
          return prev;
        }
        return {
          progress: quantProgress,
          timecode: nextTimecode,
          activeChapterIndex: activeIdx,
          reel: nextReel,
          sceneNumber: nextSceneNumber,
        };
      });
    };

    const onScroll = () => {
      if (raf || timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        raf = requestAnimationFrame(compute);
      }, 100);
    };

    const onResize = () => {
      refreshSections();
      onScroll();
    };

    refreshSections();
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled]);

  return state;
}
