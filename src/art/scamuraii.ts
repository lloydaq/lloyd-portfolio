import { noise2, smooth, TAU } from './noise';
import type { Make, Pen } from './types';

/**
 * Scamuraii: an agitated voice, held inside a shield. At one point it breaks, and from
 * there on every line runs steady.
 */
export const make: Make = (stage) => {
  const { w, h, seed, tones } = stage;
  const noise = noise2(seed);
  const unit = Math.min(w, h);
  const sh = Math.min(h * 0.9, w * 1.02);
  const sw = sh * 0.86;
  const cx = w * 0.5;
  const top = (h - sh) / 2;
  const LINES = 21;
  const step = Math.max(2, unit * 0.0042);

  const shield = (pen: Pen, k: number) => {
    const mid = top + sh * 0.48;
    const y = (v: number) => mid + (top + sh * v - mid) * k;
    const l = cx - (sw / 2) * k, r = cx + (sw / 2) * k;
    pen.beginPath();
    pen.moveTo(cx, y(0));
    pen.quadraticCurveTo(cx + sw * 0.24 * k, y(0.11), r, y(0.11));
    pen.lineTo(r, y(0.44));
    pen.quadraticCurveTo(r, y(0.82), cx, y(1));
    pen.quadraticCurveTo(l, y(0.82), l, y(0.44));
    pen.lineTo(l, y(0.11));
    pen.quadraticCurveTo(cx - sw * 0.24 * k, y(0.11), cx, y(0));
    pen.closePath();
  };
  const row = (i: number) => top + sh * (0.15 + (0.68 * i) / (LINES - 1));

  /** One set of lines: loud to the left of the break, steady to the right of it. */
  const voices = (pen: Pen, t: number, brk: number, from: number, to: number) => {
    pen.beginPath();
    for (let i = 0; i < LINES; i++) {
      const y = row(i);
      const loud = Math.max(0.15, 1 - Math.abs(i / (LINES - 1) - 0.45) * 1.5);
      pen.moveTo(to, y);
      pen.lineTo(brk, y);
      for (let x = brk; x >= from; x -= step) {
        const near = smooth(0, sw * 0.07, brk - x);
        const swell = Math.max(0, noise(x / (sw * 0.15) - t * 0.55, i * 0.16 + t * 0.05) + 0.34);
        pen.lineTo(x, y + Math.sin(x / (sw * 0.0095) + t * 6) * swell * loud * near * sh * 0.105);
      }
    }
    pen.stroke();
  };

  return {
    still: 4,
    draw(pen, t, p) {
      pen.lineCap = 'round';
      pen.lineJoin = 'round';
      const rest = cx + sw * 0.16 + Math.sin(t * 0.22) * sw * 0.1;
      const brk = rest + (Math.max(cx - sw * 0.34, Math.min(cx + sw * 0.38, p.x)) - rest) * p.on;

      // Outside, only the steady side carries on.
      pen.strokeStyle = tones.a;
      pen.lineWidth = Math.max(1, unit * 0.003);
      pen.beginPath();
      for (let i = 0; i < LINES; i++) {
        pen.moveTo(cx, row(i));
        pen.lineTo(w + 4, row(i));
      }
      pen.stroke();

      shield(pen, 1);
      pen.fillStyle = tones.a;
      pen.fill();
      pen.save();
      shield(pen, 0.955);
      pen.clip();
      pen.strokeStyle = tones.b;
      pen.lineWidth = Math.max(1.1, unit * 0.0036);
      voices(pen, t, brk, cx - sw / 2, cx + sw / 2);
      pen.restore();

      pen.fillStyle = tones.line;
      pen.beginPath();
      const r = unit * 0.0075;
      for (let i = 0; i < LINES; i++) {
        pen.moveTo(brk + r, row(i));
        pen.arc(brk, row(i), r, 0, TAU);
      }
      pen.fill();
    },
  };
};
