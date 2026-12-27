// Prepares the home page's four figures (owner's choice, 2026-12-27) as AVIF and WebP in public/figures.
// The two on flat red are cut out, so that they stand on the page's own red and can move apart from
// it; the two photographs are only cropped and resized. The originals stay out of the repository.
//   node scripts/make-figures.mjs path/to/folder   (samurai, robot, hood and dusk .jpg)
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const folder = process.argv[2];
if (!folder) throw new Error('Give the folder that holds samurai.jpg, robot.jpg, hood.jpg and dusk.jpg');
await mkdir('public/figures', { recursive: true });

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Takes the flat red away from around a figure drawn in ink. `red` says how much of a pixel is
 * background, 0 to 1. Only red that reaches the border goes: red inside the outline is drawing.
 * Worked at twice the size, so that the edge stays an edge on a dense screen.
 */
async function cutOut(name, red, paint) {
  const { data, info } = await sharp(join(folder, `${name}.jpg`)).removeAlpha().resize({ width: 2400, kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const share = new Float32Array(w * h);
  for (let i = 0; i < share.length; i++) share[i] = red(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
  const outside = new Uint8Array(w * h);
  const queue = [];
  const reach = (i) => {
    if (!outside[i] && share[i] > 0.5) {
      outside[i] = 1;
      queue.push(i);
    }
  };
  for (let x = 0; x < w; x++) reach(x), reach((h - 1) * w + x);
  for (let y = 0; y < h; y++) reach(y * w), reach(y * w + w - 1);
  while (queue.length) {
    const i = queue.pop();
    const x = i % w;
    if (x) reach(i - 1);
    if (x < w - 1) reach(i + 1);
    if (i >= w) reach(i - w);
    if (i < w * (h - 1)) reach(i + w);
  }
  // The edge itself is part ink, part red: within a few pixels of the outside, the ink's share is its alpha.
  const near = new Uint8Array(w * h);
  const R = 4;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (outside[y * w + x])
        for (let dy = -R; dy <= R; dy += 2)
          for (let dx = -R; dx <= R; dx += 2) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < w && ny < h) near[ny * w + nx] = 1;
          }
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < share.length; i++) {
    const a = near[i] ? 1 - smooth(0.25, 0.8, share[i]) : 1;
    const c = paint(data[i * 3], data[i * 3 + 1], data[i * 3 + 2], near[i] ? share[i] : 0);
    out[i * 4] = c[0];
    out[i * 4 + 1] = c[1];
    out[i * 4 + 2] = c[2];
    out[i * 4 + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
}

async function write(image, name, widths, quality) {
  const png = await image.png().toBuffer();
  for (const width of widths) {
    const copy = sharp(png).resize({ width });
    const avif = await copy.clone().avif({ quality, effort: 7 }).toFile(`public/figures/${name}-${width}.avif`);
    const webp = await copy.clone().webp({ quality: quality + 20, effort: 6 }).toFile(`public/figures/${name}-${width}.webp`);
    console.log(`${name} ${width}x${avif.height}: avif ${(avif.size / 1024).toFixed(1)} KB, webp ${(webp.size / 1024).toFixed(1)} KB`);
  }
}

// Black ink on red: at the edge what is left once the red is gone is black.
const samurai = await cutOut(
  'samurai',
  (r, g) => (g > 90 ? 0 : Math.min(1, r / 195)),
  (r, g, b, share) => (share > 0 ? [0, 0, 0] : [r, g, b]),
);
await write(samurai, 'samurai', [1440, 2000], 50);

// Black and white on red: green and blue hold the drawing, untouched by the red.
const robot = await cutOut(
  'robot',
  (r, g, b) => Math.min(1, Math.max(0, r - Math.max(g, b)) / 250),
  (r, g, b, share) => (share > 0 ? Array(3).fill(Math.min(255, Math.round(Math.max(g, b) / Math.max(0.35, 1 - share)))) : [r, g, b]),
);
await write(robot, 'robot', [640, 960, 1440], 50);

// Without the strip of the next page along the right of the photograph.
await write(sharp(join(folder, 'hood.jpg')).extract({ left: 0, top: 200, width: 1050, height: 1500 }), 'hood', [640, 1050], 50);
await write(sharp(join(folder, 'dusk.jpg')), 'dusk', [480, 736], 55);
