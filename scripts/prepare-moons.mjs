import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC_DIR = path.resolve('media-src/moons');
const OUT_DIR = path.resolve('public/images/moons');
const TARGET_SIZE = 1000;
const DISC_RATIO = 0.84; // Moon disc occupies 84% of the 1000x1000 square
const THRESHOLD = 45;

/**
 * Analyze a moon photograph by its lit limb so the dark side does not skew bounding detection.
 */
async function analyzeAndNormalize(inputPath, expectedSide, outPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  let minY = height;
  let maxY = -1;
  let minX = width;
  let maxX = -1;
  let leftMass = 0;
  let rightMass = 0;
  const midX = width / 2;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      if (lum > THRESHOLD) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (x < midX) leftMass += lum;
        else rightMass += lum;
      }
    }
  }

  if (maxY < minY) {
    throw new Error(`No lit pixels detected in ${inputPath}`);
  }

  const detectedSide = rightMass >= leftMass ? 'right' : 'left';
  if (detectedSide !== expectedSide) {
    console.warn(
      `[prepare-moons] Warning: ${path.basename(inputPath)} has lit mass on "${detectedSide}", expected "${expectedSide}".`
    );
  }

  // Diameter comes from vertical lit extent (poles are reliably visible in crescents and gibbous phases).
  const diameter = maxY - minY;
  const centerY = (minY + maxY) / 2;
  const centerX =
    detectedSide === 'right'
      ? maxX - diameter / 2
      : minX + diameter / 2;

  const cropSize = Math.round(diameter / DISC_RATIO);
  const halfCrop = Math.round(cropSize / 2);

  // Extract a pure-black padded canvas so out-of-bounds crops stay #000000.
  const srcLeft = Math.round(centerX - halfCrop);
  const srcTop = Math.round(centerY - halfCrop);

  const extractLeft = Math.max(0, srcLeft);
  const extractTop = Math.max(0, srcTop);
  const extractRight = Math.min(width, srcLeft + cropSize);
  const extractBottom = Math.min(height, srcTop + cropSize);
  const extractW = Math.max(1, extractRight - extractLeft);
  const extractH = Math.max(1, extractBottom - extractTop);

  const padded = await sharp(inputPath)
    .extract({ left: extractLeft, top: extractTop, width: extractW, height: extractH })
    .extend({
      top: Math.max(0, -srcTop),
      left: Math.max(0, -srcLeft),
      bottom: Math.max(0, srcTop + cropSize - height),
      right: Math.max(0, srcLeft + cropSize - width),
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    })
    .toBuffer();

  const cropped = await sharp(padded)
    .resize(TARGET_SIZE, TARGET_SIZE, { fit: 'fill' })
    // Crush near-black background compression artifacts to pure #000 for clean lighten blending
    .linear(1.04, -3)
    .webp({ quality: 88 })
    .toBuffer();

  await sharp(cropped).toFile(outPath);
  console.log(
    `[prepare-moons] ${path.basename(inputPath)} -> ${path.relative(process.cwd(), outPath)} (side=${detectedSide}, diam=${diameter}px)`
  );
  return cropped;
}

async function createMergedMoon(herBuffer, hisBuffer, outPath) {
  // Lighten blend unites both lit sides into a complete disc; subtle gaussian feather smooths seam differences.
  const blended = await sharp(hisBuffer)
    .resize(TARGET_SIZE, TARGET_SIZE)
    .composite([{ input: await sharp(herBuffer).resize(TARGET_SIZE, TARGET_SIZE).toBuffer(), blend: 'lighten' }])
    .modulate({ brightness: 1.03, saturation: 0.92 })
    .webp({ quality: 90 })
    .toFile(outPath);

  console.log(
    `[prepare-moons] Merged full moon -> ${path.relative(process.cwd(), outPath)} (${blended.width}x${blended.height})`
  );
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const herSrc = path.join(SRC_DIR, 'her.png');
  const hisSrc = path.join(SRC_DIR, 'his.png');

  if (!fs.existsSync(herSrc) || !fs.existsSync(hisSrc)) {
    console.warn('[prepare-moons] Missing media-src/moons/her.png or his.png. Skipping moon build.');
    return;
  }

  const herBuf = await analyzeAndNormalize(herSrc, 'right', path.join(OUT_DIR, 'her.webp'));
  const hisBuf = await analyzeAndNormalize(hisSrc, 'left', path.join(OUT_DIR, 'his.webp'));
  await createMergedMoon(herBuf, hisBuf, path.join(OUT_DIR, 'full-moon.webp'));
}

main().catch((err) => {
  console.error('[prepare-moons] Failed:', err);
  process.exit(1);
});
