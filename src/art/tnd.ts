import { bounce, mix, noise2, random, smooth, TAU } from './noise';
import type { Make } from './types';

/**
 * TND: loose strokes find an anchor and line up around it, like filings round a magnet.
 * About a quarter never do, and stay visibly adrift. A metaphor for claims and evidence,
 * not a chart of either.
 */
export const make: Make = (stage) => {
  const { w, h, seed, tones, density } = stage;
  const rand = random(seed);
  const noise = noise2(seed + 1);
  const unit = Math.min(w, h);
  const spots = [
    [0.21, 0.34, 0.3], [0.56, 0.2, 0.17], [0.85, 0.34, 0.24], [0.47, 0.7, 0.34], [0.8, 0.8, 0.2], [0.1, 0.86, 0.17],
  ].map(([x, y, r]) => ({ x: x! * w, y: y! * h, r: r! * unit, off: 0.45 + rand() * 0.75 }));

  // Bigger anchors draw more strokes, so every burst is equally dense.
  const area = spots.map((s) => s.r * s.r);
  const total = area.reduce((a, b) => a + b, 0);
  const choose = () => {
    let at = rand() * total;
    return spots[area.findIndex((a) => (at -= a) <= 0)] ?? spots[0]!;
  };

  const strokes = Array.from({ length: Math.round(2300 * density * Math.min(1, 0.45 + unit / 1100)) }, () => {
    const adrift = rand() < 0.16;
    const spot = choose();
    const angle = rand() * TAU;
    // Rings of strokes, tight near the anchor and loosening outwards.
    const ring = 0.16 + 0.84 * Math.pow(rand(), 0.7);
    return {
      adrift, spot, angle, ring,
      x: rand() * w, y: rand() * h,
      len: unit * (0.012 + ring * 0.026),
      wob: rand() * 40,
    };
  });

  const pass = (pen: Parameters<ReturnType<Make>['draw']>[0], t: number, adrift: boolean, px: number, py: number, on: number) => {
    pen.beginPath();
    for (const s of strokes) {
      if (s.adrift !== adrift) continue;
      const drift = noise(s.wob, t * 0.05) * 0.9;
      const looseA = noise(s.x / unit * 1.4, s.y / unit * 1.4 + t * 0.03) * TAU + drift;
      const looseX = s.x + Math.cos(looseA) * unit * 0.03;
      const looseY = s.y + Math.sin(looseA) * unit * 0.03;
      let x = looseX, y = looseY, a = looseA;
      if (!adrift) {
        // Each anchor holds for most of its cycle, then lets go for a moment.
        const hold = smooth(0.06, 0.34, bounce(t * 0.08 + s.spot.off));
        const turn = s.angle + t * 0.03;
        x = mix(looseX, s.spot.x + Math.cos(turn) * s.spot.r * s.ring, hold);
        y = mix(looseY, s.spot.y + Math.sin(turn) * s.spot.r * s.ring, hold);
        a = mix(looseA, turn, hold);
      }
      if (on > 0.01) {
        const dx = x - px, dy = y - py;
        const pull = on * Math.exp(-(dx * dx + dy * dy) / (unit * unit * 0.03));
        a = mix(a, Math.atan2(dy, dx), pull * 0.8);
      }
      const cx = Math.cos(a) * s.len * 0.5, cy = Math.sin(a) * s.len * 0.5;
      pen.moveTo(x - cx, y - cy);
      pen.lineTo(x + cx, y + cy);
    }
    pen.stroke();
  };

  return {
    still: 1,
    draw(pen, t, p) {
      pen.lineCap = 'round';
      pen.strokeStyle = tones.line;
      pen.lineWidth = Math.max(1, unit * 0.0032);
      pass(pen, t, false, p.x, p.y, p.on);
      pen.strokeStyle = tones.b;
      pen.lineWidth = Math.max(1.4, unit * 0.0046);
      pass(pen, t, true, p.x, p.y, p.on);
      pen.fillStyle = tones.a;
      pen.beginPath();
      for (const s of spots) {
        pen.moveTo(s.x + unit * 0.014, s.y);
        pen.arc(s.x, s.y, unit * 0.014, 0, TAU);
      }
      pen.fill();
    },
  };
};
