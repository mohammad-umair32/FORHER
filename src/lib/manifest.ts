import rawManifest from '../data/media.generated.json';

export interface MediaFocus {
  x: number;
  y: number;
}

export interface MediaItem {
  file: string;
  type: 'image' | 'video' | 'audio';
  src: string;
  srcSmall: string;
  w: number;
  h: number;
  blur: string;
  color: string;
  poster?: string;
  caption?: string;
  date?: string;
  focus?: MediaFocus;
  grade?: 'warm' | 'cool' | 'bw' | 'none';
}

export interface MediaManifest {
  generatedAt: string;
  scenes: Record<string, MediaItem[]>;
  fitchecks: MediaItem[];
  reel: MediaItem[];
  cast: MediaItem[];
  backdrops: MediaItem[];
  confession: MediaItem[];
  audio: MediaItem[];
  starter: {
    images: MediaItem[];
    clips: MediaItem[];
  };
}

const manifest = rawManifest as MediaManifest;

export function getStarterImages(): MediaItem[] {
  return manifest.starter?.images ?? [];
}

export function getStarterClips(): MediaItem[] {
  return manifest.starter?.clips ?? [];
}

export function getSceneMedia(folder: string): MediaItem[] {
  const items = manifest.scenes?.[folder];
  if (items && items.length > 0) return items;

  // Deterministic fallback from starter images so scenes always have rich 35mm visuals
  const starters = getStarterImages();
  if (starters.length === 0) return [];
  const seed = folder.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return [
    starters[seed % starters.length],
    starters[(seed + 1) % starters.length],
  ];
}

export function getFitCheckMedia(): MediaItem[] {
  if (manifest.fitchecks && manifest.fitchecks.length > 0) {
    return manifest.fitchecks;
  }
  const clips = getStarterClips();
  if (clips.length > 0) return clips;
  return getStarterImages().filter((m) => m.w >= m.h);
}

export function getReelMedia(): MediaItem[] {
  if (manifest.reel && manifest.reel.length > 0) {
    return manifest.reel;
  }
  const starters = getStarterImages();
  if (starters.length === 0) return [];
  // Repeat starter frames across a 12-frame 35mm strip when media-src/reel is empty
  return Array.from({ length: 12 }, (_, idx) => ({
    ...starters[idx % starters.length],
    file: `frame-${String(idx + 1).padStart(2, '0')}.webp`,
    caption: starters[idx % starters.length].caption || `Reel frame ${String(idx + 1).padStart(2, '0')}`,
  }));
}

export function getCastMedia(key: string, fallbackIndex = 0): MediaItem | null {
  const found = manifest.cast?.find((item) =>
    item.file.toLowerCase().startsWith(key.toLowerCase())
  );
  if (found) return found;
  const starters = getStarterImages();
  if (starters.length === 0) return null;
  return starters[fallbackIndex % starters.length];
}

export function getBackdropMedia(index = 0): MediaItem | null {
  if (manifest.backdrops && manifest.backdrops.length > 0) {
    return manifest.backdrops[index % manifest.backdrops.length];
  }
  if (manifest.reel && manifest.reel.length > 0) {
    return manifest.reel[index % manifest.reel.length];
  }
  const starters = getStarterImages();
  return starters.length > 0 ? starters[index % starters.length] : null;
}

export function getTrailerMedia(): MediaItem[] {
  const picks: MediaItem[] = [];
  const seen = new Set<string>();
  const add = (item: MediaItem | null | undefined) => {
    if (!item || seen.has(item.src)) return;
    seen.add(item.src);
    picks.push(item);
  };

  const reel = manifest.reel ?? [];
  const castHer = manifest.cast?.find((m) => m.file.toLowerCase().startsWith('her'));
  const backdrops = manifest.backdrops ?? [];

  add(backdrops[6] ?? reel[17] ?? reel[0]); // THIS DECEMBER
  add(castHer ?? reel[15] ?? reel[0]); // ONE GIRL · SHABNAM (solo portrait of Shabnam)
  add(reel[6] ?? backdrops[4] ?? reel[16]); // 21 CANDLES (glowing lights)
  add(reel[22] ?? reel[19] ?? reel[10]); // FIT CHECKS · ZERO RETAKES
  add(reel[35] ?? backdrops[7] ?? reel[30]); // HAPPY 21ST, SHAB'S

  for (const item of [...reel, ...backdrops]) {
    if (picks.length >= 5) break;
    add(item);
  }

  return picks.length > 0 ? picks : getStarterImages();
}

export function getConfessionMedia(): {
  video: MediaItem | null;
  poster: string | null;
  captionsUrl: string | null;
} {
  const video = manifest.confession?.find((m) => m.type === 'video') ?? null;
  const posterItem = manifest.confession?.find((m) => m.type === 'image') ?? null;
  const fallbackPoster = getBackdropMedia(0)?.src ?? getStarterImages()[4]?.src ?? null;
  return {
    video,
    poster: video?.poster ?? posterItem?.src ?? fallbackPoster,
    captionsUrl: null,
  };
}

export function objectPositionFromFocus(focus?: MediaFocus): string {
  if (!focus) return '50% 45%';
  return `${Math.round(focus.x * 100)}% ${Math.round(focus.y * 100)}%`;
}
