import { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { getBackdropMedia } from '../../lib/manifest';

interface SectionShellProps {
  id: string;
  chapterId?: string;
  children: ReactNode;
  backdropIndex?: number;
  allowSticky?: boolean;
  className?: string;
}

export function SectionShell({
  id,
  chapterId,
  children,
  backdropIndex,
  allowSticky = false,
  className,
}: SectionShellProps) {
  const backdrop = backdropIndex !== undefined ? getBackdropMedia(backdropIndex) : null;

  return (
    <section
      id={id}
      data-chapter-id={chapterId}
      className={cn('relative w-full bg-ink', !allowSticky && 'overflow-x-clip', className)}
    >
      {backdrop && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={backdrop.blur || backdrop.srcSmall || backdrop.src}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className={cn(
              'h-full w-full object-cover scale-110 opacity-20',
              !backdrop.blur && 'blur-xl'
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/75 to-ink" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
