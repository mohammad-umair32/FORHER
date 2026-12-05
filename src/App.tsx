import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { GrainOverlay } from './components/cinema/GrainOverlay';
import { VignetteOverlay } from './components/cinema/VignetteOverlay';
import { TimecodeHUD } from './components/cinema/TimecodeHUD';
import { ChapterScrubber } from './components/cinema/ChapterScrubber';
import { AudioDock } from './components/layout/AudioDock';
import { NowPlayingToast } from './components/layout/NowPlayingToast';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { Gate } from './components/sections/Gate';
import { OpeningTitles } from './components/sections/OpeningTitles';
import { MeetTheCast } from './components/sections/MeetTheCast';
import { AsciiPortraitSection } from './components/sections/AsciiPortraitSection';
import { AwardsNight } from './components/sections/AwardsNight';
import { TheScenes } from './components/sections/TheScenes';
import { Intermission } from './components/sections/Intermission';
import { HeartSection } from './components/sections/HeartSection';
import { GestureSection } from './components/sections/GestureSection';
import { useScrollTimecode } from './hooks/useScrollTimecode';

const FitCheckFiles = lazy(() =>
  import('./components/sections/FitCheckFiles').then((m) => ({ default: m.FitCheckFiles }))
);
const FilmReel = lazy(() =>
  import('./components/sections/FilmReel').then((m) => ({ default: m.FilmReel }))
);
const TwoMoons = lazy(() =>
  import('./components/sections/TwoMoons').then((m) => ({ default: m.TwoMoons }))
);
const Finale = lazy(() =>
  import('./components/sections/Finale').then((m) => ({ default: m.Finale }))
);
const Trailer = lazy(() =>
  import('./components/overlays/Trailer').then((m) => ({ default: m.Trailer }))
);

function SectionFallback() {
  return <div className="min-h-[60svh] bg-ink" aria-hidden="true" />;
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const { progress, activeChapterIndex, reel, sceneNumber, timecode } =
    useScrollTimecode(entered);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    if (!entered) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
    return () => cancelAnimationFrame(raf);
  }, [entered]);

  const handleEnter = useCallback(() => {
    window.scrollTo(0, 0);
    setEntered(true);
  }, []);

  const handleCloseTrailer = useCallback(() => setTrailerOpen(false), []);

  if (!entered) {
    return (
      <>
        <GrainOverlay />
        <VignetteOverlay />
        <Gate onEnter={handleEnter} />
      </>
    );
  }

  return (
    <SmoothScroll>
      <div className="relative min-h-[100svh] bg-ink text-cream">
        <GrainOverlay />
        <VignetteOverlay />

        <TimecodeHUD
          reel={reel}
          sceneNumber={sceneNumber}
          timecode={timecode}
          hidden={cinemaMode}
        />

        <AudioDock
          cinemaMode={cinemaMode}
          onToggleCinemaMode={() => setCinemaMode((c) => !c)}
        />

        <NowPlayingToast />

        <ChapterScrubber
          progress={progress}
          activeChapterIndex={activeChapterIndex}
          hidden={cinemaMode}
        />

        <main>
          <OpeningTitles onOpenTrailer={() => setTrailerOpen(true)} />
          <MeetTheCast />
          <AsciiPortraitSection />

          <Suspense fallback={<SectionFallback />}>
            <FitCheckFiles />
          </Suspense>

          <AwardsNight />
          <TheScenes />

          <Suspense fallback={<SectionFallback />}>
            <FilmReel />
          </Suspense>

          <Intermission />
          <HeartSection />
          <GestureSection />

          <Suspense fallback={<SectionFallback />}>
            <TwoMoons />
          </Suspense>

          <Suspense fallback={<SectionFallback />}>
            <Finale />
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <Trailer open={trailerOpen} onClose={handleCloseTrailer} />
        </Suspense>
      </div>
    </SmoothScroll>
  );
}
