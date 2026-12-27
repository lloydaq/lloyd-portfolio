// Prepares the home page's pictures (owner's choice, 2026-12-27) as AVIF and WebP in public/figures.
// The two on flat red are cut out, so that they stand on the page's own red and can move apart from
// it; the dragon and the
// crack are lifted off their paper for the same reason, and the rest are only cropped and resized. The originals stay out of the repository.
//   node scripts/make-figures.mjs path/to/folder   (samurai, robot, hood, dusk, dragon, crack and fire .jpg)
//   node scripts/make-figures.mjs path/to/folder dragon   (only that one)
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const folder = process.argv[2];
if (!folder) throw new Error('Give the folder that holds the originals');
await mkdir('public/figures', { recursive: true });

const only = process.argv[3];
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

/**
 * Takes the paper away from under a painting: how far a pixel is from the paper is how much paint
 * lies on it, and the paper's share is taken out of its colour. `inside` keeps what is drawn in the
 * paper's own colour.
 */
async function lift(name, paper, from, to, inside = () => false) {
  const { data, info } = await sharp(join(folder, `${name}.jpg`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const c = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    const a = inside(i, w, h) ? 1 : smooth(from, to, Math.hypot(...c.map((v, k) => v - paper[k])));
    for (let k = 0; k < 3; k++) out[i * 4 + k] = a ? Math.min(255, Math.max(0, Math.round((c[k] - (1 - a) * paper[k]) / a))) : 0;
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

const make = {
  // Black ink on red: at the edge what is left once the red is gone is black. The eyes are holes: the
  // page shows its own through them, a little larger here than the shapes that frame them there.
  samurai: async () => {
    const figure = await cutOut(
      'samurai',
      (r, g) => (g > 90 ? 0 : Math.min(1, r / 195)),
      (r, g, b, share) => (share > 0 ? [0, 0, 0] : [r, g, b]),
    );
    const eyes = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="2400" viewBox="0 0 10000 10000"><g transform="translate(4100 2400)" stroke="#000" stroke-width="16">${EYES.map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;
    const holed = await figure.composite([{ input: Buffer.from(eyes), blend: 'dest-out' }]).png().toBuffer();
    await write(sharp(holed), 'samurai', [1440, 2000], 50);
  },
  // Black and white on red: green and blue hold the drawing, untouched by the red.
  robot: async () => {
    const figure = await cutOut(
      'robot',
      (r, g, b) => Math.min(1, Math.max(0, r - Math.max(g, b)) / 250),
      (r, g, b, share) => (share > 0 ? Array(3).fill(Math.min(255, Math.round(Math.max(g, b) / Math.max(0.35, 1 - share)))) : [r, g, b]),
    );
    await write(figure, 'robot', [640, 960, 1440], 50);
  },
  // Without the strip of the next page along the right of the photograph.
  hood: () => write(sharp(join(folder, 'hood.jpg')).extract({ left: 0, top: 200, width: 1050, height: 1500 }), 'hood', [640, 1050], 50),
  dusk: () => write(sharp(join(folder, 'dusk.jpg')), 'dusk', [480, 736], 55),
  dragon: async () => write(sharp(await (await lift('dragon', [231, 220, 191], 40, 92)).extract({ left: 340, top: 290, width: 620, height: 1870 }).png().toBuffer()), 'dragon', [420, 620], 55),
  crack: async () => write(await lift('crack', [243, 239, 231], 22, 100, await body('crack')), 'crack', [640, 1200], 50),
  // The painter's name stays on it.
  fire: () => write(sharp(join(folder, 'fire.jpg')), 'fire', [1200], 60),
};

/** The right eye's and the left eye's outlines, as src/pages/Home.tsx draws them. */
const EYES = [
  'M33 80C45 64 55 60 69 62C85 72 105 84 135 90C200 94 240 102 279 110C330 130 370 155 412 173C385 192 330 206 279 206C220 200 160 186 121 167C85 148 60 118 33 80Z',
  'M685 190C700 150 716 141 748 135C800 128 850 112 902 90C950 70 985 50 1030 43C1065 41 1095 34 1119 29C1095 52 1070 72 1025 108C990 135 950 157 902 173C850 190 770 200 710 184Z',
];

/** What the lower half's outline encloses: metal as pale as the paper is still metal. */
async function body(name) {
  const { data, info } = await sharp(join(folder, `${name}.jpg`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const out = new Uint8Array(w * h);
  const queue = [];
  const reach = (i) => {
    if (!out[i] && Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) > 205) out[i] = 1, queue.push(i);
  };
  for (let x = 0; x < w; x++) reach(Math.round(h * 0.5) * w + x);
  while (queue.length) {
    const i = queue.pop();
    if (i % w) reach(i - 1);
    if (i % w < w - 1) reach(i + 1);
    if (i >= w) reach(i - w);
    if (i < w * (h - 1)) reach(i + w);
  }
  return (i) => i > w * h * 0.5 && !out[i] && !out[i - 1] && !out[i + 1] && !out[i - w] && !out[i + w];
}

for (const [name, run] of Object.entries(make)) if (!only || only === name) await run();
