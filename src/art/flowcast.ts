import { random, TAU } from './noise';
import type { Make } from './types';

/**
 * FlowCast: dashes streaming along curved lanes. Slow waves roll back against the traffic;
 * inside one the dashes shorten, bunch up and warm in colour, then stretch out again.
 */
export const make: Make = (stage) => {
  const { w, h, seed, tones, density } = stage;
  const rand = random(seed);
  const unit = Math.min(w, h);
  const LANES = 40;
  // Two ribbons of parallel lanes that cross, as seen from high above an interchange.
  const lanes = Array.from({ length: LANES }, (_, i) => {
    const second = i >= LANES * 0.6;
    const k = second ? (i - LANES * 0.6) / (LANES * 0.4) - 0.5 : i / (LANES * 0.6) - 0.5;
    const gap = unit * (second ? 0.34 : 0.78) * k;
    const p = second
      ? [[-0.05 * w, h * 0.95 + gap], [w * 0.34, h * 0.98 + gap], [w * 0.5 + gap, h * 0.42], [w * 0.62 + gap, -0.08 * h]]
      : [[-0.05 * w, h * 0.24 + gap], [w * 0.36, h * 0.1 + gap], [w * 0.56, h * 0.98 + gap * 0.7], [w * 1.05, h * 0.62 + gap * 1.3]];
    return { p: p as [number, number][], dir: second ? -1 : 1, off: rand(), speed: 0.026 + rand() * 0.016, wave: rand() * TAU };
  });
  const per = Math.max(10, Math.round(30 * density));
  const at = (p: [number, number][], u: number): [number, number] => {
    const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return [a * p[0]![0] + b * p[1]![0] + c * p[2]![0] + d * p[3]![0], a * p[0]![1] + b * p[1]![1] + c * p[2]![1] + d * p[3]![1]];
  };

  return {
    still: 6,
    draw(pen, t, pt) {
      pen.lineCap = 'round';
      pen.lineWidth = 1;
      pen.strokeStyle = tones.a;
      pen.globalAlpha = 0.3;
      pen.beginPath();
      for (const l of lanes) {
        for (let i = 0; i <= 28; i++) {
          const [x, y] = at(l.p, i / 28);
          if (i) pen.lineTo(x, y);
          else pen.moveTo(x, y);
        }
      }
      pen.stroke();
      pen.globalAlpha = 1;

      // 0 = free, 1 = slowing, 2 = slowest.
      const paths: number[][] = [[], [], []];
      for (const l of lanes) {
        for (let i = 0; i < per; i++) {
          const base = (((i / per + l.off + t * l.speed) % 1) + 1) % 1;
          const phase = base * TAU * 1.5 + t * 0.35 + l.wave * 0.18;
          // Phase-warping bunches the dashes where the wave is, without any simulation.
          const s = base + Math.sin(phase) * 0.075;
          const pace = 1 + Math.cos(phase) * 0.72;
          let u = l.dir > 0 ? s : 1 - s;
          if (u < -0.02 || u > 1.02) continue;
          let slow = pace;
          if (pt.on > 0.01) {
            const [x, y] = at(l.p, u);
            slow *= 1 - 0.75 * pt.on * Math.exp(-((x - pt.x) ** 2 + (y - pt.y) ** 2) / (unit * unit * 0.025));
          }
          const len = 0.007 + slow * 0.017;
          const [x0, y0] = at(l.p, u);
          u += len * l.dir;
          const [x1, y1] = at(l.p, u);
          paths[slow > 0.95 ? 0 : slow > 0.5 ? 1 : 2]!.push(x0, y0, x1, y1);
        }
      }
      [tones.line, tones.a, tones.b].forEach((colour, k) => {
        const p = paths[k]!;
        pen.strokeStyle = colour;
        pen.lineWidth = unit * (k === 2 ? 0.0095 : 0.006);
        pen.beginPath();
        for (let i = 0; i < p.length; i += 4) {
          pen.moveTo(p[i]!, p[i + 1]!);
          pen.lineTo(p[i + 2]!, p[i + 3]!);
        }
        pen.stroke();
      });
    },
  };
};
