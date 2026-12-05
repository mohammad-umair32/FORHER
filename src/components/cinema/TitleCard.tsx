import { cn } from '../../lib/cn';

interface TitleCardProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export function TitleCard({ kicker, title, subtitle, className }: TitleCardProps) {
  return (
    <div className={cn('text-center px-6 max-w-2xl mx-auto space-y-4', className)}>
      {kicker && (
        <p className="font-mono text-xs tracking-[0.25em] text-amber/90 uppercase">
          {kicker}
        </p>
      )}
      <h2 className="font-serif text-4xl sm:text-6xl font-light tracking-wide text-cream text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="font-serif italic text-lg sm:text-2xl text-cream/80 text-balance leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
