import { useEffect, useRef, useState } from 'react';
import { IoRefresh } from 'react-icons/io5';
import { MESSAGES_COPY } from '../../data/messages';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';

/**
 * Hosts the unmodified read-only /experiences/ascii-portrait.html inside a seamless #050505 cinema frame.
 * Framed with generous margins around the iframe so mobile touch-scrolling never gets trapped by
 * the inner canvas's touch-action: none.
 */
export function AsciiPortraitSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useSceneMusic(sectionRef, 'keep', true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setNearViewport(entry.isIntersecting);
        }
      },
      { rootMargin: '280px 0px 280px 0px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { portrait } = MESSAGES_COPY;

  return (
    <SectionShell
      id="portrait"
      chapterId="portrait"
      className="bg-[#050505] py-20 sm:py-28 px-5 sm:px-8"
    >
      <div ref={sectionRef} className="mx-auto max-w-4xl flex flex-col items-center space-y-6">
        <div className="text-center space-y-2 max-w-xl">
          <p className="font-mono text-xs tracking-[0.22em] text-amber/90 uppercase">
            {portrait.kicker}
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream">
            {portrait.title}
          </h2>
        </div>

        {/* Seamless #050505 frame with comfortable mobile scroll margins outside */}
        <div
          className="relative rounded-2xl border border-amber/20 shadow-[0_0_55px_rgba(244,178,106,0.08)] overflow-hidden bg-[#050505]"
          style={{ width: 'min(86vw, 480px)', aspectRatio: '7 / 8' }}
        >
          {nearViewport ? (
            <iframe
              key={replayKey}
              src="/experiences/ascii-portrait.html"
              title="Living ASCII Portrait"
              className="h-full w-full border-0 bg-[#050505]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#050505]">
              <span className="font-mono text-xs text-muted">Gathering stardust…</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 text-center">
          <p className="font-serif italic text-base sm:text-lg text-cream/75 max-w-md">
            {portrait.caption}
          </p>
          <Button variant="ghost" onClick={() => setReplayKey((k) => k + 1)}>
            <IoRefresh className="h-4 w-4 text-amber" />
            <span>Reassemble</span>
          </Button>
        </div>
      </div>
    </SectionShell>
  );
}
