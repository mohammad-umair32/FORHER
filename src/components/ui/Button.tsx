import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
          size === 'md' ? 'min-h-[44px] px-5 py-2.5 text-sm' : 'min-h-[48px] px-7 py-3 text-sm tracking-wide',
          variant === 'primary' &&
            'bg-amber text-ink hover:bg-tungsten shadow-lg shadow-amber/15',
          variant === 'secondary' &&
            'bg-cream/10 text-cream border border-cream/20 hover:bg-cream/15',
          variant === 'ghost' &&
            'bg-transparent text-cream/80 hover:text-cream hover:bg-cream/10',
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
