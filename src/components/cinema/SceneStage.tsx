import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { SceneDef } from '../../data/scenes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { cn } from '../../lib/cn';
import { MediaItem, objectPositionFromFocus } from '../../lib/manifest';
import { Intertitle } from './Intertitle';
import { KenBurnsImage } from './KenBurnsImage';
import { LetterboxBars } from './LetterboxBars';
import { LightLeak } from './LightLeak';
import { Subtitle } from './Subtitle';
import { TitleCard } from './TitleCard';

interface SceneStageProps {
  scene: SceneDef;
  media: MediaItem[];
  index: number;
  commentaryEnabled?: boolean;
}

/**
 * Core Scene Engine stage.
 * - Matches subtitle text directly to the active clip/photo caption using one consistent subtitle font style.
 * - Drives fades/transitions via Motion transforms (zero per-pixel React re-renders for mobile thermals & smoothness).
 * - Mounts & plays only the single active <video> inside an on-screen stage.
 */
export function SceneStage({
  scene,
  media,
  index,
  commentaryEnabled = false,
}: SceneStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const reduced = useReducedMotion();

  useSceneMusic(containerRef, scene.music, true);

  const [nearViewport, setNearViewport] = useState(index === 0);
  const [inViewport, setInViewport] = useState(index === 0);
  const nearViewportRef = useRef(nearViewport);
  nearViewportRef.current = nearViewport;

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

  const lineCount = Math.max(1, scene.lines.length);
  const photoCount = Math.max(1, media.length);
  const computedVh =
    scene.durationVh ??
    (scene.kind === 'intertitle' || scene.kind === 'title'
      ? 145
      : Math.min(480, Math.max(180, lineCount * 68 + (photoCount > 1 ? 45 : 0), photoCount * 46)));

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [showChapterBadge, setShowChapterBadge] = useState(Boolean(scene.chapter));

  const lastPhotoIdxRef = useRef(0);
  const lastLineIdxRef = useRef(0);
  const lastBadgeRef = useRef(Boolean(scene.chapter));

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!nearViewportRef.current) return;
    const activeT = Math.max(0, Math.min(1, (latest - 0.18) / 0.64));
    const nextPhotoIdx =
      media.length > 0 ? Math.min(media.length - 1, Math.floor(activeT * media.length)) : 0;
    const nextLineIdx = Math.min(
      scene.lines.length - 1,
      Math.floor(activeT * scene.lines.length)
    );
    const nextBadge = Boolean(scene.chapter) && activeT < 0.35;

    if (nextPhotoIdx !== lastPhotoIdxRef.current) {
      lastPhotoIdxRef.current = nextPhotoIdx;
      setActivePhotoIdx(nextPhotoIdx);
    }
    if (nextLineIdx !== lastLineIdxRef.current) {
      lastLineIdxRef.current = nextLineIdx;
      setActiveLineIdx(nextLineIdx);
    }
    if (nextBadge !== lastBadgeRef.current) {
      lastBadgeRef.current = nextBadge;
      setShowChapterBadge(nextBadge);
    }
  });

  const currentLine = scene.lines[activeLineIdx];
  const currentMedia = media[activePhotoIdx];
  const displaySubtitle = currentMedia?.caption || currentLine?.text || null;
  // Unify all photo/video subtitles to one consistent font style across every scene
  const resolvedStyleType = currentMedia?.caption ? 'subtitle' : currentLine?.style ?? 'subtitle';
  const [videoReadyIdx, setVideoReadyIdx] = useState<number | null>(null);

  // Play only when active and inside viewport; pause immediately offscreen to prevent mobile overheating
  useEffect(() => {
    setVideoReadyIdx(null);
    const vid = activeVideoRef.current;
    if (!vid) return;
    if (inViewport) {
      vid.play().catch(() => {});
    } else if (!vid.paused) {
      vid.pause();
    }
  }, [inViewport, activePhotoIdx]);

  // GPU-only transition MotionValues (zero React re-renders on scroll)
  const stageOpacity = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0.15, 1, 1, 0.15]);
  const irisScale = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0.95, 1, 1, 0.95]);
  const dipVeilOpacity = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0.9, 0, 0, 0.9]);
  const whipX = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], ['8%', '0%', '0%', '-8%']);

  if (scene.kind === 'intertitle') {
    return (
      <div
        ref={containerRef}
        id={scene.id}
        style={{ height: `${computedVh}svh` }}
        className="relative bg-ink"
      >
        <div className="sticky top-0 h-[100svh] w-full flex items-center justify-center px-5 overflow-hidden">
          <LetterboxBars visible={scene.letterbox} />
          <LightLeak tone="amber" position="center" className="opacity-35" />
          <motion.div
            style={reduced ? undefined : { opacity: stageOpacity }}
            className="w-full"
          >
            <Intertitle
              text={scene.lines[0]?.text ?? ''}
              caption={scene.chapter}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (scene.kind === 'title') {
    return (
      <div
        ref={containerRef}
        id={scene.id}
        style={{ height: `${computedVh}svh` }}
        className="relative bg-bars"
      >
        <div className="sticky top-0 h-[100svh] w-full flex items-center justify-center px-6 overflow-hidden">
          <LightLeak tone="amber" position="center" className="opacity-45" />
          <motion.div
            style={reduced ? undefined : { opacity: stageOpacity }}
            className="w-full"
          >
            <TitleCard
              kicker={scene.chapter}
              title={scene.lines[0]?.text ?? ''}
              subtitle={scene.lines[1]?.text}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      id={scene.id}
      style={{ height: `${computedVh}svh` }}
      className="relative bg-ink"
    >
      <motion.div
        style={
          reduced
            ? undefined
            : scene.transition === 'iris'
              ? { opacity: stageOpacity, scale: irisScale }
              : { opacity: stageOpacity }
        }
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ink"
      >
        <LetterboxBars visible={scene.letterbox} />

        {/* Dip-to-black veil */}
        {!reduced && scene.transition === 'dip' && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-15 bg-bars"
            style={{ opacity: dipVeilOpacity }}
          />
        )}

        {/* Photo or montage layer (unmounted when scene stage is well outside viewport) */}
        <motion.div
          className="absolute inset-0"
          style={!reduced && scene.transition === 'whip' ? { x: whipX } : undefined}
        >
          {media.length > 0 ? (
            nearViewport ? (
              media.map((item, idx) => {
                const isActive = idx === activePhotoIdx;
                if (Math.abs(idx - activePhotoIdx) > 1) return null;
                const isPortrait = item.h > item.w;
                // 24px pre-blurred base64 bitmap scales up naturally with zero GPU blur shader pass
                const ambientBg = item.blur || item.poster || item.srcSmall || item.src;

                return (
                  <div
                    key={`${item.src}-${idx}`}
                    className={cn(
                      'absolute inset-0 transition-opacity duration-500',
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    )}
                  >
                    {ambientBg && (
                      <img
                        src={ambientBg}
                        alt=""
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-0 h-full w-full object-cover scale-110 opacity-30',
                          !item.blur && 'blur-lg',
                          isPortrait ? 'hidden sm:block' : 'block sm:hidden'
                        )}
                      />
                    )}
                    {item.type === 'video' ? (
                      <>
                        <img
                          src={item.poster || item.srcSmall || item.src}
                          alt=""
                          aria-hidden="true"
                          style={{ objectPosition: objectPositionFromFocus(item.focus) }}
                          className={cn(
                            'relative h-full w-full',
                            isPortrait
                              ? 'object-cover sm:object-contain sm:mx-auto sm:max-w-[540px]'
                              : 'object-contain sm:object-cover'
                          )}
                        />
                        {isActive && (
                          <video
                            ref={(el) => {
                              activeVideoRef.current = el;
                            }}
                            src={item.src}
                            autoPlay={inViewport}
                            muted
                            loop
                            playsInline
                            preload="auto"
                            onLoadedData={() => setVideoReadyIdx(idx)}
                            onPlaying={() => setVideoReadyIdx(idx)}
                            style={{ objectPosition: objectPositionFromFocus(item.focus) }}
                            className={cn(
                              'absolute inset-0 h-full w-full transition-opacity duration-200',
                              isPortrait
                                ? 'object-cover sm:object-contain sm:mx-auto sm:max-w-[540px]'
                                : 'object-contain sm:object-cover',
                              videoReadyIdx === idx ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                        )}
                      </>
                    ) : (
                      <KenBurnsImage
                        item={item}
                        variant={index + idx}
                        containOnMobile={!isPortrait}
                        alt={item.caption || scene.chapter || `Scene ${index + 1}`}
                      />
                    )}
                  </div>
                );
              })
            ) : null
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-shadow-teal/25 to-ink p-8 text-center">
              <p className="font-mono text-xs text-muted">
                Add photos to media-src/scenes/{scene.folder}/
              </p>
            </div>
          )}
        </motion.div>

        {/* Contrast scrim for lower-third subtitles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-56 bg-gradient-to-t from-ink/95 via-ink/55 to-transparent"
        />

        {/* Chapter badge (quiet unboxed serif/mono top-left inside frame) */}
        {scene.chapter && (
          <div
            className={cn(
              'pointer-events-none absolute left-5 sm:left-10 top-14 sm:top-20 z-20 transition-all duration-700',
              showChapterBadge ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
            )}
          >
            <p className="font-mono text-[10px] tracking-[0.2em] text-amber/90 uppercase">
              Chapter {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-cream drop-shadow">
              {scene.chapter}
            </h3>
          </div>
        )}

        {/* Subtitles synced to the active video/photo caption */}
        <div className="absolute inset-x-0 bottom-14 sm:bottom-20 z-20">
          {reduced ? (
            <div className="space-y-2 px-5 text-center">
              <p className="max-w-[40ch] mx-auto text-sm sm:text-base text-cream drop-shadow">
                {displaySubtitle}
              </p>
            </div>
          ) : (
            <Subtitle
              text={displaySubtitle}
              styleType={resolvedStyleType}
            />
          )}

          {commentaryEnabled && scene.commentary?.text && (
            <p className="mt-3 max-w-md mx-auto px-4 text-center font-mono text-[11px] text-amber/90">
              Director note: {scene.commentary.text}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
