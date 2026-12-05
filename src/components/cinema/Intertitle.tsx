import { cn } from '../../lib/cn';

interface IntertitleProps {
  text: string;
  caption?: string;
  className?: string;
}

/**
 * Silent-film intertitle card: black ground, thin double border, centered serif prose.
 */
export function Intertitle({ text, caption, className }: IntertitleProps) {
  return (
    <div
      className={cn(
        'relative mx-auto w-full max-w-xl bg-bars/90 p-2 border border-cream/25 shadow-2xl',
        className
      )}
    >
      <div className="border border-cream/15 px-6 py-10 sm:px-12 sm:py-14 text-center space-y-5">
        <span
          aria-hidden="true"
          className="inline-block h-1.5 w-8 border-t border-b border-amber/60"
        />
        <p className="font-serif text-xl sm:text-3xl font-light leading-relaxed text-cream text-balance">
          “{text}”
        </p>
        {caption && (
          <p className="font-mono text-[11px] tracking-[0.2em] text-amber/80">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
