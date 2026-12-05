import {
  IoEyeOffOutline,
  IoEyeOutline,
  IoMusicalNotes,
  IoPlaySkipForward,
  IoVolumeHigh,
  IoVolumeMute,
} from 'react-icons/io5';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { cn } from '../../lib/cn';

interface AudioDockProps {
  cinemaMode: boolean;
  onToggleCinemaMode: () => void;
}

export function AudioDock({ cinemaMode, onToggleCinemaMode }: AudioDockProps) {
  const { muted, toggleMute, failedPlayback, retryCurrent, nextTrack, currentTrack } =
    useAudioEngine();

  return (
    <div className="fixed right-3 sm:right-5 top-0 pt-safe z-40 flex items-center gap-2 py-1.5">
      {failedPlayback && (
        <button
          type="button"
          onClick={retryCurrent}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-amber text-ink font-mono text-[11px] font-medium shadow-lg cursor-pointer"
        >
          <IoMusicalNotes className="h-3.5 w-3.5" />
          <span>Tap for music</span>
        </button>
      )}

      {currentTrack && (
        <button
          type="button"
          onClick={nextTrack}
          aria-label="Switch background song"
          title={`Playing: ${currentTrack.title} · Tap to switch song`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full bg-ink/85 sm:bg-ink/60 border border-cream/15 text-cream/85 hover:bg-cream/10 sm:backdrop-blur-md transition-colors duration-200 cursor-pointer"
        >
          <IoPlaySkipForward className="h-3.5 w-3.5 text-amber" />
          <span className="hidden md:inline font-mono text-[10px] tracking-wider uppercase text-cream/80">
            Next song
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleCinemaMode}
        aria-label={cinemaMode ? 'Show film HUD' : 'Hide film HUD (Cinema mode)'}
        title={cinemaMode ? 'Show HUD' : 'Cinema mode'}
        className={cn(
          'inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border transition-colors duration-200 cursor-pointer sm:backdrop-blur-md',
          cinemaMode
            ? 'bg-amber/20 border-amber/40 text-amber'
            : 'bg-ink/85 sm:bg-ink/60 border-cream/15 text-cream/80 hover:text-cream'
        )}
      >
        {cinemaMode ? <IoEyeOutline className="h-4 w-4" /> : <IoEyeOffOutline className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute score' : 'Mute score'}
        title={muted ? 'Unmute' : 'Mute'}
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full bg-ink/85 sm:bg-ink/60 border border-cream/15 text-cream/90 hover:bg-cream/10 sm:backdrop-blur-md transition-colors duration-200 cursor-pointer"
      >
        {muted ? (
          <IoVolumeMute className="h-4 w-4 text-cream/60" />
        ) : (
          <>
            <IoVolumeHigh className="h-4 w-4 text-amber" />
            <span aria-hidden="true" className="hidden sm:flex items-end gap-[2px] h-3">
              <span className="w-[2px] h-2 bg-amber/90 animate-pulse" />
              <span className="w-[2px] h-3 bg-amber/90 animate-pulse [animation-delay:150ms]" />
              <span className="w-[2px] h-1.5 bg-amber/90 animate-pulse [animation-delay:300ms]" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
