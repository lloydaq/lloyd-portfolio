import { disc, noise2, random, TAU } from './cuts';
import type { Make, Pen } from './types';

/**
 * DataSentry: a calm grid of discs, each cut its own way, printed on two sheets. A few on the
 * second sheet are mirrored copies of discs on the first: they turn in step with them, and
 * are quietly marked. A metaphor for leakage between training and holdout rows, not a plot.
 */
export const make: Make = ({ w, h, seed, tones }) => {
  const rand = random(seed);
  const pace = noise2(seed + 1);
  const unit = Math.min(w, h);
  const across = w > h * 1.6 ? 11 : w > h ? 9 : 6;
  const cell = w / across;
  const down = Math.ceil(h / cell);
  const top = (h - down * cell) / 2;
  // The second sheet starts after a whole number of columns.
  const seam = Math.round(across * 0.66);
  const r = cell * 0.37;

  interface Disc { x: number; y: number; kind: number; turn: number; speed: number; second: boolean; twin: boolean; flip: 1 | -1 }
  const discs: Disc[] = [];
  for (let row = 0; row < down; row++)
    for (let col = 0; col < across; col++)
      discs.push({
        x: (col + 0.5) * cell, y: top + (row + 0.5) * cell, kind: Math.floor(rand() * 5), turn: Math.floor(rand() * 8) / 8,
        speed: 0.6 + rand() * 0.8, second: col >= seam, twin: false, flip: 1,
      });
  const at = (col: number, row: number) => discs[row * across + col];
  const mid = Math.floor(down / 2);
  // The copies: a disc on the first sheet, and its mirror image on the second.
  for (const [c, ro, c2, ro2] of [
    [1, mid - 1, across - 2, mid],
    [seam - 2, Math.min(down - 1, mid + 1), across - 1, Math.max(0, mid - 1)],
    [Math.max(0, seam - 3), Math.max(0, mid - 2), seam, Math.min(down - 1, mid + 1)],
  ] as const) {
    const from = at(c, ro), to = at(c2, ro2);
    if (!from || !to) continue;
    Object.assign(from, { twin: true, kind: from.kind === 4 ? 1 : from.kind });
    Object.assign(to, { twin: true, kind: from.kind, turn: from.turn, speed: from.speed, flip: -1 });
  }

  /** What is cut out of a disc: a half, a wedge, a slot, a ring or a moon. */
  const carve = (pen: Pen, d: Disc, a: number) => {
    const c = Math.cos(a), s = Math.sin(a) * d.flip;
    const point = (u: number, v: number) => [d.x + (u * c - v * s) * r, d.y + (u * s + v * c) * r] as const;
    const go = (pts: readonly (readonly [number, number])[]) => {
      pts.forEach(([u, v], i) => (i ? pen.lineTo(...point(u, v)) : pen.moveTo(...point(u, v))));
      pen.closePath();
    };
    const arc = (from: number, to: number, rad: number, n = 10) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const q = from + ((to - from) * i) / n;
        return [Math.cos(q) * rad, Math.sin(q) * rad] as const;
      });
    if (d.kind === 0) go(arc(-Math.PI / 2, Math.PI / 2, 1.04));
    else if (d.kind === 1) go([[0, 0], ...arc(-Math.PI / 4, Math.PI / 4, 1.04)]);
    else if (d.kind === 2) for (const u of [-0.42, 0, 0.42]) go([[u - 0.09, -0.62], [u + 0.09, -0.62], [u + 0.09, 0.62], [u - 0.09, 0.62]]);
    else if (d.kind === 3) disc(pen, ...point(0.42, 0), r * 0.62);
    else {
      go(arc(-2.2, 2.2, 0.74, 14).concat(arc(2.2, -2.2, 0.46, 14)));
    }
  };

  return {
    still: 4,
    draw(pen, t, p) {
      pen.fillStyle = tones.block;
      pen.beginPath();
      pen.moveTo(seam * cell, 0);
      pen.lineTo(w, 0);
      pen.lineTo(w, h);
      pen.lineTo(seam * cell, h);
      pen.closePath();
      pen.fill();
      const angle = (d: Disc) => {
        // Each holds still, turns an eighth, and holds again; twins do it together.
        const c = t * 0.14 * d.speed + d.turn * 5;
        const f = c - Math.floor(c);
        let a = ((Math.floor(c) + (f < 0.75 ? 0 : 1 - (1 - (f - 0.75) * 4) ** 3)) / 8) * TAU + d.turn * TAU;
        if (p.on > 0.01) a += p.on * 1.2 * Math.exp(-((d.x - p.x) ** 2 + (d.y - p.y) ** 2) / (cell * cell * 2)) * (1 + pace(d.x, d.y));
        return a;
      };
      const set = (colour: string, which: (d: Disc) => boolean, draw: (d: Disc) => void) => {
        pen.fillStyle = colour;
        pen.beginPath();
        for (const d of discs) if (which(d)) draw(d);
        pen.fill();
      };
      const whole = (d: Disc) => disc(pen, d.x, d.y, r);
      set(tones.block, (d) => !d.second && !d.twin, whole);
      set(tones.ground, (d) => d.second && !d.twin, whole);
      set(tones.b, (d) => d.twin, whole);
      set(tones.ground, (d) => !d.second, (d) => carve(pen, d, angle(d)));
      set(tones.block, (d) => d.second, (d) => carve(pen, d, angle(d)));
      // The mark: a thin ring round each copy and the disc it was copied from.
      pen.lineWidth = Math.max(1.5, unit * 0.0045);
      pen.strokeStyle = tones.b;
      pen.beginPath();
      for (const d of discs) if (d.twin) disc(pen, d.x, d.y, r * 1.2);
      pen.stroke();
    },
  };
};
