import { cn } from '../../lib/cn';

interface TimecodeHUDProps {
  reel: number;
  sceneNumber: number;
  timecode: string;
  hidden?: boolean;
}

export function TimecodeHUD({ reel, sceneNumber, timecode, hidden }: TimecodeHUDProps) {
  return (
    <div
      aria-hidden={hidden}
      className={cn(
        'pointer-events-none fixed left-3 sm:left-5 top-0 pt-safe z-40 transition-opacity duration-300',
        hidden ? 'opacity-0' : 'opacity-100'
      )}
    >
      <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] text-cream/75 tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] py-2">
        <span className="text-amber/90">REEL {reel}</span>
        <span aria-hidden="true" className="text-cream/40">·</span>
        <span className="hidden sm:inline">SCENE {String(sceneNumber).padStart(2, '0')}</span>
        <span aria-hidden="true" className="hidden sm:inline text-cream/40">·</span>
        <span>{timecode}</span>
      </div>
    </div>
  );
}
