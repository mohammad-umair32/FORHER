import { useEffect, useRef, useState } from 'react';
import { IoMicOutline } from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';

export function Intermission() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { playSfx } = useAudioEngine();
  useSceneMusic(sectionRef, 'keep', true);

  const totalCandles = CONFIG.candles;
  const [litCount, setLitCount] = useState<number>(totalCandles);
  const [holding, setHolding] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const micCleanupRef = useRef<(() => void) | null>(null);
  const confettiFiredRef = useRef(false);

  // Tap-and-hold blows candles out one by one
  useEffect(() => {
    if (!holding || litCount <= 0) return;
    const interval = setInterval(() => {
      setLitCount((prev) => Math.max(0, prev - 1));
    }, 115);
    return () => clearInterval(interval);
  }, [holding, litCount]);

  // Fire gentle confetti when all 21 candles go out
  useEffect(() => {
    if (litCount > 0 || confettiFiredRef.current) return;
    confettiFiredRef.current = true;
    playSfx('chime');
    micCleanupRef.current?.();
    setMicActive(false);

    if (!reduced) {
      import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
          particleCount: 50,
          spread: 75,
          gravity: 0.65,
          origin: { y: 0.6 },
          colors: ['#F4B26A', '#FFD9A6', '#F6EEDF', '#E58C99'],
          disableForReducedMotion: true,
        });
      });
    }
  }, [litCount, playSfx, reduced]);

  useEffect(() => {
    return () => {
      micCleanupRef.current?.();
    };
  }, []);

  const startMicBlow = async () => {
    if (micActive) {
      micCleanupRef.current?.();
      setMicActive(false);
      return;
    }
    setMicError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let raf = 0;
      let cooldown = 0;

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const val = (data[i] - 128) / 128;
          sum += val * val;
        }
        const rms = Math.sqrt(sum / data.length);
        const now = performance.now();
        if (rms > 0.08 && now - cooldown > 110) {
          cooldown = now;
          setLitCount((prev) => Math.max(0, prev - 1));
        }
        raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
      setMicActive(true);

      micCleanupRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
      };
    } catch {
      setMicError('Microphone unavailable. Press and hold the button below instead.');
    }
  };

  const resetCandles = () => {
    confettiFiredRef.current = false;
    setLitCount(totalCandles);
  };

  const { intermission } = MESSAGES_COPY;
  const allOut = litCount === 0;

  return (
    <SectionShell id="intermission" chapterId="intermission" className="bg-bars py-24 sm:py-32 px-5">
      <div ref={sectionRef} className="mx-auto max-w-2xl text-center space-y-10">
        {/* Retro cinema intermission title card */}
        <div className="mx-auto max-w-md border border-amber/35 p-1.5 bg-ink">
          <div className="border border-amber/20 py-6 px-5 space-y-2">
            <p className="font-serif text-3xl sm:text-4xl tracking-[0.22em] text-amber font-light">
              {intermission.cardTitle}
            </p>
            <p className="font-mono text-[11px] text-muted">
              {intermission.cardSubtitle}
            </p>
          </div>
        </div>

        {/* SVG Birthday Cake with 21 candles */}
        <div className="relative mx-auto max-w-md pt-4">
          <svg
            viewBox="0 0 360 220"
            className="w-full h-auto mx-auto"
            role="img"
            aria-label={`Birthday cake with ${litCount} of ${totalCandles} candles still lit`}
          >
            {/* 21 Candles arranged in two graceful rows */}
            {Array.from({ length: totalCandles }).map((_, idx) => {
              const isBackRow = idx < 11;
              const rowIdx = isBackRow ? idx : idx - 11;
              const rowLen = isBackRow ? 11 : 10;
              const x = 68 + (rowIdx * 224) / Math.max(1, rowLen - 1);
              const baseY = isBackRow ? 98 : 114;
              const isLit = idx < litCount;

              return (
                <g key={idx}>
                  <rect
                    x={x - 2.5}
                    y={baseY - 26}
                    width="5"
                    height="26"
                    rx="2"
                    fill={idx % 2 === 0 ? '#F6EEDF' : '#E58C99'}
                    opacity="0.92"
                  />
                  {isLit ? (
                    <g className="candle-flame">
                      <ellipse
                        cx={x}
                        cy={baseY - 33}
                        rx="4.2"
                        ry="7"
                        fill="#F4B26A"
                        opacity="0.9"
                      />
                      <ellipse
                        cx={x}
                        cy={baseY - 32}
                        rx="2"
                        ry="4"
                        fill="#FFD9A6"
                      />
                    </g>
                  ) : (
                    <path
                      d={`M${x} ${baseY - 28} Q${x + 3} ${baseY - 37} ${x - 2} ${baseY - 45}`}
                      stroke="rgba(246,238,223,0.3)"
                      strokeWidth="1.2"
                      fill="none"
                    />
                  )}
                </g>
              );
            })}

            {/* Cake tiers */}
            <rect x="52" y="114" width="256" height="44" rx="10" fill="#231918" stroke="#F4B26A" strokeOpacity="0.35" />
            <path
              d="M52 124 Q84 136 116 124 T180 124 T244 124 T308 124 L308 114 L52 114 Z"
              fill="#F6EEDF"
              opacity="0.9"
            />
            <rect x="34" y="156" width="292" height="42" rx="10" fill="#181213" stroke="#F4B26A" strokeOpacity="0.25" />
            <rect x="20" y="196" width="320" height="8" rx="4" fill="#F4B26A" opacity="0.35" />
          </svg>
        </div>

        <div className="space-y-4">
          {allOut ? (
            <div className="space-y-4">
              <p className="font-serif italic text-2xl sm:text-3xl text-tungsten">
                {intermission.doneLine}
              </p>
              <Button variant="ghost" onClick={resetCandles}>
                Relight candles
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="font-mono text-xs text-muted tabular-nums">
                {litCount} / {totalCandles} candles lit
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  size="lg"
                  onPointerDown={() => setHolding(true)}
                  onPointerUp={() => setHolding(false)}
                  onPointerLeave={() => setHolding(false)}
                  onPointerCancel={() => setHolding(false)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') setHolding(true);
                  }}
                  onKeyUp={() => setHolding(false)}
                  className="select-none touch-none"
                >
                  {intermission.holdButton}
                </Button>

                <Button variant="secondary" onClick={startMicBlow}>
                  <IoMicOutline className="h-4 w-4 text-amber" />
                  <span>{micActive ? intermission.micListening : intermission.micButton}</span>
                </Button>
              </div>
              {micError && <p className="text-xs text-blush">{micError}</p>}
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
