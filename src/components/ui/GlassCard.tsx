import { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function GlassCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-ink/75 border border-cream/12 backdrop-blur-md shadow-2xl',
        className
      )}
      {...props}
    />
  );
}
