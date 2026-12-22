import { bounce, noise2, random, smooth, TAU } from './noise';
import type { Make } from './types';

/** Inkshift: one drop of ink bleeding out along the paper's fibres, then pulling back. */
export const make: Make = (stage) => {
  const { w, h, seed, tones, density } = stage;
  const rand = random(seed);
  const noise = noise2(seed + 1);
  const unit = Math.min(w, h);
  const reach = unit * 0.4 + Math.max(w, h) * 0.05;
  const POINTS = 480;
  const fibres = Array.from({ length: Math.round(230 * density) }, () => ({ a: rand() * TAU, l: 0.06 + rand() ** 3 * 0.7, w: rand() }));
  const drops = Array.from({ length: 26 }, () => ({ a: rand() * TAU, d: 1.12 + rand() * 0.7, r: rand() ** 2 * 0.03 + 0.004 }));

  /** Outline radius at an angle; `rough` 1 at the ink's edge, less for the calmer lines around it. */
  const edge = (a: number, spread: number, rough = 1) => {
    const c = Math.cos(a), s = Math.sin(a);
    return (
      1 +
      noise(c * 1.1 + 5, s * 1.1 + spread * 0.5) * 0.34 +
      noise(c * 2.7, s * 2.7 + 9) * 0.2 * rough * (0.5 + spread) +
      Math.max(0, noise(c * 9, s * 9)) ** 2 * 0.5 * rough * (0.3 + spread)
    );
  };

  return {
    still: 8,
    draw(pen, t, p) {
      const spread = 0.2 + 0.8 * smooth(0, 1, bounce(t * 0.085 + 0.1));
      const cx = w * 0.46 + (p.x - w * 0.46) * p.on * 0.06;
      const cy = h * 0.5 + (p.y - h * 0.5) * p.on * 0.06;
      const R = reach * spread;
      const ring = (k: number) => {
        pen.beginPath();
        for (let i = 0; i <= POINTS; i++) {
          const a = (i / POINTS) * TAU;
          const r = R * k * edge(a, spread, k > 0.95 && k < 1.05 ? 1 : k < 1 ? k * 0.8 : 1 / (k * k));
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (i) pen.lineTo(x, y);
          else pen.moveTo(x, y);
        }
        pen.closePath();
      };
      pen.lineCap = 'round';
      pen.lineJoin = 'round';

      // Halo rings: where the ink has been, and where it is going.
      pen.strokeStyle = tones.a;
      pen.lineWidth = Math.max(1, unit * 0.0026);
      for (const k of [1.16, 1.3, 1.46, 1.66, 1.9, 2.2, 2.56]) {
        pen.globalAlpha = 1 - (k - 1.1) * 0.6;
        ring(k);
        pen.stroke();
      }
      pen.globalAlpha = 1;

      pen.fillStyle = tones.line;
      ring(1);
      pen.fill();
      pen.strokeStyle = tones.line;
      pen.lineWidth = Math.max(1, unit * 0.0036);
      pen.beginPath();
      for (const f of fibres) {
        const r = R * edge(f.a, spread);
        const x = cx + Math.cos(f.a) * r * 0.94, y = cy + Math.sin(f.a) * r * 0.94;
        const bend = f.a + (f.w - 0.5) * 0.5;
        const l = R * f.l * 0.42;
        pen.moveTo(x, y);
        pen.quadraticCurveTo(x + Math.cos(f.a) * l * 0.6, y + Math.sin(f.a) * l * 0.6, x + Math.cos(bend) * l, y + Math.sin(bend) * l);
      }
      pen.stroke();
      pen.beginPath();
      for (const d of drops) {
        const r = R * edge(d.a, spread) * d.d;
        const x = cx + Math.cos(d.a) * r, y = cy + Math.sin(d.a) * r;
        const s = unit * d.r * (0.4 + spread);
        pen.moveTo(x + s, y);
        pen.arc(x, y, s, 0, TAU);
      }
      pen.fill();

      // Contours inside the drop, in the paper's colour.
      pen.strokeStyle = tones.b;
      pen.lineWidth = Math.max(1, unit * 0.0026);
      for (const k of [0.14, 0.27, 0.4, 0.53, 0.66, 0.79]) {
        ring(k);
        pen.stroke();
      }
    },
  };
};
