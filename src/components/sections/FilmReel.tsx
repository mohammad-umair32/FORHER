import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { getReelMedia, objectPositionFromFocus } from '../../lib/manifest';
import { SectionShell } from '../layout/SectionShell';
import { Lightbox } from '../ui/Lightbox';

export function FilmReel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const maxOffsetRef = useRef(0);
  const reduced = useReducedMotion();
  useSceneMusic(containerRef, 'keep', true);

  const frames = getReelMedia();
  const [scrollTravelPx, setScrollTravelPx] = useState(1800);
  const [stickyHeightPx, setStickyHeightPx] = useState(800);
  const [nearViewport, setNearViewport] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setNearViewport(true);
        }
      },
      { rootMargin: '1200px 0px 1200px 0px', threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!vp || !track || !sticky) return;

      // Measure right edge strictly from last rendered frame card so it can never overshoot into black space
      const lastCard = track.lastElementChild as HTMLElement | null;
      const trackEnd = lastCard
        ? lastCard.offsetLeft + lastCard.offsetWidth + 20
        : track.scrollWidth;
      const offset = Math.max(0, trackEnd - vp.clientWidth);
      maxOffsetRef.current = offset;

      const isCompact = window.innerWidth < 640;
      const nextTravel =
        offset > 0
          ? Math.max(850, Math.min(isCompact ? 2200 : 3000, Math.round(offset * (isCompact ? 0.3 : 0.42))))
          : 900;
      setScrollTravelPx(nextTravel);
      setStickyHeightPx(sticky.offsetHeight || window.innerHeight || 800);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (stickyRef.current) ro.observe(stickyRef.current);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [frames.length]);

  useEffect(() => {
    if (reduced) return;

    let raf = 0;
    const sync = () => {
      raf = 0;
      const container = containerRef.current;
      const sticky = stickyRef.current;
      const track = trackRef.current;
      if (!container || !sticky || !track) return;

      const maxScroll = Math.max(1, container.offsetHeight - sticky.offsetHeight);
      const rect = container.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));
      const x = -progress * maxOffsetRef.current;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced, scrollTravelPx, stickyHeightPx]);

  const containerHeightPx = stickyHeightPx + scrollTravelPx;

  return (
    <SectionShell id="reel" chapterId="reel" allowSticky className="bg-bars">
      <div
        ref={containerRef}
        style={reduced ? { height: 'auto' } : { height: `${containerHeightPx}px` }}
        className="relative"
      >
        <div
          ref={stickyRef}
          className="sticky top-0 h-[100svh] w-full flex flex-col justify-center overflow-hidden py-10"
        >
          <div className="px-5 sm:px-10 mb-5 flex items-end justify-between gap-4 max-w-6xl mx-auto w-full">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-amber/90 uppercase">
                Reel 2 · 35mm Contact Strip
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-cream">
                Frames along the way
              </h2>
            </div>
            <p className="font-mono text-[11px] text-muted hidden sm:block">
              Tap any frame to project
            </p>
          </div>

          {/* 35mm film strip track */}
          <div
            ref={viewportRef}
            className="relative w-full border-y border-cream/15 bg-[#0c0b0a] py-4 overflow-hidden"
          >
            {/* Top sprocket strip & generic edge code */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between px-4 pb-3 font-mono text-[9px] tracking-[0.25em] text-amber/55 uppercase"
            >
              <span>SAFETY FILM 5207</span>
              <div className="flex gap-3">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className="h-2.5 w-3.5 rounded-[2px] bg-ink border border-cream/15" />
                ))}
              </div>
              <span>35MM</span>
            </div>

            {/* Fixed-width frame cards avoid WebKit max-content stretch & GPU texture eviction flicker */}
            <div
              ref={trackRef}
              className={
                reduced
                  ? 'flex gap-4 overflow-x-auto no-scrollbar px-5'
                  : 'flex w-max gap-4 sm:gap-6 px-5'
              }
            >
              {frames.map((frame, idx) => {
                const isLandscape = frame.w > frame.h;
                return (
                  <button
                    key={`${frame.file}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    style={{ backgroundColor: frame.color || '#0c0b0a' }}
                    className={`group relative shrink-0 ${
                      isLandscape
                        ? 'w-[384px] h-[240px] sm:w-[512px] sm:h-[320px]'
                        : 'w-[180px] h-[240px] sm:w-[240px] sm:h-[320px]'
                    } rounded-md overflow-hidden border border-cream/15 cursor-pointer focus-visible:outline-none`}
                  >
                    <img
                      src={frame.srcSmall || frame.src}
                      alt={frame.caption || `Film frame ${idx + 1}`}
                      loading={nearViewport ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: objectPositionFromFocus(frame.focus) }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/85 to-transparent"
                    />
                    <span className="absolute bottom-2 left-3 font-mono text-[10px] text-cream/85 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}A
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom sprocket strip */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between px-4 pt-3 font-mono text-[9px] tracking-[0.25em] text-amber/55 uppercase"
            >
              <span>GOLDEN HOUR</span>
              <div className="flex gap-3">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className="h-2.5 w-3.5 rounded-[2px] bg-ink border border-cream/15" />
                ))}
              </div>
              <span>24 FPS</span>
            </div>
          </div>
        </div>
      </div>

      <Lightbox
        items={frames}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />
    </SectionShell>
  );
}
