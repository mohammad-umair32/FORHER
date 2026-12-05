import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-ink/70 text-cream border border-cream/15 backdrop-blur-md transition-colors duration-200 hover:bg-cream/15 active:scale-95 cursor-pointer shrink-0',
        className
      )}
      {...props}
    />
  )
);

IconButton.displayName = 'IconButton';
