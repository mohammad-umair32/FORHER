import { useState } from 'react';
import { IoDownloadOutline } from 'react-icons/io5';
import { CONFIG } from '../../data/config';
import { MESSAGES_COPY } from '../../data/messages';
import { getCastMedia, getReelMedia, getStarterImages } from '../../lib/manifest';
import { Button } from '../ui/Button';

export function Souvenir() {
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const chosen = getCastMedia('her', CONFIG.posterPhotoIndex) ?? getReelMedia()[0] ?? getStarterImages()[0];

  const buildPosterBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Deep cinema ink base
    ctx.fillStyle = '#08090d';
    ctx.fillRect(0, 0, 1200, 1600);

    // Draw chosen photo in upper frame
    if (chosen) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const targetW = 1040;
          const targetH = 980;
          const scale = Math.max(targetW / img.width, targetH / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          const fx = chosen.focus?.x ?? 0.5;
          const fy = chosen.focus?.y ?? 0.35;
          ctx.save();
          ctx.beginPath();
          ctx.rect(80, 90, targetW, targetH);
          ctx.clip();
          ctx.drawImage(img, 80 + (targetW - dw) * fx, 90 + (targetH - dh) * fy, dw, dh);
          ctx.restore();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = chosen.src;
      });
    }

    // Subtle hairline border
    ctx.strokeStyle = 'rgba(244, 178, 106, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, 1096, 1496);

    // Gradient fade at bottom of photo
    const grad = ctx.createLinearGradient(0, 760, 0, 1120);
    grad.addColorStop(0, 'rgba(8, 9, 13, 0)');
    grad.addColorStop(1, '#08090d');
    ctx.fillStyle = grad;
    ctx.fillRect(80, 760, 1040, 360);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F4B26A';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText('35MM GOLDEN HOUR · 6 DECEMBER 2026', 600, 1175);

    ctx.fillStyle = '#F6EEDF';
    ctx.font = '300 72px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`HAPPY BIRTHDAY, ${CONFIG.herName}`, 600, 1270);

    ctx.fillStyle = '#FFD9A6';
    ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(MESSAGES_COPY.opening.tagline, 600, 1335);

    ctx.fillStyle = 'rgba(246, 238, 223, 0.65)';
    ctx.font = '400 20px "IBM Plex Mono", monospace';
    ctx.fillText(`A FILM BY ${CONFIG.myName} · STARRING ${CONFIG.herName}`, 600, 1435);
    ctx.fillText(`SCREEN ${CONFIG.age} · ADMIT ONE`, 600, 1475);

    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const blob = await buildPosterBlob();
      if (!blob) return;

      const file = new File([blob], 'birthday-poster.png', { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };

      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({
          files: [file],
          title: `Happy Birthday, ${CONFIG.herName}`,
        });
      } else {
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'birthday-poster.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch {
      // User dismissed share sheet
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="py-12 px-5 text-center space-y-5 border-t border-cream/10">
      <p className="font-mono text-xs tracking-[0.2em] text-amber/90 uppercase">
        {MESSAGES_COPY.finale.souvenirTitle}
      </p>
      <p className="text-sm text-muted max-w-md mx-auto">
        Keep a 35mm theatrical poster from tonight’s screening.
      </p>
      <div>
        <Button variant="secondary" onClick={handleSave} disabled={saving}>
          <IoDownloadOutline className="h-4 w-4 text-amber" />
          <span>{saving ? 'Preparing poster…' : MESSAGES_COPY.finale.souvenirAction}</span>
        </Button>
      </div>
      {previewUrl && (
        <div className="pt-4">
          <img
            src={previewUrl}
            alt="Generated birthday movie poster"
            className="mx-auto max-w-[260px] rounded-lg border border-amber/30 shadow-2xl"
          />
          <p className="mt-2 font-mono text-[10px] text-muted">
            On phones, long-press the poster above if it did not save automatically.
          </p>
        </div>
      )}
    </div>
  );
}
