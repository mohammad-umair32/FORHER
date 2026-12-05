import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IoHandLeftOutline } from 'react-icons/io5';
import { MESSAGES_COPY } from '../../data/messages';
import { useSceneMusic } from '../../hooks/useSceneMusic';
import { LightLeak } from '../cinema/LightLeak';
import { SectionShell } from '../layout/SectionShell';
import { GestureOverlay } from '../overlays/GestureOverlay';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';

export function GestureSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useSceneMusic(sectionRef, 'keep', true);

  const [showPreSheet, setShowPreSheet] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);

  const handleCloseOverlay = useCallback(() => {
    setOverlayOpen(false);
  }, []);

  const { gesture } = MESSAGES_COPY;

  return (
    <SectionShell id="gesture" chapterId="gesture" backdropIndex={4} className="bg-ink py-24 sm:py-32 px-4">
      <div ref={sectionRef} className="relative mx-auto max-w-2xl">
        <LightLeak tone="blush" position="center" className="opacity-35" />

        <GlassCard className="relative z-10 p-7 sm:p-10 text-center space-y-6">
          <p className="font-mono text-xs tracking-[0.22em] text-amber/90 uppercase">
            {gesture.kicker}
          </p>

          {/* Subtle looping pinch-demo icon */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-amber/30 bg-amber/10">
            <IoHandLeftOutline className="h-9 w-9 text-tungsten animate-pulse" />
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-cream text-balance">
              {gesture.title}
            </h2>
            <p className="text-sm sm:text-base text-muted">{gesture.subtitle}</p>
          </div>

          <div className="pt-2">
            <Button
              ref={triggerRef}
              size="lg"
              onClick={() => setShowPreSheet(true)}
            >
              {gesture.cta}
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* Pre-permission disclosure sheet (portaled above SectionShell stacking context) */}
      {showPreSheet &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={gesture.sheetTitle}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-bars/75 backdrop-blur-sm p-4 pb-safe"
          >
            <GlassCard className="w-full max-w-md p-6 space-y-5">
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-light text-cream">
                  {gesture.sheetTitle}
                </h3>
                <p className="text-sm text-cream/80 leading-relaxed">
                  {gesture.sheetBody}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  className="flex-1"
                  onClick={() => {
                    setShowPreSheet(false);
                    setOverlayOpen(true);
                  }}
                >
                  {gesture.sheetConfirm}
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowPreSheet(false)}
                >
                  {gesture.sheetCancel}
                </Button>
              </div>
            </GlassCard>
          </div>,
          document.body
        )}

      <GestureOverlay
        open={overlayOpen}
        onClose={handleCloseOverlay}
        returnFocusRef={triggerRef}
      />
    </SectionShell>
  );
}
