# Media Assets Guide

Drop your personal originals into `media-src/` (this folder is git-ignored so private media is never pushed accidentally). Then run:

```bash
npm run media
```

`npm run build` automatically runs `npm run media` before bundling.

---

## Folder Map

| Folder | What goes here | Notes |
| --- | --- | --- |
| `media-src/scenes/01-how-it-began/` ... `09-still-falling/` | Photos & clips per scene | Sorted naturally by filename (`01.jpg`, `02.jpg`). Add folders matching `src/data/scenes.ts`. |
| `media-src/fitchecks/` | Fit-check clips & photos | Displayed in the **horizontal** 16:9 widescreen film stage. |
| `media-src/reel/` | 20–40 photos for the horizontal 35mm film strip | Sorted by filename. |
| `media-src/cast/` | `her.jpg`, `him.jpg`, and supporting cast photos | Matched by filename in `src/data/cast.ts`. |
| `media-src/backdrops/` | Optional moody backdrop photos | Used behind text-heavy sections. |
| `media-src/confession/` | `confession.mp4`, optional `poster.jpg`, `captions.vtt` | Final video played with sound after music fades. |
| `media-src/audio/` | `.mp3` or `.aac` music tracks | Referenced in `src/data/music.ts`. |
| `media-src/moons/` | `her.png` (2005-12-06), `his.png` (2004-04-09) | Processed into `public/images/moons/` via `prepare-moons.mjs`. |

Every folder supports an optional `captions.json`:

```json
{
  "01.jpg": {
    "caption": "Your laugh before the rain started.",
    "date": "October 2024",
    "focus": { "x": 0.5, "y": 0.35 },
    "grade": "warm"
  }
}
```

`grade` can be `"warm"` (default 35mm golden hour), `"cool"`, `"bw"`, or `"none"`.

---

## Export Targets & Copy-Paste Commands

### Photos
- Export as **JPG** (not HEIC/HEIF — the pipeline prints a clear warning if it sees `.heic`).
- `prepare-media.mjs` bakes the golden-hour grade, exports `2000px` and `1200px` WebP files, and generates blur placeholders.

### Fit-Check Clips & Scene Videos (Horizontal 16:9, No Audio)
Max 720p, H.264 MP4, CRF 26, `+faststart`, under ~2 MB each. Convert iPhone `.mov` (HEVC) files so Android browsers play them reliably:

```bash
ffmpeg -i input.mov -an -c:v libx264 -crf 26 -preset slow -vf "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease" -movflags +faststart output.mp4
```

### Music Tracks
MP3 or AAC at ~128 kbps, trimmed to 3–4 MB max:

```bash
ffmpeg -i song.wav -c:a libmp3lame -b:a 128k track-01.mp3
```

### Confession Video (With Sound)
H.264 MP4 + AAC 128k, max 1080p, CRF 23, `+faststart`, aim under ~40 MB:

```bash
ffmpeg -i confession.mov -c:v libx264 -crf 23 -preset medium -vf "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease" -c:a aac -b:a 128k -movflags +faststart media-src/confession/confession.mp4
```

---

## Deploy & Real-Device Testing

### Local Phone Testing (HTTPS required for Camera / Hand Tracking)
```bash
npm run dev:lan
```
Open `https://<your-computer-lan-ip>:3000` on your iPhone/Android (accept the self-signed dev certificate once).

### Production Deploy (Free HTTPS)
- **Vercel / Netlify / Cloudflare Pages**: Connect repo, build command `npm run build`, output directory `dist`. Static sites support byte-range requests for the confession video automatically.
