// Records each artwork's still frame as an SVG in public/art, from the same code that draws it
// live. The posters carry no colours of their own: they read the page's (styles/art.css).
//   npm run art:posters        (CHROMIUM_PATH to use a Chromium other than Playwright's own)
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const OUT = new URL('../public/art/', import.meta.url);
const jobs = [
  ...['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii', 'inkshift'].map((id) => ({ id, file: id, w: 1200, h: 900, density: id === 'inkshift' ? 0.6 : 1 })),
  // And wide, for a study's cover: a piece composes itself for the room it is given.
  ...['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii'].map((id) => ({ id, file: `${id}-wide`, w: 1500, h: 420 })),
  // The cover's cuts follow the letters of the name, so it is recorded from the page itself:
  // once for wide screens (wider than most, so there is field to spare) and once for tall ones.
  { id: 'cover', file: 'cover', view: { width: 1680, height: 900 }, density: 0.55 },
  { id: 'cover', file: 'cover-phone', view: { width: 390, height: 844 }, density: 0.7 },
];

await mkdir(OUT, { recursive: true });
const vite = await createServer({ server: { port: 4175, strictPort: true }, logLevel: 'error' });
await vite.listen();
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  const next = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const page = await browser.newPage({ viewport: job.view ?? { width: 1440, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
      await page.goto('http://localhost:4175/', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const svg = await page.evaluate(record, job);
      await writeFile(new URL(`${job.file}.svg`, OUT), svg);
      console.log(`${job.file}.svg ${(svg.length / 1024).toFixed(0)} KB`);
      await page.close();
    }
  };
  await Promise.all([next(), next(), next()]);
} finally {
  await browser.close();
  await vite.close();
}

/** Runs in the page: draws one piece on a pen that writes SVG. */
async function record({ id, w, h, density = 1 }) {
  const { SEEDS } = await import('/src/art/engine.ts');
  const { make, prepare } = await import(`/src/art/${id}.ts`);
  const tones = {
    ground: 'var(--art-ground)', block: 'var(--art-block)', a: 'var(--art-a)', b: 'var(--art-b)',
    // The cover's extra inks are the projects' own, one custom property each.
    extra: [1, 2, 3, 4, 5, 6].map((n) => `var(--art-extra-${n})`),
  };
  const surface = document.querySelector('.cover');
  if (prepare) [w, h] = [surface.clientWidth, surface.clientHeight];
  let stage = { w, h, seed: SEEDS[id], tones, density };
  // The cover is written in 2000ths of the name's measure, from the name's own corner, so the
  // cuts stay in the letters at any size (CoverPoster in components/Artwork.tsx).
  let k = 1, ox = 0, oy = 0;
  if (prepare) {
    stage = prepare(stage, surface, false);
    const sheet = document.querySelector('.cover__sheet').getBoundingClientRect(), box = surface.getBoundingClientRect();
    [k, ox, oy] = [2000 / sheet.width, sheet.left - box.left, sheet.top - box.top];
  }

  const r = (n) => +n.toFixed(id === 'cover' ? 0 : 1);
  const out = [];
  let d = '', x0 = 0, y0 = 0;
  // Relative steps, each measured from the last rounded point, keep the files small.
  const to = (x, y) => {
    const [X, Y] = [r((x - ox) * k), r((y - oy) * k)];
    const step = `${r(X - x0)} ${r(Y - y0)}`;
    return { step, go: () => ([x0, y0] = [X, Y]) };
  };
  const pen = {
    strokeStyle: '', fillStyle: '', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
    beginPath() { d = ''; [x0, y0] = [0, 0]; },
    moveTo(x, y) { [x0, y0] = [0, 0]; const p = to(x, y); d += `M${p.step}`; p.go(); },
    lineTo(x, y) { const p = to(x, y); d += `l${p.step}`; p.go(); },
    quadraticCurveTo(a, b, x, y) { const c = to(a, b).step, p = to(x, y); d += `q${c} ${p.step}`; p.go(); },
    arc(x, y, rad, from, till) {
      const full = Math.abs(till - from) >= Math.PI * 2 - 1e-6;
      const at = (t) => [x + Math.cos(t) * rad, y + Math.sin(t) * rad];
      if (full) {
        pen.moveTo(...at(from));
        for (const t of [from + Math.PI, from + Math.PI * 2]) { const p = to(...at(t)); d += `a${r(rad)} ${r(rad)} 0 1 1 ${p.step}`; p.go(); }
      } else {
        d ? pen.lineTo(...at(from)) : pen.moveTo(...at(from));
        const p = to(...at(till));
        d += `a${r(rad)} ${r(rad)} 0 ${Math.abs(till - from) > Math.PI ? 1 : 0} ${till > from ? 1 : 0} ${p.step}`;
        p.go();
      }
    },
    closePath() { d += 'z'; },
    stroke() {
      if (d) out.push(`<path d="${d}" fill="none" style="stroke:${pen.strokeStyle}" stroke-width="${+pen.lineWidth.toFixed(2)}" stroke-linecap="${pen.lineCap}" stroke-linejoin="${pen.lineJoin}"/>`);
    },
    fill() {
      if (d) out.push(`<path d="${d.replace(/ -/g, '-')}" style="fill:${pen.fillStyle}"/>`);
    },
  };
  const piece = make(stage);
  piece.draw(pen, piece.still, { x: 0, y: 0, on: 0 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${prepare ? '2000 2000' : `${w} ${h}`}"><g id="art">${out.join('')}</g></svg>\n`;
}
