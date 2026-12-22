// Records each artwork's still frame as an SVG in public/art, from the same code that draws it
// live. The posters carry no colours of their own: they read the page's (styles/art.css).
//   npm run art:posters        (CHROMIUM_PATH to use a Chromium other than Playwright's own)
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const OUT = new URL('../public/art/', import.meta.url);
const jobs = [
  ...['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii', 'inkshift'].map((id) => ({ id, file: id, w: 1200, h: 900 })),
  // The cover's strokes part around the words, so it is recorded from the page itself.
  { id: 'cover', file: 'cover', view: { width: 1440, height: 900 }, density: 0.6 },
  { id: 'cover', file: 'cover-phone', view: { width: 390, height: 844 }, density: 0.55 },
];

await mkdir(OUT, { recursive: true });
const vite = await createServer({ server: { port: 4175, strictPort: true }, logLevel: 'error' });
await vite.listen();
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  for (const job of jobs) {
    const page = await browser.newPage({ viewport: job.view ?? { width: 1440, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
    await page.goto('http://localhost:4175/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const svg = await page.evaluate(record, job);
    await writeFile(new URL(`${job.file}.svg`, OUT), svg);
    console.log(`${job.file}.svg ${(svg.length / 1024).toFixed(0)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
  await vite.close();
}

/** Runs in the page: draws one piece on a pen that writes SVG. */
async function record({ id, w, h, density = 1 }) {
  const { SEEDS } = await import('/src/art/engine.ts');
  const { make, prepare } = await import(`/src/art/${id}.ts`);
  const names = { ground: 'var(--art-ground)', line: 'var(--art-line)', a: 'var(--art-a)', b: 'var(--art-b)' };
  // A cover's extra colours are the projects' own, one custom property each.
  const tones = { ...names, extra: [1, 2, 3, 4, 5, 6].map((n) => `var(--art-extra-${n})`) };
  const surface = document.querySelector('.cover');
  if (prepare) [w, h] = [surface.clientWidth, surface.clientHeight];
  let stage = { w, h, seed: SEEDS[id], tones, density };
  if (prepare) stage = prepare(stage, surface, false);

  const r = (n) => +n.toFixed(id === 'cover' ? 0 : 1);
  const out = [];
  const depth = [];
  let d = '', clips = 0, dash = '';
  let open = 0;
  const pen = {
    strokeStyle: '', fillStyle: '', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1,
    beginPath() { d = ''; },
    moveTo(x, y) { d += `M${r(x)} ${r(y)}`; },
    lineTo(x, y) { d += `L${r(x)} ${r(y)}`; },
    quadraticCurveTo(a, b, x, y) { d += id === 'cover' ? `L${r(x)} ${r(y)}` : `Q${r(a)} ${r(b)} ${r(x)} ${r(y)}`; },
    rect(x, y, rw, rh) { d += `M${r(x)} ${r(y)}h${r(rw)}v${r(rh)}h${r(-rw)}z`; },
    arc(x, y, rad, from, to) {
      const full = Math.abs(to - from) >= Math.PI * 2 - 1e-6;
      const at = (t) => `${r(x + Math.cos(t) * rad)} ${r(y + Math.sin(t) * rad)}`;
      const lead = d === '' || full ? 'M' : 'L';
      if (full) d += `${lead}${at(0)}a${r(rad)} ${r(rad)} 0 1 1 ${r(-2 * rad)} 0a${r(rad)} ${r(rad)} 0 1 1 ${r(2 * rad)} 0`;
      else d += `${lead}${at(from)}A${r(rad)} ${r(rad)} 0 ${Math.abs(to - from) > Math.PI ? 1 : 0} ${to > from ? 1 : 0} ${at(to)}`;
    },
    closePath() { d += 'z'; },
    setLineDash(list) { dash = list.length ? ` stroke-dasharray="${list.map(r).join(' ')}"` : ''; },
    save() { depth.push([open, dash, pen.strokeStyle, pen.fillStyle, pen.lineWidth, pen.lineCap, pen.lineJoin, pen.globalAlpha]); },
    restore() {
      const [was, ...rest] = depth.pop();
      while (open > was) { out.push('</g>'); open--; }
      [dash, pen.strokeStyle, pen.fillStyle, pen.lineWidth, pen.lineCap, pen.lineJoin, pen.globalAlpha] = rest;
    },
    clip() {
      clips++;
      out.push(`<clipPath id="c${clips}"><path d="${d}"/></clipPath><g clip-path="url(#c${clips})">`);
      open++;
    },
    alpha: () => (pen.globalAlpha < 1 ? ` opacity="${+pen.globalAlpha.toFixed(2)}"` : ''),
    stroke() {
      if (!d) return;
      out.push(`<path d="${d}" fill="none" style="stroke:${pen.strokeStyle}" stroke-width="${+pen.lineWidth.toFixed(2)}" stroke-linecap="${pen.lineCap}" stroke-linejoin="${pen.lineJoin}"${dash}${pen.alpha()}/>`);
    },
    fill() {
      if (d) out.push(`<path d="${d}" style="fill:${pen.fillStyle}"${pen.alpha()}/>`);
    },
  };
  const piece = make(stage);
  piece.draw(pen, piece.still, { x: 0, y: 0, on: 0 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><g id="art">${out.join('')}</g></svg>\n`;
}
