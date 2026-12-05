import { cn } from '../../lib/cn';

interface LightLeakProps {
  tone?: 'amber' | 'teal' | 'blush';
  position?: 'top-left' | 'bottom-right' | 'center';
  className?: string;
}

export function LightLeak({
  tone = 'amber',
  position = 'top-left',
  className,
}: LightLeakProps) {
  const colorClass =
    tone === 'teal'
      ? 'from-shadow-teal/40 via-shadow-teal/10 to-transparent'
      : tone === 'blush'
        ? 'from-blush/20 via-amber/10 to-transparent'
        : 'from-amber/22 via-tungsten/8 to-transparent';

  const posClass =
    position === 'bottom-right'
      ? 'bg-gradient-to-tl bottom-0 right-0'
      : position === 'center'
        ? 'bg-[radial-gradient(circle_at_center,rgba(244,178,106,0.16),transparent_65%)] inset-0'
        : 'bg-gradient-to-br top-0 left-0';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 opacity-75',
        colorClass,
        posClass,
        className
      )}
    />
  );
}
