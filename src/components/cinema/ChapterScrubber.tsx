import { CONFIG } from '../../data/config';
import { cn } from '../../lib/cn';

interface ChapterScrubberProps {
  progress: number;
  activeChapterIndex: number;
  hidden?: boolean;
}

export function ChapterScrubber({
  progress,
  activeChapterIndex,
  hidden,
}: ChapterScrubberProps) {
  const jumpToChapter = (id: string) => {
    const el = document.querySelector<HTMLElement>(`[data-chapter-id="${id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Film chapters"
      className={cn(
        'fixed bottom-0 inset-x-0 z-40 pb-safe px-3 sm:px-6 transition-opacity duration-300',
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      )}
    >
      <div className="mx-auto max-w-3xl">
        {/* Progress hairline + interactive chapter ticks */}
        <div className="relative flex items-center justify-between gap-1 py-1.5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-cream/12 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-amber/80 origin-left transition-transform duration-150"
              style={{ transform: `scaleX(${Math.max(0.01, progress)})` }}
            />
          </div>

          {CONFIG.chapters.map((chapter, idx) => {
            const isActive = idx === activeChapterIndex;
            const isPast = idx < activeChapterIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToChapter(chapter.id)}
                title={chapter.label}
                aria-label={`Jump to ${chapter.label}`}
                className="group relative flex items-center justify-center min-w-[22px] min-h-[28px] sm:min-w-[28px] cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={cn(
                    'block rounded-full transition-all duration-200',
                    isActive
                      ? 'h-2.5 w-2.5 bg-amber ring-4 ring-amber/20'
                      : isPast
                        ? 'h-1.5 w-1.5 bg-tungsten/75 group-hover:scale-125'
                        : 'h-1.5 w-1.5 bg-cream/35 group-hover:bg-cream/80 group-hover:scale-125'
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
