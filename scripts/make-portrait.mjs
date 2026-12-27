// Writes the hero's portrait as AVIF and WebP in public/portrait, no wider than the photo itself.
// The original stays out of the repository, and its metadata out of the copies.
//   node scripts/make-portrait.mjs path/to/photo.png
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) throw new Error('Give the path of the photo');
const { width } = await sharp(source).metadata();
await mkdir('public/portrait', { recursive: true });
// The same widths are in src/content/site.ts and in the preload in index.html.
for (const w of [480, 720, 960, 1122]) {
  if (w > width) throw new Error(`The photo is ${width}px wide: a ${w}px copy would be upscaled`);
  const image = sharp(source).removeAlpha().resize({ width: w });
  const avif = await image.clone().avif({ quality: 62, effort: 7, chromaSubsampling: '4:4:4' }).toFile(`public/portrait/lloyd-${w}.avif`);
  const webp = await image.clone().webp({ quality: 84, effort: 6 }).toFile(`public/portrait/lloyd-${w}.webp`);
  console.log(`${w}px: avif ${(avif.size / 1024).toFixed(1)} KB, webp ${(webp.size / 1024).toFixed(1)} KB`);
}
