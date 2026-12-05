import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { IoChevronBack, IoChevronForward, IoRefresh } from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { FIT_CHECK_META } from '../../data/fitChecks';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { cn } from '../../lib/cn';
import { getFitCheckMedia, MediaItem, objectPositionFromFocus } from '../../lib/manifest';
import { LightLeak } from '../cinema/LightLeak';
import { SectionShell } from '../layout/SectionShell';

/**
 * Mobile-first vertical (9:16) Fit Check reel stage.
 * - Fits strictly within stable 100svh with top/bottom HUD clearance so mobile iFrames never overflow or shake vertically.
 * - Permanent crisp poster <img> base layer inside every card; <video> mounts only once settled and fades in on frame ready,
 *   completely eliminating iOS Safari black-frame / white-flash flickering during rapid scrolling.
 */
export function FitCheckFiles() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const activeBarRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const reduced = useReducedMotion();

  useSceneMusic(containerRef, 'playful', true);

  const items: MediaItem[] = getFitCheckMedia();
  const total = Math.max(1, items.length);

  const [nearViewport, setNearViewport] = useState(false);
  const [inViewport, setInViewport] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mountObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setNearViewport(entry.isIntersecting);
        }
      },
      { rootMargin: '320px 0px 320px 0px', threshold: 0 }
    );

    const playObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInViewport(entry.isIntersecting);
        }
      },
      { rootMargin: '40px 0px 40px 0px', threshold: 0 }
    );

    mountObs.observe(el);
    playObs.observe(el);
    return () => {
      mountObs.disconnect();
      playObs.disconnect();
    };
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const [settledIdx, setSettledIdx] = useState<number>(0);
  const [videoReadyIdx, setVideoReadyIdx] = useState<number | null>(null);
  const [clipEnded, setClipEnded] = useState(false);

  const activeIdxRef = useRef(0);
  const manualIdxRef = useRef<number | null>(null);
  manualIdxRef.current = manualIndex;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (manualIdxRef.current !== null) {
      setManualIndex(null);
    }
    const idx = Math.min(total - 1, Math.max(0, Math.floor(latest * total)));
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIndex(idx);
      setClipEnded(false);
    }
  });

  const currentIdx = manualIndex ?? activeIndex;
  const currentItem = items[currentIdx];
  const meta = FIT_CHECK_META[currentIdx % FIT_CHECK_META.length];
  const isCurrentLandscape = Boolean(currentItem && currentItem.w > currentItem.h);

  const didMountStripRef = useRef(false);

  useEffect(() => {
    setClipEnded(false);
    setVideoReadyIdx((cur) => (cur === currentIdx ? cur : null));
    if (activeBarRef.current) {
      activeBarRef.current.style.transform = 'scaleX(0.08)';
    }

    Object.entries(videoRefs.current).forEach(([k, vid]) => {
      if (!vid) return;
      if (Number(k) !== currentIdx && !vid.paused) {
        vid.pause();
      }
    });

    // Delay video decoder spin-up until user pauses on a look (~160ms), keeping posters instant while swiping
    const settleTimer = window.setTimeout(() => {
      setSettledIdx(currentIdx);
      requestAnimationFrame(() => {
        const vid = videoRefs.current[currentIdx];
        if (!vid || !inViewport) return;
        try {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } catch {
          // Ignore autoplay restrictions
        }
      });
    }, 160);

    if (!didMountStripRef.current) {
      didMountStripRef.current = true;
    } else {
      const strip = stripRef.current;
      const activeThumb = strip?.querySelector<HTMLElement>(`[data-look="${currentIdx}"]`);
      if (strip && activeThumb) {
        const targetLeft =
          activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
        strip.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: manualIdxRef.current !== null ? 'smooth' : 'auto',
        });
      }
    }

    return () => {
      window.clearTimeout(settleTimer);
    };
  }, [currentIdx, inViewport]);

  const handleReplay = () => {
    const vid = videoRefs.current[currentIdx];
    if (!vid) return;
    setClipEnded(false);
    if (activeBarRef.current) {
      activeBarRef.current.style.transform = 'scaleX(0.08)';
    }
    vid.currentTime = 0;
    vid.play().catch(() => {});
  };

  const selectLook = (idx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, idx));
    activeIdxRef.current = clamped;
    setManualIndex(clamped);
    setActiveIndex(clamped);
    setSettledIdx(clamped);
    setClipEnded(false);
  };

  return (
    <SectionShell id="fitchecks" chapterId="fitchecks" allowSticky className="bg-ink">
      <div
        ref={containerRef}
        style={{ height: reduced ? 'auto' : `${Math.min(540, Math.max(200, total * 22))}svh` }}
        className="relative"
      >
        <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-center px-4 sm:px-8 pt-9 pb-10 sm:py-10 overflow-hidden">
          <LightLeak tone="amber" position="center" className="opacity-30" />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] items-center gap-2 sm:gap-6 lg:gap-10">
              {/* Left / Top: Compact header on mobile + Fixed-height Cinema Stage */}
              <div className="flex flex-col items-center w-full">
                {/* Mobile header */}
                <div className="flex lg:hidden w-full max-w-[340px] items-end justify-between gap-3 mb-1">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] text-amber/90 uppercase">
                      Costume Department
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-light text-cream leading-tight">
                      The Fit Check Files
                    </h2>
                  </div>
                  <p className="font-mono text-xs text-cream/75 tabular-nums">
                    {String(currentIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </p>
                </div>

                {/* Story-style progress segments above frame */}
                <div className="w-full max-w-[300px] sm:max-w-[340px] flex items-center gap-1 mb-1.5" aria-hidden="true">
                  {items.map((_, idx) => {
                    const isPast = idx < currentIdx;
                    const isCurr = idx === currentIdx;
                    return (
                      <div
                        key={idx}
                        className="h-[3px] flex-1 rounded-full bg-cream/15 overflow-hidden"
                      >
                        <div
                          ref={isCurr ? activeBarRef : undefined}
                          className="h-full bg-amber origin-left transition-transform duration-150"
                          style={{ transform: `scaleX(${isPast ? 1 : isCurr ? 0.08 : 0})` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Fixed-height cinema stage keeps landscape wide and gives portrait generous size without vertical shift */}
                <div className="h-[54svh] min-h-[290px] max-h-[480px] sm:h-[56svh] sm:max-h-[520px] lg:h-[60svh] lg:max-h-[560px] w-full flex items-center justify-center">
                  <div
                    className={cn(
                      'relative rounded-2xl overflow-hidden bg-bars border border-cream/15 shadow-2xl',
                      isCurrentLandscape
                        ? 'w-full max-w-[440px] aspect-video'
                        : 'h-full w-auto max-w-full aspect-[9/16]'
                    )}
                  >
                    {items.map((item, idx) => {
                      if (Math.abs(idx - currentIdx) > 2) return null;
                      const isActive = idx === currentIdx;
                      const mountVideo =
                        item.type === 'video' && nearViewport && inViewport && isActive && settledIdx === idx;
                      const isItemLandscape = item.w > item.h;
                      const isVideoVisible = mountVideo && videoReadyIdx === idx;

                      return (
                        <div
                          key={`${item.src}-${idx}`}
                          style={{ backgroundColor: item.color || '#08090d' }}
                          className={cn(
                            'absolute inset-0',
                            isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                          )}
                        >
                          {/* Permanent crisp poster base layer: eliminates black/white flash on iOS Safari */}
                          <img
                            src={item.poster || item.srcSmall || item.src}
                            alt={item.caption || meta.caption}
                            loading={nearViewport ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: objectPositionFromFocus(item.focus) }}
                            className={cn(
                              'h-full w-full',
                              isItemLandscape ? 'object-contain bg-bars' : 'object-cover'
                            )}
                          />

                          {mountVideo && (
                            <video
                              ref={(el) => {
                                videoRefs.current[idx] = el;
                              }}
                              src={item.src}
                              muted
                              playsInline
                              autoPlay
                              loop={CONFIG.loopWhenDone}
                              preload="auto"
                              onClick={handleReplay}
                              onLoadedData={() => setVideoReadyIdx(idx)}
                              onPlaying={() => setVideoReadyIdx(idx)}
                              onTimeUpdate={(e) => {
                                if (!isActive || !activeBarRef.current) return;
                                const vid = e.currentTarget;
                                if (vid.duration > 0) {
                                  const ratio = Math.max(0.08, Math.min(1, vid.currentTime / vid.duration));
                                  activeBarRef.current.style.transform = `scaleX(${ratio})`;
                                }
                              }}
                              onEnded={() => {
                                if (isActive && !CONFIG.loopWhenDone) {
                                  setClipEnded(true);
                                  if (activeBarRef.current) {
                                    activeBarRef.current.style.transform = 'scaleX(1)';
                                  }
                                }
                              }}
                              className={cn(
                                'absolute inset-0 h-full w-full cursor-pointer transition-opacity duration-200',
                                isItemLandscape ? 'object-contain bg-bars' : 'object-cover',
                                isVideoVisible ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                          )}
                        </div>
                      );
                    })}

                    {/* Tap-to-replay / next-look overlay cue */}
                    {clipEnded && currentItem?.type === 'video' && (
                      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-2 px-3">
                        <button
                          type="button"
                          onClick={handleReplay}
                          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-ink/85 border border-cream/25 text-[11px] font-mono text-cream cursor-pointer hover:bg-ink"
                        >
                          <IoRefresh className="h-3.5 w-3.5 text-amber" />
                          <span>Replay</span>
                        </button>
                        {currentIdx < total - 1 && (
                          <button
                            type="button"
                            onClick={() => selectLook(currentIdx + 1)}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full bg-amber text-ink text-[11px] font-medium cursor-pointer"
                          >
                            <span>Next</span>
                            <IoChevronForward className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right / Bottom: Look details, controls, and portrait lookbook strip */}
              <div className="w-full space-y-2.5 sm:space-y-5">
                {/* Desktop header */}
                <div className="hidden lg:flex items-end justify-between gap-4 border-b border-cream/10 pb-4">
                  <div>
                    <p className="font-mono text-xs tracking-[0.22em] text-amber/90 uppercase">
                      Costume Department · Lookbook
                    </p>
                    <h2 className="font-serif text-4xl xl:text-5xl font-light text-cream mt-1">
                      The Fit Check Files
                    </h2>
                  </div>
                  <p className="font-mono text-xs text-cream/75 tabular-nums">
                    Look {String(currentIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </p>
                </div>

                {/* Caption + playful verdict + prev/next buttons (locked height prevents 1-line/2-line bounce) */}
                <div className="space-y-1 sm:space-y-2 text-center lg:text-left">
                  <p className="font-serif text-sm sm:text-2xl lg:text-3xl font-light text-cream leading-snug line-clamp-2 min-h-[2.4rem] sm:min-h-[4rem] flex items-center justify-center lg:justify-start">
                    {currentItem?.caption || meta.caption}
                  </p>
                  <div className="flex items-center justify-center lg:justify-between gap-4">
                    <span className="font-mono text-xs text-amber">{meta.verdict}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectLook(currentIdx - 1)}
                        disabled={currentIdx === 0}
                        aria-label="Previous look"
                        className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] sm:min-h-[42px] sm:min-w-[42px] rounded-full border border-cream/15 bg-cream/5 text-cream disabled:opacity-30 cursor-pointer hover:border-amber/40"
                      >
                        <IoChevronBack className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => selectLook(currentIdx + 1)}
                        disabled={currentIdx === total - 1}
                        aria-label="Next look"
                        className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] sm:min-h-[42px] sm:min-w-[42px] rounded-full border border-cream/15 bg-cream/5 text-cream disabled:opacity-30 cursor-pointer hover:border-amber/40"
                      >
                        <IoChevronForward className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Vertical portrait thumbnail strip */}
                <div
                  ref={stripRef}
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 snap-x snap-mandatory"
                >
                  {items.map((item, idx) => {
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={`thumb-${idx}`}
                        type="button"
                        data-look={idx}
                        onClick={() => selectLook(idx)}
                        className={cn(
                          'relative shrink-0 w-9 sm:w-[70px] aspect-[9/16] rounded-lg overflow-hidden border transition-opacity duration-200 snap-center cursor-pointer',
                          active
                            ? 'border-amber ring-2 ring-amber/30 opacity-100'
                            : 'border-cream/15 opacity-55 hover:opacity-90'
                        )}
                      >
                        <img
                          src={item.poster || item.srcSmall || item.src}
                          alt={`Look ${idx + 1}`}
                          loading={nearViewport ? 'eager' : 'lazy'}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: objectPositionFromFocus(item.focus) }}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 font-mono text-[9px] text-cream drop-shadow">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
