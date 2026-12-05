import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const MEDIA_SRC = path.resolve('media-src');
const MEDIA_OUT = path.resolve('public/media');
const STARTER_SRC = path.resolve('src/assets/images');
const MANIFEST_OUT = path.resolve('src/data/media.generated.json');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);
const AUDIO_EXTS = new Set(['.mp3', '.aac', '.m4a', '.wav', '.ogg']);
const HEIC_EXTS = new Set(['.heic', '.heif']);

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function hasFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const FFMPEG_OK = hasFfmpeg();

function ensureDirs() {
  const dirs = [
    'media-src/scenes/01-how-it-began',
    'media-src/scenes/02-first-impressions',
    'media-src/scenes/03-laughed-until-we-cried',
    'media-src/scenes/04-the-little-things',
    'media-src/scenes/05-our-place',
    'media-src/scenes/07-golden-hour',
    'media-src/scenes/08-in-every-light',
    'media-src/scenes/09-still-falling',
    'media-src/fitchecks',
    'media-src/reel',
    'media-src/cast',
    'media-src/backdrops',
    'media-src/confession',
    'media-src/audio',
    'media-src/moons',
  ];
  for (const d of dirs) {
    fs.mkdirSync(path.resolve(d), { recursive: true });
  }
  fs.mkdirSync(MEDIA_OUT, { recursive: true });
}

