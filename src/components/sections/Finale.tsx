import { useEffect, useRef, useState } from 'react';
import {
  IoArrowUp,
  IoExpand,
  IoPause,
  IoPlay,
  IoRefresh,
  IoVolumeHigh,
  IoVolumeMute,
} from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { formatDuration } from '../../lib/format';
import { getConfessionMedia } from '../../lib/manifest';
import { LetterboxBars } from '../cinema/LetterboxBars';
import { SectionShell } from '../layout/SectionShell';
import { Button } from '../ui/Button';
import { Credits } from './Credits';
import { Souvenir } from './Souvenir';

export function Finale() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Fade score fully to silence when the confession section arrives
  useSceneMusic(sectionRef, 'silence', true);

  const confession = getConfessionMedia();
  const hasVideo = Boolean(confession.video);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ended, setEnded] = useState(false);
  const [isVertical, setIsVertical] = useState(false);

  // Pause video automatically if she scrolls away mid-playback
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !hasVideo) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
            setPlaying(false);
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasVideo]);

  const handleStartVideo = () => {
    setStarted(true);
    setEnded(false);
    const v = videoRef.current;
    if (v) {
      v.muted = false;
      setMuted(false);
      v.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SectionShell id="finale" chapterId="finale" className="bg-bars">
      <div ref={sectionRef} className="relative min-h-[100svh] flex flex-col justify-center px-4 sm:px-8 py-20">
        <LetterboxBars visible />

        <div className="relative z-10 mx-auto w-full max-w-4xl space-y-6">
          <div className="text-center space-y-2">
            <p className="font-mono text-xs tracking-[0.24em] text-amber/90 uppercase">
              Final Scene · The Confession
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream">
              For you, out loud
            </h2>
          </div>

          {/* Horizontal widescreen frame by default (adapts if a vertical video is later dropped in) */}
          <div
            className={
              isVertical
                ? 'relative mx-auto max-w-sm aspect-[9/16] rounded-2xl overflow-hidden border border-amber/30 bg-ink shadow-2xl'
                : 'relative mx-auto w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-amber/30 bg-ink shadow-2xl'
            }
          >
            {hasVideo && confession.video ? (
              <>
                <video
                  ref={videoRef}
                  src={confession.video.src}
                  poster={confession.poster ?? undefined}
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    setDuration(v.duration || 0);
                    if (v.videoHeight > v.videoWidth) setIsVertical(true);
                  }}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onEnded={() => {
                    setPlaying(false);
                    setEnded(true);
                  }}
                  className="h-full w-full object-contain bg-bars"
                >
                  {CONFIG.confessionVideo.captions && (
                    <track
                      kind="captions"
                      src={CONFIG.confessionVideo.captions}
                      label="English"
                    />
                  )}
                </video>

                {!started && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/70 backdrop-blur-xs p-6 text-center space-y-4">
                    <Button size="lg" onClick={handleStartVideo}>
                      <IoPlay className="h-4 w-4" />
                      <span>{MESSAGES_COPY.finale.playPrompt}</span>
                    </Button>
                  </div>
                )}

                {started && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bars/95 via-bars/60 to-transparent px-3 sm:px-4 py-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? 'Pause' : 'Play'}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-cream cursor-pointer"
                    >
                      {playing ? <IoPause className="h-5 w-5" /> : <IoPlay className="h-5 w-5" />}
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, duration)}
                      value={currentTime}
                      aria-label="Seek video"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCurrentTime(val);
                        if (videoRef.current) videoRef.current.currentTime = val;
                      }}
                      className="flex-1 accent-amber cursor-pointer"
                    />

                    <span className="font-mono text-[11px] text-cream/75 tabular-nums hidden sm:inline">
                      {formatDuration(currentTime)} / {formatDuration(duration)}
                    </span>

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute video' : 'Mute video'}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-cream cursor-pointer"
                    >
                      {muted ? <IoVolumeMute className="h-5 w-5" /> : <IoVolumeHigh className="h-5 w-5" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label="Fullscreen"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-cream cursor-pointer"
                    >
                      <IoExpand className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="relative h-full w-full flex flex-col items-center justify-center p-6 sm:p-10 text-center space-y-4 bg-gradient-to-br from-[#141210] to-ink">
                {confession.poster && (
                  <img
                    src={confession.poster}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-25"
                  />
                )}
                <div className="relative z-10 space-y-3 max-w-md">
                  <p className="font-serif text-2xl sm:text-3xl font-light text-cream">
                    {MESSAGES_COPY.finale.placeholderTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {MESSAGES_COPY.finale.placeholderBody}
                  </p>
                  <div className="pt-2">
                    <Button variant="secondary" onClick={() => setEnded(true)}>
                      <IoPlay className="h-4 w-4 text-amber" />
                      <span>{MESSAGES_COPY.finale.playPrompt}</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Post-video actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {ended && (
              <p className="w-full text-center font-serif text-3xl sm:text-4xl tracking-[0.2em] text-amber font-light py-4">
                {MESSAGES_COPY.finale.theEnd}
              </p>
            )}

            {hasVideo && (
              <Button variant="secondary" onClick={handleStartVideo}>
                <IoRefresh className="h-4 w-4 text-amber" />
                <span>{MESSAGES_COPY.finale.watchAgain}</span>
              </Button>
            )}

            <Button variant="ghost" onClick={scrollToTop}>
              <IoArrowUp className="h-4 w-4 text-amber" />
              <span>{MESSAGES_COPY.finale.backToTop}</span>
            </Button>
          </div>
        </div>
      </div>

      {CONFIG.showCredits && <Credits />}
      <Souvenir />
    </SectionShell>
  );
}
