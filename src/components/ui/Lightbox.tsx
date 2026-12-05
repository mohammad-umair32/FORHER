import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IoChevronBack, IoChevronForward, IoClose } from 'react-icons/io5';
import { useLockScroll } from '../../hooks/useLockScroll';
import { MediaItem } from '../../lib/manifest';
import { IconButton } from './IconButton';

interface LightboxProps {
  items: MediaItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelect: (idx: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onSelect }: LightboxProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  useLockScroll(isOpen);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && activeIndex !== null) {
        onSelect((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && activeIndex !== null) {
        onSelect((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, activeIndex, items.length, onClose, onSelect]);

  if (!isOpen || activeIndex === null) return null;
  const item = items[activeIndex];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Projector frame viewer"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink/95 backdrop-blur-md p-4 pt-safe pb-safe"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (delta < -48) onSelect((activeIndex + 1) % items.length);
        if (delta > 48) onSelect((activeIndex - 1 + items.length) % items.length);
        touchStartX.current = null;
      }}
    >
      {/* Projector beam glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(244,178,106,0.12),transparent_65%)]"
      />

      <div className="relative z-10 flex items-center justify-between max-w-5xl w-full mx-auto">
        <span className="font-mono text-xs text-cream/70 tabular-nums">
          Frame {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
        <IconButton ref={closeBtnRef} onClick={onClose} aria-label="Close frame viewer">
          <IoClose className="h-5 w-5" />
        </IconButton>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center max-w-5xl w-full mx-auto my-3 min-h-0">
        <img
          src={item.src}
          alt={item.caption || `Film frame ${activeIndex + 1}`}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full rounded-lg object-contain shadow-2xl border border-cream/10"
        />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4 max-w-5xl w-full mx-auto">
        <IconButton
          onClick={() => onSelect((activeIndex - 1 + items.length) % items.length)}
          aria-label="Previous frame"
        >
          <IoChevronBack className="h-5 w-5" />
        </IconButton>

        <div className="text-center min-w-0 flex-1">
          {item.caption && (
            <p className="text-sm sm:text-base text-cream truncate">{item.caption}</p>
          )}
          {item.date && (
            <p className="font-mono text-[11px] text-muted mt-0.5">{item.date}</p>
          )}
        </div>

        <IconButton
          onClick={() => onSelect((activeIndex + 1) % items.length)}
          aria-label="Next frame"
        >
          <IoChevronForward className="h-5 w-5" />
        </IconButton>
      </div>
    </div>,
    document.body
  );
}
