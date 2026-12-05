import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IoArrowBack, IoOpenOutline } from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { useAudioEngine } from '../../hooks/useAudioEngine';
import { useLockScroll } from '../../hooks/useLockScroll';

interface GestureOverlayProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const GESTURE_STORAGE_KEY = 'letter.v1';

/**
 * Full-screen overlay hosting /experiences/gesture.html via a portal to document.body.
 * - Uses refs for callbacks so StrictMode or re-renders never tear down and auto-close the overlay.
 * - Grants camera & microphone permissions explicitly on the iframe and includes a direct new-tab fallback.
 */
export function GestureOverlay({ open, onClose, returnFocusRef }: GestureOverlayProps) {
  useLockScroll(open);
  const { duck, restoreDuck } = useAudioEngine();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    try {
      if (!localStorage.getItem(GESTURE_STORAGE_KEY)) {
        localStorage.setItem(
          GESTURE_STORAGE_KEY,
          JSON.stringify({
            words: [...CONFIG.gestureWords],
            en: '',
            zh: '',
          })
        );
      }
    } catch {
      // Ignore storage failures
    }

    duck(0.08);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      restoreDuck();
      setTimeout(() => returnFocusRef?.current?.focus(), 60);
    };
  }, [open, duck, restoreDuck, returnFocusRef]);

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Say it with your hands"
      className="fixed inset-0 z-[100] flex flex-col bg-bars text-cream"
    >
      {/* Slim external top bar (never overlaps gesture.html's internal controls) */}
      <header className="pt-safe px-3 sm:px-5 h-[56px] flex items-center justify-between gap-2 border-b border-cream/12 bg-ink shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-full text-sm text-cream hover:bg-cream/10 cursor-pointer"
        >
          <IoArrowBack className="h-4 w-4 text-amber" />
          <span>{MESSAGES_COPY.gesture.backLabel}</span>
        </button>

        <span className="hidden sm:inline font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
          Reel 3 · Hands
        </span>

        <a
          href="/experiences/gesture.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full border border-cream/15 text-xs font-mono text-cream/85 hover:bg-cream/10"
        >
          <IoOpenOutline className="h-3.5 w-3.5 text-amber" />
          <span>Open full view</span>
        </a>
      </header>

      <iframe
        src="/experiences/gesture.html"
        title="Say it with your hands"
        allow="camera *; microphone *"
        className="w-full flex-1 border-0 bg-ink"
      />
    </div>,
    document.body
  );
}
