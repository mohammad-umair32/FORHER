import { useState } from 'react';
import { AWARDS } from '../../data/awards';
import { CONFIG } from '../../data/config';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../lib/cn';
import { getReelMedia } from '../../lib/manifest';
import { SectionShell } from '../layout/SectionShell';
import { Reveal } from '../ui/Reveal';

export function AwardsNight() {
  const { playSfx } = useAudioEngine();
  const reduced = useReducedMotion();
  const [openedIds, setOpenedIds] = useState<Record<string, boolean>>({});
  const starters = getReelMedia();

  const handleOpenEnvelope = async (id: string) => {
    const already = openedIds[id];
    setOpenedIds((prev) => ({ ...prev, [id]: true }));
    if (already) return;

    playSfx('chime');
    if (!reduced) {
      const { default: confetti } = await import('canvas-confetti');
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.72 },
        colors: ['#F4B26A', '#FFD9A6', '#F6EEDF', '#E58C99'],
        disableForReducedMotion: true,
      });
    }
  };

  return (
    <SectionShell id="awards" chapterId="awards" backdropIndex={2} className="py-20 sm:py-28 px-4 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-12">
        <Reveal className="text-center space-y-3 max-w-xl mx-auto">
          <p className="font-mono text-xs tracking-[0.24em] text-amber/90 uppercase">
            21st Annual Academy
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream">
            The {CONFIG.herName} Awards
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Tap any sealed envelope to announce the winner.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AWARDS.map((award) => {
            const opened = Boolean(openedIds[award.id]);
            const thumb = starters[award.fallbackIndex % Math.max(1, starters.length)];

            return (
              <button
                key={award.id}
                type="button"
                onClick={() => handleOpenEnvelope(award.id)}
                className={cn(
                  'group relative text-left rounded-2xl border p-5 transition-all duration-300 cursor-pointer overflow-hidden min-h-[210px] flex flex-col justify-between',
                  opened
                    ? 'bg-gradient-to-br from-[#1d1710] to-[#0f1016] border-amber/45 shadow-xl shadow-amber/10'
                    : 'bg-[#101218]/85 border-cream/12 hover:border-amber/35'
                )}
              >
                {/* Red-carpet spotlight sweep when opened */}
                {opened && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 right-0 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(244,178,106,0.22),transparent_70%)]"
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] text-amber/90 uppercase">
                      {award.category}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                      {award.nomineeNote}
                    </p>
                  </div>
                  {thumb && (
                    <img
                      src={thumb.srcSmall || thumb.src}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: `${Math.round((thumb.focus?.x ?? 0.5) * 100)}% ${Math.round((thumb.focus?.y ?? 0.35) * 100)}%` }}
                      className="h-12 w-12 rounded-lg object-cover border border-cream/15 shrink-0"
                    />
                  )}
                </div>

                <div className="relative z-10 pt-4 mt-4 border-t border-cream/10">
                  {opened ? (
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-tungsten/80 uppercase">
                        And the winner is
                      </p>
                      <p className="font-serif text-2xl font-light text-cream">
                        {CONFIG.herName}
                      </p>
                      <p className="text-xs text-cream/75">{award.winnerLine}</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs font-mono text-cream/70">
                      <span>Tap to open envelope</span>
                      <span className="text-amber">→</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
