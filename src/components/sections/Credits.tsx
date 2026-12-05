import { CONFIG } from '../../data/config';
import { CREDITS_DATA } from '../../data/credits';
import { TRACKS } from '../../data/music';
import { getBackdropMedia, getReelMedia } from '../../lib/manifest';
import { Reveal } from '../ui/Reveal';

export function Credits() {
  const backdrop = getBackdropMedia(3) || getReelMedia()[0];

  return (
    <div className="relative py-20 sm:py-28 px-5 overflow-hidden border-t border-cream/10">
      {backdrop && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20">
          <img
            src={backdrop.blur || backdrop.srcSmall || backdrop.src}
            alt=""
            loading="lazy"
            className={backdrop.blur ? 'h-full w-full object-cover' : 'h-full w-full object-cover blur-md'}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-xl text-center space-y-14">
        <Reveal className="space-y-2">
          <p className="font-mono text-[11px] tracking-[0.26em] text-amber/90 uppercase">
            End Credits
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-light tracking-wide text-cream">
            {CREDITS_DATA.title}
          </h3>
        </Reveal>

        <div className="space-y-6">
          {CREDITS_DATA.rows.map((row, idx) => (
            <Reveal key={idx} delay={idx * 0.05} className="space-y-1">
              <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                {row.role}
              </p>
              <p className="font-serif text-xl sm:text-2xl font-light text-cream">
                {row.name}
              </p>
            </Reveal>
          ))}
        </div>

        {/* Soundtrack block generated from music.ts */}
        <Reveal className="pt-6 border-t border-cream/10 space-y-4">
          <p className="font-mono text-[10px] tracking-[0.22em] text-amber/90 uppercase">
            Original Motion Picture Soundtrack
          </p>
          <div className="space-y-2">
            {TRACKS.map((track) => (
              <p key={track.id} className="text-xs sm:text-sm text-cream/80">
                <span className="font-serif italic text-base text-cream">{track.title}</span>
                <span className="mx-2 text-muted">·</span>
                <span className="text-muted">{track.artist}</span>
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal className="pt-4">
          <p className="font-serif italic text-2xl sm:text-3xl text-tungsten">
            {CREDITS_DATA.finalLine}
          </p>
        </Reveal>

        {/* Optional post-credits ticket coupon stinger */}
        {CONFIG.showPostCreditsStinger && (
          <Reveal className="pt-6">
            <div className="mx-auto max-w-sm rounded-xl border border-dashed border-amber/40 bg-amber/5 px-5 py-4 space-y-1">
              <p className="font-mono text-[11px] tracking-[0.18em] text-amber">
                {CREDITS_DATA.postCreditsCoupon.label}
              </p>
              <p className="font-mono text-[10px] text-muted">
                {CREDITS_DATA.postCreditsCoupon.sublabel}
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
