import { batch, cut, random, smooth, TAU } from './cuts';
import type { Make, Pen } from './types';

/**
 * FlowCast: a highway interchange from the air. Marks stream along the lanes, bunch up,
 * slow, and stretch out again, the way traffic does. A picture of flow, not of any road.
 */
export const make: Make = ({ w, h, seed, tones }) => {
  const rand = random(seed);
  const unit = Math.min(w, h);
  const lane = Math.max(8, unit * 0.03);

  type Point = readonly [number, number];
  /** A smooth road through some points, walked at even steps. */
  const road = (pts: readonly Point[], lanes: number, closed = false) => {
    const at = (i: number): Point =>
      closed ? pts[(i + pts.length) % pts.length]! : pts[Math.min(pts.length - 1, Math.max(0, i))]!;
    const fine: Point[] = [];
    const spans = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < spans; i++)
      for (let k = 0; k < 24; k++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], u = k / 24;
        const f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3);
        fine.push([f(0), f(1)]);
      }
    fine.push(closed ? fine[0]! : at(pts.length - 1));
    const step = 4;
    const line: { x: number; y: number; dx: number; dy: number }[] = [];
    let left = 0;
    for (let i = 1; i < fine.length; i++) {
      const [x0, y0] = fine[i - 1]!, [x1, y1] = fine[i]!;
      const l = Math.hypot(x1 - x0, y1 - y0) || 1e-6;
      for (; left < l; left += step) line.push({ x: x0 + ((x1 - x0) * left) / l, y: y0 + ((y1 - y0) * left) / l, dx: (x1 - x0) / l, dy: (y1 - y0) / l });
      left -= l;
    }
    const length = line.length * step;
    const cars = Array.from({ length: lanes }, (_, n) => {
      const gap = unit * 0.075;
      const count = Math.max(1, Math.round(length / gap));
      return Array.from({ length: count }, (_, i) => ({ s: (i + rand() * 0.35) / count, long: 0.75 + rand() * 0.4, phase: n * 0.25 }));
    });
    return { line, closed, lanes, length, step, cars, phase: rand() * TAU, wide: lanes * lane + lane * 0.9 };
  };

  const X = (u: number) => u * w, Y = (v: number) => v * h;
  const loop = (cx: number, cy: number, r: number): Point[] =>
    Array.from({ length: 12 }, (_, i) => [cx + Math.cos((i / 12) * TAU) * r, cy + Math.sin((i / 12) * TAU) * r] as const);
  // Laid in this order, so each passes over the ones before it.
  const roads = [
    road(loop(X(0.36), Y(0.36), unit * 0.25), 2, true),
    road(loop(X(0.7), Y(0.72), unit * 0.2), 2, true),
    road([[X(-0.08), Y(0.1)], [X(0.2), Y(0.2)], [X(0.5), Y(0.55)], [X(0.8), Y(0.86)], [X(1.08), Y(0.92)]], 5),
    road([[X(-0.08), Y(0.95)], [X(0.22), Y(0.86)], [X(0.52), Y(0.5)], [X(0.76), Y(0.14)], [X(1.08), Y(-0.02)]], 7),
  ];

  const trace = (pen: Pen, r: (typeof roads)[number], wide: number, colour: string) => {
    pen.strokeStyle = colour;
    pen.lineWidth = wide;
    pen.beginPath();
    for (let i = 0; i < r.line.length; i++) i ? pen.lineTo(r.line[i]!.x, r.line[i]!.y) : pen.moveTo(r.line[i]!.x, r.line[i]!.y);
    if (r.closed) pen.closePath();
    pen.stroke();
  };

  return {
    still: 6,
    draw(pen, t, p) {
      pen.lineCap = 'butt';
      pen.lineJoin = 'round';
      for (const r of roads) {
        trace(pen, r, r.wide + lane * 0.8, tones.ground);
        trace(pen, r, r.wide, tones.block);
        for (const slow of [false, true]) {
          const ink = batch(pen, slow ? tones.b : tones.a);
          r.cars.forEach((cars, n) => {
            // The near side runs one way, the far side the other.
            const away = n >= r.lanes / 2 ? -1 : 1;
            const off = (n - (r.lanes - 1) / 2) * lane + (away < 0 ? lane * 0.22 : -lane * 0.22);
            for (const c of cars) {
              let s = c.s + (away * t * unit * 0.075) / r.length;
              s -= Math.floor(s);
              // Two slow waves roll back through the traffic; marks crowd together inside them.
              const wave = Math.sin(s * TAU * 2 + away * t * 0.35 + r.phase + c.phase);
              s += (away * 0.035 * wave * Math.min(1, (unit * 2) / r.length)) / 1.2;
              s -= Math.floor(s);
              const jam = smooth(0.25, 0.95, Math.sin(s * TAU * 2 + away * t * 0.35 + r.phase + c.phase - 1.2));
              if (jam > 0.45 !== slow) continue;
              const q = r.line[Math.min(r.line.length - 1, Math.floor(s * r.line.length))]!;
              let x = q.x - q.dy * off, y = q.y + q.dx * off;
              if (p.on > 0.01) {
                const near = p.on * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (unit * unit * 0.02));
                x += -q.dy * near * lane * 0.4 * away;
                y += q.dx * near * lane * 0.4 * away;
              }
              cut(pen, x, y, q.dx * away, q.dy * away, unit * 0.056 * c.long * (1 - jam * 0.5), lane * (0.3 + jam * 0.14));
              ink.next();
            }
          });
          ink.done();
        }
      }
    },
  };
};
