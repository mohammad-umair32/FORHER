import { useState } from 'react';
import { motion } from 'motion/react';
import { CAST } from '../../data/cast';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getCastMedia, objectPositionFromFocus } from '../../lib/manifest';
import { SectionShell } from '../layout/SectionShell';
import { Reveal } from '../ui/Reveal';

export function MeetTheCast() {
  const { playSfx } = useAudioEngine();
  const reduced = useReducedMotion();
  const [flashedId, setFlashedId] = useState<string | null>(null);

  const handleFreeze = (id: string) => {
    playSfx('shutter');
    setFlashedId(id);
    setTimeout(() => setFlashedId((cur) => (cur === id ? null : cur)), 320);
  };

  return (
    <SectionShell id="cast" chapterId="cast" backdropIndex={0} className="py-20 sm:py-28 px-4 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-12">
        <Reveal className="space-y-3 max-w-xl">
          <p className="font-mono text-xs tracking-[0.22em] text-amber/90 uppercase">
            Reel 1 · Dramatis Personae
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream">
            Meet the cast
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Tap any frame to snap a freeze-frame credit.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {CAST.map((member, idx) => {
            const media = getCastMedia(member.imageKey, member.fallbackIndex);
            const isFlashing = flashedId === member.id;

            return (
              <motion.article
                key={member.id}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: idx * 0.1 }}
                className="group relative rounded-2xl overflow-hidden bg-[#101218] border border-cream/12"
              >
                <button
                  type="button"
                  onClick={() => handleFreeze(member.id)}
                  className="block w-full text-left cursor-pointer focus-visible:outline-none"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-ink">
                    {media && (
                      <img
                        src={media.srcSmall || media.src}
                        alt={member.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: objectPositionFromFocus(media.focus) }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent"
                    />
                    {/* Gentle single shutter flash (no strobing) */}
                    {!reduced && isFlashing && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-tungsten/45 transition-opacity duration-300"
                      />
                    )}
                  </div>

                  {/* Lower-third character card */}
                  <div className="p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-2xl font-light text-cream">
                        {member.name}
                      </h3>
                      <span className="font-mono text-[11px] text-amber/90 shrink-0">
                        {member.ageOrDetail}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] tracking-[0.14em] text-cream/65 uppercase">
                      {member.role}
                    </p>
                    <div className="pt-2 border-t border-cream/10 space-y-1 text-xs sm:text-sm text-cream/80 leading-relaxed">
                      <p>
                        <span className="text-muted">Occupation: </span>
                        {member.occupation}
                      </p>
                      <p>
                        <span className="text-muted">Known for: </span>
                        {member.knownFor}
                      </p>
                    </div>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
