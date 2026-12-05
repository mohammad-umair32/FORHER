import { ReactNode } from 'react';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { cn } from '../../lib/cn';

interface TicketProps {
  progress: number;
  isPrinting: boolean;
  footerSlot?: ReactNode;
  className?: string;
}

export function Ticket({ progress, isPrinting, footerSlot, className }: TicketProps) {
  const { gate } = MESSAGES_COPY;

  return (
    <div
      className={cn(
        'relative w-full max-w-md mx-auto rounded-2xl border border-amber/30 bg-gradient-to-br from-[#171411] via-[#100f12] to-[#0a0c10] text-cream shadow-2xl overflow-hidden',
        className
      )}
    >
      {/* Subtle projector sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-amber/10 blur-3xl"
      />

      {/* Top main ticket body */}
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] tracking-[0.22em] text-amber/90">
              {gate.admit}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-light tracking-tight text-cream">
              {CONFIG.herName}
            </h1>
            <p className="text-xs text-muted">{gate.dedication}</p>
          </div>

          {/* Film-red cinema stamp */}
          <div className="shrink-0 -rotate-6 rounded border-2 border-film-red/80 px-2.5 py-1 text-center">
            <span className="block font-mono text-[10px] font-medium tracking-[0.18em] text-film-red">
              {gate.screen}
            </span>
            <span className="block font-mono text-[9px] tracking-[0.14em] text-cream/75">
              {gate.seat}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-cream/70 tabular-nums">
          <span>{gate.date}</span>
          <span aria-hidden="true">·</span>
          <span>35MM GOLDEN HOUR</span>
          <span aria-hidden="true">·</span>
          <span>{CONFIG.runtimeMinutes}:00</span>
        </div>
      </div>

      {/* Perforated divider */}
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="h-5 w-5 -ml-2.5 rounded-full bg-ink border-r border-amber/25 shrink-0"
        />
        <div className="w-full border-t border-dashed border-amber/25 mx-1" />
        <span
          aria-hidden="true"
          className="h-5 w-5 -mr-2.5 rounded-full bg-ink border-l border-amber/25 shrink-0"
        />
      </div>

      {/* Bottom stub: printing progress or action */}
      <div className="p-6 sm:p-7 pt-5">
        {isPrinting && (
          <div className="mb-4 space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px] text-cream/70 tabular-nums">
              <span>{gate.printingLabel}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div className="h-1 w-full rounded-full bg-cream/10 overflow-hidden">
              <div
                className="h-full bg-amber transition-transform duration-150 origin-left"
                style={{ transform: `scaleX(${Math.max(0.04, progress)})` }}
              />
            </div>
          </div>
        )}
        {footerSlot}
      </div>
    </div>
  );
}
