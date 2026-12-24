import { batch, cut, disc, noise2, smooth, TAU } from './cuts';
import type { Make, Pen } from './types';

/**
 * Scamuraii: a loud voice pushes through a shield, breaks at one point, and leaves it as a
 * steady line: the slip, and the coaching after it. A metaphor, not a recording.
 */
export const make: Make = ({ w, h, seed, tones }) => {
  const speech = noise2(seed);
  const unit = Math.min(w, h);
  const tall = h > w;
  // Larger than the plate: its crest and its foot run off the sheet.
  const cx = w * (tall ? 0.5 : 0.55), top = h * (tall ? 0.1 : 0.03), high = h * (tall ? 0.8 : 1.06);
  const half = Math.min(high * 0.47, w * (tall ? 0.44 : 0.4));
  const line = top + high * 0.42;
  // The voice breaks here, still inside the shield.
  const slip = cx + half * 0.36;
  const gap = Math.max(11, unit * 0.042);

  /** Half the shield's width at a height, 0 outside it. */
  const width = (y: number) => {
    const v = (y - top) / high;
    if (v < 0 || v > 1) return 0;
    // Drawn in a little under the shoulders, full at the voice, then down to a point.
    const upper = 0.93 + 0.07 * smooth(0.04, 0.34, v) + 0.05 * (1 - smooth(0, 0.09, v));
    return half * (v < 0.42 ? upper : Math.max(0, 1 - ((v - 0.42) / 0.58) ** 2.1) ** 0.78);
  };
  const outline = (pen: Pen, grow: number) => {
    const n = 44;
    // Along the top edge, a shallow peak at the middle; then down one side and up the other.
    pen.moveTo(cx, top - high * 0.055 - grow);
    pen.quadraticCurveTo(cx + half * 0.5, top + high * 0.02 - grow, cx + width(top) + grow, top - grow);
    for (let i = 1; i <= n; i++) pen.lineTo(cx + width(top + (high * i) / n) + grow * (1 - i / n), top + (high * i) / n + grow * (i / n));
    for (let i = n - 1; i >= 0; i--) pen.lineTo(cx - width(top + (high * i) / n) - grow * (1 - i / n), top + (high * i) / n + grow * (i / n));
    pen.quadraticCurveTo(cx - half * 0.5, top + high * 0.02 - grow, cx, top - high * 0.055 - grow);
    pen.closePath();
  };

  return {
    still: 3.4,
    draw(pen, t, p) {
      pen.lineJoin = 'round';
      pen.strokeStyle = tones.block;
      pen.lineWidth = Math.max(2, unit * 0.007);
      pen.beginPath();
      outline(pen, unit * 0.03);
      pen.stroke();
      pen.fillStyle = tones.block;
      pen.beginPath();
      outline(pen, 0);
      pen.fill();

      const n = Math.ceil(w / gap) + 1;
      const bars = Array.from({ length: n }, (_, i) => {
        const x = slip + (i - Math.round(slip / gap)) * gap;
        const before = slip - x;
        if (before <= gap * 0.6) return { x, up: gap * 0.4, calm: true };
        // Speech: syllables inside phrases, growing more pressing towards the slip.
        const near = 1 - before / slip;
        const phrase = smooth(-0.55, 0.5, speech(x / (unit * 0.3) - t * 0.3, 3));
        const beat = 0.22 + 1.1 * Math.abs(speech(i * 0.83 + 7, t * 0.9));
        let up = high * 0.4 * (0.07 + 0.93 * phrase * beat) * (0.5 + 0.7 * near);
        if (p.on > 0.01) up *= 1 + p.on * 0.6 * Math.exp(-((x - p.x) ** 2) / (unit * unit * 0.02));
        return { x, up: Math.min(high * 0.42, up), calm: false };
      });
      const inside = (x: number, up: number) => {
        // How far up and down a bar can go before it leaves the shield.
        let a = 0;
        for (let k = 0.05; k <= 1; k += 0.05) if (Math.abs(x - cx) < width(line - up * k) - unit * 0.012 && Math.abs(x - cx) < width(line + up * k) - unit * 0.012) a = k * up;
        return a;
      };
      const within = batch(pen, tones.a), around = batch(pen, tones.block);
      const draw = (calm: boolean, inner: boolean, at: ReturnType<typeof batch>) => {
        for (const b of bars) {
          if (b.calm !== calm || b.x < -gap || b.x > w + gap || Math.abs(b.x - slip) < gap * 0.9) continue;
          const fits = Math.abs(b.x - cx) < half * 0.97;
          if (fits !== inner) continue;
          const up = inner && !calm ? Math.max(gap * 0.4, inside(b.x, b.up)) : b.up;
          if (calm) cut(pen, b.x, line, 1, 0, gap * 0.86, gap * 0.34);
          else cut(pen, b.x, line, 0, 1, up * 2, gap * 0.62);
          at.next();
        }
      };
      around.start();
      draw(false, false, around);
      draw(true, false, around);
      around.done();
      within.start();
      draw(false, true, within);
      draw(true, true, within);
      within.done();

      // The slip itself: one solid mark, and a ring that spreads from it.
      const ring = (t * 0.35) % 1;
      pen.fillStyle = tones.b;
      pen.beginPath();
      disc(pen, slip, line, unit * 0.042);
      pen.fill();
      pen.strokeStyle = tones.b;
      pen.lineWidth = Math.max(1.5, unit * 0.009 * (1 - ring));
      pen.beginPath();
      pen.arc(slip, line, unit * (0.056 + 0.06 * smooth(0, 1, ring)), 0, TAU);
      pen.stroke();
    },
  };
};
