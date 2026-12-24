import type { Pen } from './types';

export const TAU = Math.PI * 2;

/** A small seeded random generator (mulberry32): the same seed always cuts the same block. */
export function random(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/** 0 before `from`, 1 after `to`, eased between. */
export function smooth(from: number, to: number, x: number): number {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Gradient noise, about -1..1, from a seed. */
export function noise2(seed: number): (x: number, y: number) => number {
  const rand = random(seed);
  const order = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const p = Uint8Array.from({ length: 512 }, (_, i) => order[i & 255]!);
  const gx = Float32Array.from({ length: 256 }, (_, i) => Math.cos((i / 256) * TAU));
  const gy = Float32Array.from({ length: 256 }, (_, i) => Math.sin((i / 256) * TAU));
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const cx = Math.floor(x), cy = Math.floor(y);
    const fx = x - cx, fy = y - cy;
    const a = p[cx & 255]! + (cy & 255), b = p[(cx + 1) & 255]! + (cy & 255);
    const h00 = p[a]!, h01 = p[a + 1]!, h10 = p[b]!, h11 = p[b + 1]!;
    const u = fade(fx), v = fade(fy);
    return (
      mix(
        mix(gx[h00]! * fx + gy[h00]! * fy, gx[h10]! * (fx - 1) + gy[h10]! * fy, u),
        mix(gx[h01]! * fx + gy[h01]! * (fy - 1), gx[h11]! * (fx - 1) + gy[h11]! * (fy - 1), u),
        v,
      ) * 1.45
    );
  };
}

/**
 * One cut of the gouge, the mark every print here is made of: it enters as a point, bites
 * widest a little past the middle and lifts out. `bow` bends it, in px, to follow a curve.
 */
export function cut(pen: Pen, x: number, y: number, dx: number, dy: number, len: number, wide: number, bow = 0): void {
  const hx = dx * len * 0.5, hy = dy * len * 0.5;
  // The quadratic's control sits twice as far out as the curve reaches.
  const px = x - dy * bow + dx * len * 0.15, py = y + dx * bow + dy * len * 0.15;
  pen.moveTo(x - hx, y - hy);
  pen.quadraticCurveTo(px - dy * wide, py + dx * wide, x + hx, y + hy);
  pen.quadraticCurveTo(px + dy * wide, py - dx * wide, x - hx, y - hy);
}

/** Fills many small shapes a few hundred at a time: one enormous path is slow to rasterise. */
export function batch(pen: Pen, colour: string) {
  let n = 0;
  const start = () => {
    pen.fillStyle = colour;
    pen.beginPath();
  };
  start();
  return {
    start,
    next() {
      if (++n % 240) return;
      pen.fill();
      pen.beginPath();
    },
    done: () => pen.fill(),
  };
}

/** A disc, as part of a larger path. */
export function disc(pen: Pen, x: number, y: number, r: number): void {
  pen.moveTo(x + r, y);
  pen.arc(x, y, r, 0, TAU);
}

/** A long cut that follows a curve: `at(u)` walks it from 0 to 1, tapering at both ends. */
export function furrow(pen: Pen, at: (u: number) => readonly [number, number], wide: number, steps: number): void {
  const pts = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
  const side = (i: number, s: 1 | -1) => {
    const [x0, y0] = pts[Math.max(0, i - 1)]!, [x1, y1] = pts[Math.min(steps, i + 1)]!, [x, y] = pts[i]!;
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const half = (wide / 2) * Math.min(1, Math.sin((i / steps) * Math.PI) * 2.2) * s;
    return [x - ((y1 - y0) / l) * half, y + ((x1 - x0) / l) * half] as const;
  };
  pen.moveTo(...pts[0]!);
  // Curves through the midpoints, so long ridges stay smooth with few points.
  const run = (s: 1 | -1, from: number, to: number) => {
    for (let i = from; i !== to; i += s) {
      const [cx, cy] = side(i, s), [nx, ny] = side(i + s, s);
      pen.quadraticCurveTo(cx, cy, (cx + nx) / 2, (cy + ny) / 2);
    }
  };
  run(1, 1, steps - 1);
  pen.lineTo(...pts[steps]!);
  run(-1, steps - 1, 1);
  pen.closePath();
}
