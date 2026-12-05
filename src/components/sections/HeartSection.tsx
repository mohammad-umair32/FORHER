import { useEffect, useRef, useState } from 'react';
import { IoRefresh } from 'react-icons/io5';
import { MESSAGES_COPY } from '../../data/messages';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';

/**
 * Hosts the unmodified read-only /experiences/heart.html inside a seamless #060208 cinema frame.
 * Mounts only when near the viewport so the word-heart animation starts cleanly on arrival,
 * and unmounts when far away so returning replays it.
 */
export function HeartSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useSceneMusic(sectionRef, 'tender', true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setNearViewport(entry.isIntersecting);
        }
      },
      { rootMargin: '260px 0px 260px 0px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <SectionShell
      id="heart"
      chapterId="heart"
      className="bg-[#060208] py-20 sm:py-28 px-4"
    >
      <div ref={sectionRef} className="mx-auto max-w-4xl flex flex-col items-center space-y-6">
        <div className="text-center space-y-2">
          <p className="font-mono text-xs tracking-[0.22em] text-amber/90 uppercase">
            Reel 3 · Love
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream">
            {MESSAGES_COPY.heart.title}
          </h2>
        </div>

        {/* Seamless #060208 cinema frame */}
        <div
          className="relative rounded-2xl border border-amber/25 shadow-[0_0_60px_rgba(244,178,106,0.12)] overflow-hidden bg-[#060208]"
          style={{ width: 'min(92vw, 720px)', aspectRatio: '1 / 1' }}
        >
          {nearViewport ? (
            <iframe
              key={replayKey}
              src="/experiences/heart.html"
              title="I love you in every language"
              className="h-full w-full border-0 bg-[#060208]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#060208]">
              <span className="font-mono text-xs text-muted">Loading scene…</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 text-center">
          <p className="font-serif italic text-lg text-cream/80">
            {MESSAGES_COPY.heart.caption}
          </p>
          <Button variant="ghost" onClick={() => setReplayKey((k) => k + 1)}>
            <IoRefresh className="h-4 w-4 text-amber" />
            <span>Replay</span>
          </Button>
        </div>
      </div>
    </SectionShell>
  );
}
