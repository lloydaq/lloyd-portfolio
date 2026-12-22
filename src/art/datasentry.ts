import { noise2, random, smooth, TAU } from './noise';
import type { Make } from './types';

/**
 * DataSentry: a calm grid of dots, every one a slightly different size, except for a few
 * blocks that repeat another block exactly. Those are bracketed and joined by a hairline.
 */
export const make: Make = (stage) => {
  const { w, h, seed, tones } = stage;
  const rand = random(seed);
  const noise = noise2(seed + 1);
  const cell = Math.max(13, Math.min(w, h) / 17);
  const cols = Math.ceil(w / cell) + 1;
  const rows = Math.ceil(h / cell) + 1;
  const ox = (w - (cols - 1) * cell) / 2;
  const oy = (h - (rows - 1) * cell) / 2;
  const size = new Float32Array(cols * rows).map(() => 0.16 + rand() ** 1.7 * 0.62);

  const block = Math.max(3, Math.min(4, Math.floor(Math.min(cols, rows) / 4)));
  const at = (fx: number, fy: number) => ({
    c: Math.max(1, Math.min(cols - block - 1, Math.round(fx * cols))),
    r: Math.max(1, Math.min(rows - block - 1, Math.round(fy * rows))),
  });
  const pairs = [
    { from: at(0.12, 0.14), to: at(0.6, 0.52) },
    { from: at(0.74, 0.08), to: at(0.16, 0.66) },
    { from: at(0.42, 0.26), to: at(0.78, 0.74) },
  ];
  for (const { from, to } of pairs)
    for (let r = 0; r < block; r++)
      for (let c = 0; c < block; c++) size[(to.r + r) * cols + to.c + c] = size[(from.r + r) * cols + from.c + c]!;

  const inPair = (c: number, r: number) =>
    pairs.findIndex(({ from, to }) => [from, to].some((b) => c >= b.c && c < b.c + block && r >= b.r && r < b.r + block));
  const owner = Int8Array.from({ length: cols * rows }, (_, i) => inPair(i % cols, Math.floor(i / cols)));

  return {
    still: 1.6,
    draw(pen, t, p) {
      const strength = pairs.map((_, i) => {
        const at = (((t / 4.2 - i) % pairs.length) + pairs.length) % pairs.length;
        return smooth(0, 0.18, at) * (1 - smooth(0.92, 1.15, at));
      });
      for (const marked of [false, true]) {
        pen.fillStyle = marked ? tones.b : tones.line;
        pen.beginPath();
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const o = owner[i]!;
            if ((o >= 0 && strength[o]! > 0.5) !== marked) continue;
            const x = ox + c * cell, y = oy + r * cell;
            const breath = o >= 0 ? 0 : noise(c * 0.16 + t * 0.09, r * 0.16) * 0.16;
            const near = p.on * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (cell * cell * 9)) * 0.22;
            const rad = Math.max(0.05, size[i]! + breath + near) * cell * 0.46;
            pen.moveTo(x + rad, y);
            pen.arc(x, y, rad, 0, TAU);
          }
        pen.fill();
      }
      pen.lineWidth = Math.max(1.2, cell * 0.06);
      pen.strokeStyle = tones.b;
      pen.lineCap = 'butt';
      pairs.forEach(({ from, to }, i) => {
        const s = strength[i]!;
        if (s < 0.01) return;
        const half = (block * cell) / 2;
        const mid = (b: { c: number; r: number }) => ({ x: ox + (b.c - 0.5) * cell + half, y: oy + (b.r - 0.5) * cell + half });
        const a = mid(from), b = mid(to);
        pen.globalAlpha = s;
        pen.beginPath();
        for (const m of [a, b]) {
          const k = half * 0.42;
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
            pen.moveTo(m.x + sx * half, m.y + sy * (half - k));
            pen.lineTo(m.x + sx * half, m.y + sy * half);
            pen.lineTo(m.x + sx * (half - k), m.y + sy * half);
          }
        }
        // The join grows from the first block to its copy.
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        const skip = (half * 1.18) / d;
        const end = skip + (1 - 2 * skip) * s;
        pen.moveTo(a.x + (b.x - a.x) * skip, a.y + (b.y - a.y) * skip);
        pen.lineTo(a.x + (b.x - a.x) * end, a.y + (b.y - a.y) * end);
        pen.stroke();
        pen.globalAlpha = 1;
      });
    },
  };
};
