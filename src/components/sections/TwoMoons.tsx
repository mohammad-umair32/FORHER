import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { MOONS_DATA } from '../../data/moons';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { cn } from '../../lib/cn';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';

const SPARSE_STARS = [
  { x: 14, y: 18, s: 1.5 },
  { x: 27, y: 74, s: 1 },
  { x: 42, y: 12, s: 1.5 },
  { x: 64, y: 22, s: 1 },
  { x: 78, y: 68, s: 1.5 },
  { x: 88, y: 19, s: 1 },
  { x: 19, y: 45, s: 1 },
  { x: 82, y: 42, s: 1.5 },
];

export function TwoMoons() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { playSfx } = useAudioEngine();
  useSceneMusic(containerRef, 'tender', true);

  const [manualMerged, setManualMerged] = useState(false);
  const [mergedLine, setMergedLine] = useState(false);
  const [showHerCaption, setShowHerCaption] = useState(false);
  const [showHisCaption, setShowHisCaption] = useState(false);
  const [showStory, setShowStory] = useState(false);

  const chimePlayedRef = useRef(false);
  const flagsRef = useRef({ mergedLine: false, her: false, his: false, story: false });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (reduced) return;
    if (latest >= 0.8 && !chimePlayedRef.current) {
      chimePlayedRef.current = true;
      playSfx('chime');
    }

    const nextLine = latest >= 0.78;
    const nextHer = latest > 0.17;
    const nextHis = latest > 0.41;
    const nextStory = latest > 0.86;

    if (nextLine !== flagsRef.current.mergedLine) {
      flagsRef.current.mergedLine = nextLine;
      setMergedLine(nextLine);
    }
    if (nextHer !== flagsRef.current.her) {
      flagsRef.current.her = nextHer;
      setShowHerCaption(nextHer);
    }
    if (nextHis !== flagsRef.current.his) {
      flagsRef.current.his = nextHis;
      setShowHisCaption(nextHis);
    }
    if (nextStory !== flagsRef.current.story) {
      flagsRef.current.story = nextStory;
      setShowStory(nextStory);
    }
  });

  // GPU MotionValues so lunar drift runs without React re-renders per scroll pixel
  const starsOpacity = useTransform(scrollYProgress, [0, 1], [0.15, 0.7]);
  const coronaOpacity = useTransform(scrollYProgress, [0.58, 0.85], [0, 0.85]);
  const herOpacity = useTransform(scrollYProgress, [0.14, 0.32, 0.82, 0.94], [0, 1, 1, 0]);
  const hisOpacity = useTransform(scrollYProgress, [0.38, 0.56, 0.82, 0.94], [0, 1, 1, 0]);
  const fullOpacity = useTransform(scrollYProgress, [0.82, 0.94], [0, 1]);
  const herX = useTransform(scrollYProgress, [0.58, 0.85], ['-54%', '0%']);
  const hisX = useTransform(scrollYProgress, [0.58, 0.85], ['54%', '0%']);

  const rHerOpacity = manualMerged ? 0 : 1;
  const rHisOpacity = manualMerged ? 0 : 1;
  const rFullOpacity = manualMerged ? 1 : 0;
  const rOffset = manualMerged ? '0%' : '54%';

  return (
    <SectionShell id="moons" chapterId="moons" allowSticky className="bg-bars">
      <div
        ref={containerRef}
        style={{ height: reduced ? 'auto' : '250svh' }}
        className="relative"
      >
        <div className="sticky top-0 h-[100svh] w-full flex flex-col items-center justify-between px-4 sm:px-8 py-14 sm:py-20 overflow-hidden bg-bars">
          {/* Sparse quiet stars */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={reduced ? { opacity: 0.45 } : { opacity: starsOpacity }}
          >
            {SPARSE_STARS.map((st, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-cream/55"
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  width: `${st.s}px`,
                  height: `${st.s}px`,
                }}
              />
            ))}
          </motion.div>

          {/* Top line */}
          <div className="relative z-10 text-center max-w-xl pt-4">
            <p className="font-serif italic text-xl sm:text-3xl text-cream/95 text-balance transition-opacity duration-500">
              {(reduced ? manualMerged : mergedLine) ? MOONS_DATA.mergeLine : MOONS_DATA.openingLine}
            </p>
          </div>

          {/* Lunar stage with isolation: isolate and mix-blend-mode: lighten */}
          <div className="relative z-10 flex flex-col items-center justify-center my-4 w-full max-w-3xl">
            <div
              className="relative flex items-center justify-center w-[42vw] h-[42vw] max-w-[320px] max-h-[320px] min-w-[155px] min-h-[155px]"
              style={{ isolation: 'isolate' }}
            >
              {/* Subtle lunar corona glow at overlap */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[-22%] rounded-full bg-[radial-gradient(circle,rgba(244,178,106,0.22),transparent_68%)]"
                style={reduced ? { opacity: manualMerged ? 0.85 : 0.2 } : { opacity: coronaOpacity }}
              />

              {/* Her moon (2005-12-06, lit right) starts left, drifts to center */}
              <motion.img
                src={MOONS_DATA.her.src}
                alt={MOONS_DATA.her.alt}
                loading="lazy"
                style={
                  reduced
                    ? { opacity: rHerOpacity, x: `-${rOffset}`, mixBlendMode: 'lighten' }
                    : { opacity: herOpacity, x: herX, mixBlendMode: 'lighten' }
                }
                className="absolute inset-0 h-full w-full object-contain will-change-transform"
              />

              {/* His moon (2004-04-09, lit left) starts right, drifts to center */}
              <motion.img
                src={MOONS_DATA.his.src}
                alt={MOONS_DATA.his.alt}
                loading="lazy"
                style={
                  reduced
                    ? { opacity: rHisOpacity, x: rOffset, mixBlendMode: 'lighten' }
                    : { opacity: hisOpacity, x: hisX, mixBlendMode: 'lighten' }
                }
                className="absolute inset-0 h-full w-full object-contain will-change-transform"
              />

              {/* Pre-composed feathered full moon crossfading in at full overlap */}
              <motion.img
                src={MOONS_DATA.mergedImage}
                alt="Both lunar phases united into one full moon"
                loading="lazy"
                style={reduced ? { opacity: rFullOpacity } : { opacity: fullOpacity }}
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>

            {/* Captions below moons */}
            <div className="mt-6 grid grid-cols-2 gap-6 sm:gap-16 text-center w-full max-w-lg">
              <div
                className={cn(
                  'transition-opacity duration-500',
                  (reduced || showHerCaption) ? 'opacity-100' : 'opacity-0'
                )}
              >
                <p className="font-mono text-[11px] text-amber/90">{MOONS_DATA.her.name}</p>
                <p className="font-mono text-[10px] text-muted">{MOONS_DATA.her.dateLabel}</p>
              </div>
              <div
                className={cn(
                  'transition-opacity duration-500',
                  (reduced || showHisCaption) ? 'opacity-100' : 'opacity-0'
                )}
              >
                <p className="font-mono text-[11px] text-amber/90">{MOONS_DATA.his.name}</p>
                <p className="font-mono text-[10px] text-muted">{MOONS_DATA.his.dateLabel}</p>
              </div>
            </div>

            {reduced && (
              <div className="mt-5">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setManualMerged((m) => !m);
                    if (!manualMerged) playSfx('chime');
                  }}
                >
                  {manualMerged ? 'Separate moons' : 'Bring them together'}
                </Button>
              </div>
            )}
          </div>

          {/* Story lines + NASA credit */}
          <div className="relative z-10 text-center space-y-3 max-w-lg pb-4">
            <div
              className={cn(
                'space-y-1 transition-all duration-700',
                (reduced ? manualMerged : showStory)
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-3'
              )}
            >
              {MOONS_DATA.story.map((line, i) => (
                <p key={i} className="font-serif text-base sm:text-xl text-cream/90">
                  {line}
                </p>
              ))}
            </div>
            <p className="font-mono text-[10px] text-cream/40">{MOONS_DATA.credit}</p>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