function readCaptions(dirPath) {
  const capPath = path.join(dirPath, 'captions.json');
  if (!fs.existsSync(capPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(capPath, 'utf8'));
  } catch (err) {
    console.warn(`[prepare-media] Invalid captions.json in ${dirPath}:`, err.message);
    return {};
  }
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Process an image with sharp: bake subtle 35mm golden-hour grade, resize to 2000px & 1200px WebP,
 * generate a tiny 24px blur data URL and extract dominant color.
 */
const FORCE_REBUILD = process.argv.includes('--force');

async function processImage(srcFile, outDir, baseName, grade = 'warm') {
  fs.mkdirSync(outDir, { recursive: true });

  const largeFile = `${baseName}.webp`;
  const smallFile = `${baseName}-1200.webp`;
  const largePath = path.join(outDir, largeFile);
  const smallPath = path.join(outDir, smallFile);

  if (
    !FORCE_REBUILD &&
    fs.existsSync(largePath) &&
    fs.existsSync(smallPath) &&
    fs.statSync(srcFile).mtimeMs <= fs.statSync(largePath).mtimeMs
  ) {
    const existing = sharp(largePath);
    const meta = await existing.metadata();
    const blurBuf = await existing.clone().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
    const stats = await existing.clone().stats();
    const color = rgbToHex(stats.channels[0].mean, stats.channels[1].mean, stats.channels[2].mean);
    return {
      w: meta.width || 1600,
      h: meta.height || 900,
      largeFile,
      smallFile,
      blur: `data:image/webp;base64,${blurBuf.toString('base64')}`,
      color,
    };
  }

  let pipeline = sharp(srcFile).rotate();
  const meta = await pipeline.metadata();
  const origW = meta.width || 1600;
  const origH = meta.height || 900;

  if (grade === 'bw') {
    pipeline = pipeline.grayscale().linear(1.06, -4);
  } else if (grade === 'cool') {
    pipeline = pipeline.modulate({ saturation: 0.92 }).tint({ r: 224, g: 238, b: 245 });
  } else if (grade !== 'none') {
    // Baked 35mm golden-hour warmth: gentle contrast & warm amber midtones
    pipeline = pipeline
      .modulate({ saturation: 1.06, brightness: 1.01 })
      .recomb([
        [1.04, 0.01, 0.0],
        [0.0, 1.01, 0.0],
        [0.0, 0.0, 0.93],
      ]);
  }

  const largeW = Math.min(2000, origW);
  const smallW = Math.min(1200, origW);

  const largeOut = await pipeline
    .clone()
    .resize({ width: largeW, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(largePath);

  await pipeline
    .clone()
    .resize({ width: smallW, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(smallPath);

  const blurBuf = await pipeline
    .clone()
    .resize({ width: 24 })
    .webp({ quality: 40 })
    .toBuffer();

  const stats = await pipeline.clone().stats();
  const color = rgbToHex(
    stats.channels[0].mean,
    stats.channels[1].mean,
    stats.channels[2].mean
  );

  return {
    w: largeOut.width || origW,
    h: largeOut.height || origH,
    largeFile,
    smallFile,
    blur: `data:image/webp;base64,${blurBuf.toString('base64')}`,
    color,
  };
}

function processVideo(srcFile, outDir, baseName, isConfession = false) {
  fs.mkdirSync(outDir, { recursive: true });
  const outMp4 = path.join(outDir, `${baseName}.mp4`);
  const posterJpg = path.join(outDir, `${baseName}-poster.jpg`);

  if (
    !FORCE_REBUILD &&
    fs.existsSync(outMp4) &&
    fs.existsSync(posterJpg) &&
    fs.statSync(srcFile).mtimeMs <= fs.statSync(outMp4).mtimeMs
  ) {
    return { mp4: `${baseName}.mp4`, poster: `${baseName}-poster.jpg` };
  }

  if (FFMPEG_OK) {
    try {
      const args = isConfession
        ? [
            '-y', '-i', srcFile,
            '-c:v', 'libx264', '-crf', '23', '-preset', 'fast',
            '-vf', "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
            '-c:a', 'aac', '-b:a', '128k',
            '-movflags', '+faststart',
            outMp4,
          ]
        : [
            '-y', '-i', srcFile,
            '-an',
            '-c:v', 'libx264', '-crf', '24', '-preset', 'fast', '-pix_fmt', 'yuv420p',
            '-vf', "scale='if(gte(iw,ih),min(1280,iw),min(720,iw))':'if(gte(iw,ih),min(720,ih),min(1280,ih))':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
            '-movflags', '+faststart',
            outMp4,
          ];
      execFileSync('ffmpeg', args, { stdio: 'ignore' });
      execFileSync('ffmpeg', ['-y', '-i', outMp4, '-ss', '00:00:00.2', '-vframes', '1', posterJpg], { stdio: 'ignore' });
      return { mp4: `${baseName}.mp4`, poster: fs.existsSync(posterJpg) ? `${baseName}-poster.jpg` : null };
    } catch (err) {
      console.warn(`[prepare-media] ffmpeg failed on ${srcFile}, falling back to copy:`, err.message);
    }
  } else {
    console.warn(`[prepare-media] ffmpeg not found; copying ${path.basename(srcFile)} without transcoding.`);
  }

  fs.copyFileSync(srcFile, outMp4);
  return { mp4: `${baseName}.mp4`, poster: null };
}

/**
 * Build starter horizontal 16:9 fit-check clips and starter stills when user media-src folders are empty
 * so the film plays out of the box with zero missing media.
 */
async function buildStarterAssets() {
  const starterImagesDir = path.join(MEDIA_OUT, 'starter');
  const starterClipsDir = path.join(MEDIA_OUT, 'starter-clips');
  fs.mkdirSync(starterImagesDir, { recursive: true });
  fs.mkdirSync(starterClipsDir, { recursive: true });

  const starterManifest = { images: [], clips: [] };
  if (!fs.existsSync(STARTER_SRC)) return starterManifest;

  const files = fs
    .readdirSync(STARTER_SRC)
    .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
    .sort(collator.compare);

  for (const file of files) {
    const base = path.parse(file).name;
    const srcPath = path.join(STARTER_SRC, file);
    const info = await processImage(srcPath, starterImagesDir, base, 'warm');
    starterManifest.images.push({
      file,
      type: 'image',
      src: `/media/starter/${info.largeFile}`,
      srcSmall: `/media/starter/${info.smallFile}`,
      w: info.w,
      h: info.h,
      blur: info.blur,
      color: info.color,
    });
  }

  // Generate 4 lightweight horizontal 16:9 MP4 motion clips from the landscape starter stills
  const landscapeStills = starterManifest.images.filter((img) => img.w > img.h).slice(0, 4);
  if (FFMPEG_OK) {
    for (let i = 0; i < landscapeStills.length; i++) {
      const still = landscapeStills[i];
      const srcImg = path.join(STARTER_SRC, still.file);
      const clipName = `look-0${i + 1}`;
      const outMp4 = path.join(starterClipsDir, `${clipName}.mp4`);
      const outPoster = path.join(starterImagesDir, `${path.parse(still.file).name}-1200.webp`);
      if (!fs.existsSync(outMp4)) {
        try {
          execFileSync(
            'ffmpeg',
            [
              '-y', '-loop', '1', '-i', srcImg,
              '-t', '3.2',
              '-vf', "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,zoompan=z='min(zoom+0.0012,1.08)':d=80:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=960x540",
              '-r', '24', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart',
              outMp4,
            ],
            { stdio: 'ignore' }
          );
        } catch (err) {
          console.warn('[prepare-media] Could not synthesize starter clip:', err.message);
        }
      }
      if (fs.existsSync(outMp4)) {
        starterManifest.clips.push({
          file: `${clipName}.mp4`,
          type: 'video',
          src: `/media/starter-clips/${clipName}.mp4`,
          srcSmall: `/media/starter-clips/${clipName}.mp4`,
          w: 960,
          h: 540,
          blur: still.blur,
          color: still.color,
          poster: fs.existsSync(outPoster) ? still.srcSmall : still.src,
        });
      }
    }
  }

  return starterManifest;
}

async function scanFolder(relFolder, isConfession = false) {
  const dirPath = path.join(MEDIA_SRC, relFolder);
  if (!fs.existsSync(dirPath)) return [];

  const captions = readCaptions(dirPath);
  const files = fs.readdirSync(dirPath).sort(collator.compare);
  const outDir = path.join(MEDIA_OUT, relFolder);
  const items = [];

  for (const file of files) {
    if (file === 'captions.json' || file.startsWith('.')) continue;
    const full = path.join(dirPath, file);
    if (fs.statSync(full).isDirectory()) continue;

    const ext = path.extname(file).toLowerCase();
    const base = path.parse(file).name;
    const meta = captions[file] || {};

    if (HEIC_EXTS.has(ext)) {
      console.error(
        `[prepare-media] ERROR: "${relFolder}/${file}" is HEIC/HEIF. sharp prebuilt binaries cannot decode HEIC. Please export as JPG.`
      );
      continue;
    }

    if (IMAGE_EXTS.has(ext)) {
      const info = await processImage(full, outDir, base, meta.grade || 'warm');
      items.push({
        file,
        type: 'image',
        src: `/media/${relFolder}/${info.largeFile}`,
        srcSmall: `/media/${relFolder}/${info.smallFile}`,
        w: info.w,
        h: info.h,
        blur: info.blur,
        color: info.color,
        ...(meta.caption ? { caption: meta.caption } : {}),
        ...(meta.date ? { date: meta.date } : {}),
        ...(meta.focus ? { focus: meta.focus } : {}),
        ...(meta.grade ? { grade: meta.grade } : {}),
      });
    } else if (VIDEO_EXTS.has(ext)) {
      const vid = processVideo(full, outDir, base, isConfession);
      let posterUrl;
      let blur = '';
      let color = '#12100e';
      let w = 1280;
      let h = 720;
      if (vid.poster) {
        const posterPath = path.join(outDir, vid.poster);
        const pInfo = await processImage(posterPath, outDir, `${base}-poster`, meta.grade || 'warm');
        posterUrl = `/media/${relFolder}/${pInfo.smallFile}`;
        blur = pInfo.blur;
        color = pInfo.color;
        w = pInfo.w;
        h = pInfo.h;
      }
      items.push({
        file,
        type: 'video',
        src: `/media/${relFolder}/${vid.mp4}`,
        srcSmall: `/media/${relFolder}/${vid.mp4}`,
        w,
        h,
        blur,
        color,
        ...(posterUrl ? { poster: posterUrl } : {}),
        ...(meta.caption ? { caption: meta.caption } : {}),
        ...(meta.date ? { date: meta.date } : {}),
        ...(meta.focus ? { focus: meta.focus } : {}),
      });
    } else if (AUDIO_EXTS.has(ext)) {
      fs.mkdirSync(outDir, { recursive: true });
      fs.copyFileSync(full, path.join(outDir, file));
      items.push({
        file,
        type: 'audio',
        src: `/media/${relFolder}/${file}`,
        srcSmall: `/media/${relFolder}/${file}`,
        w: 0,
        h: 0,
        blur: '',
        color: '#08090d',
      });
    } else if (ext === '.vtt') {
      fs.mkdirSync(outDir, { recursive: true });
      fs.copyFileSync(full, path.join(outDir, file));
    }
  }

  return items;
}

async function main() {
  ensureDirs();
  const starter = await buildStarterAssets();

  const scenesDir = path.join(MEDIA_SRC, 'scenes');
  const sceneFolders = fs.existsSync(scenesDir)
    ? fs
        .readdirSync(scenesDir)
        .filter((f) => fs.statSync(path.join(scenesDir, f)).isDirectory())
        .sort(collator.compare)
    : [];

  const scenes = {};
  for (const folder of sceneFolders) {
    scenes[folder] = await scanFolder(`scenes/${folder}`);
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    scenes,
    fitchecks: await scanFolder('fitchecks'),
    reel: await scanFolder('reel'),
    cast: await scanFolder('cast'),
    backdrops: await scanFolder('backdrops'),
    confession: await scanFolder('confession', true),
    audio: await scanFolder('audio'),
    starter,
  };

  fs.mkdirSync(path.dirname(MANIFEST_OUT), { recursive: true });
  fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`[prepare-media] Wrote ${path.relative(process.cwd(), MANIFEST_OUT)}`);
}

main().catch((err) => {
  console.error('[prepare-media] Failed:', err);
  process.exit(1);
});
