import { batch, cut, disc, furrow, mix, noise2, random, smooth, TAU } from './cuts';
import type { Make } from './types';

/**
 * TND: a fingerprint. Strokes that have found an anchor lock into its ridges; the rest stay
 * visibly adrift around it. A metaphor for claims and evidence, not a chart of either.
 */
export const make: Make = ({ w, h, seed, tones, density }) => {
  const rand = random(seed);
  const warp = noise2(seed + 1);
  const wander = noise2(seed + 2);
  const unit = Math.min(w, h);
  const wide = w / h;
  // The print leans, and on a wide plate it runs off the foot of the sheet.
  const core = { x: w * (wide > 1.15 ? 0.36 : 0.5), y: h * (wide > 1.15 ? 0.47 : 0.45), r: unit * (wide > 1.15 ? 0.62 : 0.52), tilt: 0.3 };
  const pitch = Math.max(8.5, unit * 0.0335);
  const rings = Math.floor(core.r / pitch);
  const ct = Math.cos(core.tilt), st = Math.sin(core.tilt);

  /** A ridge at an angle: loops at the core, taller than wide, opening out towards the foot. */
  const place = (n: number, a: number): readonly [number, number] => {
    const c = Math.cos(a), s = Math.sin(a);
    const rim = n / rings;
    const wob = warp(c * 0.9 + 4, s * 0.9 + n * 0.07) * mix(0.1, 0.2, rim);
    const r = n * pitch * (1 + wob);
    const x = c * r * mix(0.8, 0.86, rim);
    const y = s * r * (s > 0 ? mix(1.3, 1.42, rim) : mix(1.12, 1.02, rim));
    return [core.x + x * ct - y * st, core.y + x * st + y * ct];
  };

  interface Ridge { n: number; from: number; span: number; wide: number; steps: number; sx: number; sy: number; late: number }
  const ridges: Ridge[] = [];
  for (let n = 1; n <= rings; n++) {
    const rim = n / rings;
    let a = rand() * TAU;
    const end = a + TAU;
    while (a < end - 0.02) {
      const r = n * pitch;
      // Long at the heart of the print, broken towards its rim.
      const long = unit * mix(0.5, 0.13, rim) * (0.5 + rand());
      const span = Math.min(long / r, end - a, 2.6);
      if (rand() > smooth(0.7, 1.12, rim))
        ridges.push({
          n, from: a, span, wide: pitch * mix(0.66, 0.5, rand() * rim), steps: Math.max(4, Math.ceil((span * r) / (unit * 0.035))),
          sx: (rand() - 0.5) * unit * 0.3, sy: (rand() - 0.5) * unit * 0.3, late: rand(),
        });
      a += span + (pitch * mix(0.42, 1.1, rand() * rim)) / r;
    }
  }

  /** How far out a point is: 1 on the rim of the print. */
  const depth = (x: number, y: number) => {
    const dx = x - core.x, dy = y - core.y;
    const u = dx * ct + dy * st, v = -dx * st + dy * ct;
    return Math.hypot(u / 0.86, v / (v > 0 ? 1.42 : 1.02)) / core.r;
  };
  const adrift = Array.from({ length: Math.round(((w * h) / (unit * unit)) * 230 * density) }, () => ({
    x: rand() * w, y: rand() * h, a: rand() * TAU, len: unit * (0.035 + rand() ** 2 * 0.06), wide: pitch * (0.24 + rand() * 0.3), hue: rand() < 0.24,
  })).filter((s) => depth(s.x, s.y) > 1.04);

  return {
    still: 9,
    draw(pen, t, p) {
      for (const hue of [false, true]) {
        const ink = batch(pen, hue ? tones.b : tones.a);
        for (const s of adrift) {
          if (s.hue !== hue) continue;
          const a = s.a + wander(s.x * 0.01, t * 0.06 + s.y * 0.01) * 2.4;
          const go = unit * 0.05;
          cut(pen, s.x + wander(t * 0.05, s.x) * go, s.y + wander(s.y, t * 0.05) * go, Math.cos(a), Math.sin(a), s.len, s.wide);
          ink.next();
        }
        ink.done();
      }

      const ink = batch(pen, tones.block);
      for (const s of ridges) {
        const rim = s.n / rings;
        // A slow breath runs outwards from the core: ridges slip a little, then find their place.
        const wave = Math.sin(t * 0.3 - rim * 4) * 0.5 + 0.5;
        let slip = smooth(0.86, 1, wave) * s.late * 0.16 * smooth(0.25, 0.7, rim);
        if (p.on > 0.01) {
          const [mx, my] = place(s.n, s.from + s.span / 2);
          slip = Math.max(slip, p.on * 0.3 * s.late * Math.exp(-((mx - p.x) ** 2 + (my - p.y) ** 2) / (unit * unit * 0.016)));
        }
        const turn = s.from + t * 0.006 * (s.n % 2 ? 1 : -1);
        furrow(
          pen,
          (u) => {
            const [x, y] = place(s.n, turn + s.span * u);
            return [x + s.sx * slip, y + s.sy * slip];
          },
          s.wide,
          s.steps,
        );
        ink.next();
      }
      ink.done();

      // The anchor.
      pen.fillStyle = tones.b;
      pen.beginPath();
      disc(pen, core.x, core.y, pitch * 0.56);
      pen.fill();
    },
  };
};
