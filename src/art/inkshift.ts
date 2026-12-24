import { batch, cut, disc, mix, noise2, random, smooth, TAU } from './cuts';
import type { Make } from './types';

/**
 * Inkshift: one ink bleed spreads from a point and pulls back, and whatever it covers turns
 * into its own negative. That is what the library does to a page.
 */
export const make: Make = ({ w, h, seed, tones, density }) => {
  const rand = random(seed);
  const flow = noise2(seed + 1);
  const edge = noise2(seed + 2);
  const unit = Math.min(w, h);
  const from = { x: w * 0.4, y: h * 0.56 };
  const gap = Math.max(9, unit * 0.026) / Math.sqrt(density);
  const marks: { x: number; y: number; len: number; wide: number; off: number }[] = [];
  for (let y = -gap; y < h + gap; y += gap)
    for (let x = -gap; x < w + gap; x += gap)
      marks.push({ x: x + (rand() - 0.5) * gap * 1.3, y: y + (rand() - 0.5) * gap * 1.3, len: unit * (0.022 + rand() ** 1.5 * 0.05), wide: unit * (0.004 + rand() * 0.007), off: rand() });
  // Where the ink runs ahead of itself, and the drops it throws from there.
  const runs = Array.from({ length: 13 }, (_, i) => ({ a: ((i + rand() * 0.8) / 13) * TAU, wide: 0.05 + rand() ** 2 * 0.16, far: 0.06 + rand() ** 1.6 * 0.5 }));
  const drops = runs.flatMap((run) =>
    Array.from({ length: 2 }, (_, i) => ({ a: run.a + (rand() - 0.5) * 0.16, d: 1.05 + i * 0.09 + rand() * 0.1, r: unit * (0.005 + rand() ** 2 * 0.02) * (run.far > 0.2 ? 1 : 0.6) })),
  );

  return {
    still: 4.6,
    draw(pen, t, p) {
      // Out quickly, on with a slow creep, back in one breath.
      const c = (t % 15) / 15;
      const grow = smooth(0, 0.34, c) ** 0.8 * (1 + 0.16 * smooth(0.3, 0.72, c)) * (1 - smooth(0.76, 0.98, c));
      const size = unit * mix(0.02, 0.47, grow);
      /** The edge of the bleed: broad lobes, and fingers that run along the fibres. */
      const reach = (a: number) => {
        const x = Math.cos(a), y = Math.sin(a);
        const lobes = edge(x * 1.3 + 5, y * 1.3 + t * 0.012) * 0.3 + edge(x * 4 + 9, y * 4) * 0.07 + edge(x * 13, y * 13) * 0.02;
        let ahead = 0;
        for (const run of runs) {
          const d = Math.atan2(Math.sin(a - run.a), Math.cos(a - run.a)) / run.wide;
          if (Math.abs(d) < 3) ahead += run.far * Math.exp(-d * d);
        }
        return size * (1 + lobes + ahead * grow + (w > h * 1.4 ? 0.3 * Math.abs(x) ** 3 : 0));
      };
      pen.fillStyle = tones.block;
      pen.beginPath();
      for (let i = 0; i <= 300; i++) {
        const a = (i / 300) * TAU, r = reach(a);
        if (i) pen.lineTo(from.x + Math.cos(a) * r, from.y + Math.sin(a) * r);
        else pen.moveTo(from.x + r, from.y);
      }
      pen.closePath();
      for (const d of drops) {
        const r = d.r * smooth(0.5, 1, grow);
        if (r > 0.4) disc(pen, from.x + Math.cos(d.a) * reach(d.a) * d.d, from.y + Math.sin(d.a) * reach(d.a) * d.d, r);
      }
      pen.fill();

      // The edge once round, so each mark can look up how far it is from it.
      const table = Float32Array.from({ length: 512 }, (_, i) => reach((i / 512) * TAU));
      const edgeAt = (a: number) => table[Math.floor(((a / TAU + 1) % 1) * 512)]!;
      const lay = (inside: boolean) => {
        const ink = batch(pen, inside ? tones.ground : tones.block);
        for (const m of marks) {
          const rx = m.x - from.x, ry = m.y - from.y;
          const far = Math.hypot(rx, ry) - edgeAt(Math.atan2(ry, rx));
          if (far < 0 !== inside) continue;
          const k = smooth(unit * 0.008, unit * 0.045, Math.abs(far));
          if (k < 0.1) continue;
          const swell = 0.62 + 0.38 * Math.sin(m.off * TAU + t * 0.7);
          let a = flow((m.x / unit) * 1.5, (m.y / unit) * 1.5 + t * 0.008) * 3.4 + 0.4;
          if (p.on > 0.01) a += p.on * 1.4 * Math.exp(-((m.x - p.x) ** 2 + (m.y - p.y) ** 2) / (unit * unit * 0.02));
          cut(pen, m.x, m.y, Math.cos(a), Math.sin(a), m.len * k * swell, m.wide * k);
          ink.next();
        }
        ink.done();
      };
      lay(false);
      lay(true);
    },
  };
};
