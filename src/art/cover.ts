import type { CoverStage } from './coverStage';
import { batch, cut, mix, noise2, random, smooth } from './cuts';
import type { Make } from './types';

export { prepare } from './coverStage';

const CELL = 34;
const FIELD = 1 / 620;
/** The opening, in seconds: the field draws in to the initials, holds, and floods back. */
const GATHER = [0.1, 1.15, 1.7, 3.3] as const;
/** How wide the edge of that tide is, in px. */
const TIDE = 80;

/**
 * The cover: a curl-noise field of cuts that runs straight through the name. Outside the
 * letters the cuts are ink on paper, inside them paper in ink; below the line, where the sheet
 * itself is inked and the letters are paper, they turn over.
 */
export const make: Make = (base) => {
  const stage = base as CoverStage;
  const { w, h, tones, density, line } = stage;
  const rand = random(stage.seed);
  // Small screens get finer cuts, so the field still reads as a field.
  const fine = w < 700 ? 0.7 : 1;
  const reach = Math.hypot(w, h);
  const cols = Math.ceil(w / CELL) + 2, rows = Math.ceil(h / CELL) + 2;

  /** Flow direction on a coarse grid: the curl of a noise field, so it never converges. */
  const field = (seed: number) => {
    const n = noise2(seed);
    const eye = { x: w * mix(0.8, 0.92, rand()), y: h * mix(0.2, 0.42, rand()), r: Math.min(w, h) * 0.3 };
    const height = (x: number, y: number, t: number) =>
      n(x * FIELD + t, y * FIELD) + 0.35 * n(x * FIELD * 2.4 + 9, y * FIELD * 2.4 + t) -
      0.9 * Math.exp(-((x - eye.x) ** 2 + (y - eye.y) ** 2) / (2 * eye.r * eye.r));
    const dx = new Float32Array(cols * rows), dy = new Float32Array(cols * rows);
    return {
      dx, dy,
      update(t: number) {
        for (let r = 0, i = 0; r < rows; r++)
          for (let c = 0; c < cols; c++, i++) {
            const x = c * CELL, y = r * CELL;
            const vx = height(x, y + 8, t) - height(x, y - 8, t);
            const vy = height(x - 8, y, t) - height(x + 8, y, t);
            const l = Math.hypot(vx, vy) || 1;
            dx[i] = vx / l;
            dy[i] = vy / l;
          }
      },
    };
  };

  interface Mark { x: number; y: number; off: number; pace: number; len: number; wide: number; home: number; drift: number }
  // One list of marks for each colour: ink, paper, then the six projects' inks.
  const lists: Mark[][] = Array.from({ length: 2 + tones.extra.length }, () => []);
  const press = noise2(stage.seed + 3);
  const fill = (within: boolean) => {
    const gap = ((within ? 11 : 15) * fine) / Math.sqrt(density);
    for (let y = -gap; y < h + gap; y += gap)
      for (let x = -gap; x < w + gap; x += gap) {
        const px = x + (rand() - 0.5) * gap * 1.35, py = y + (rand() - 0.5) * gap * 1.35;
        const long = rand() ** 1.6, wide = rand(), hue = rand(), off = rand(), pace = 0.03 + rand() * 0.05;
        let k = within ? smooth(5, 22 * fine, stage.inside(px, py)) : smooth(6, 30 * fine, stage.outside(px, py));
        // Nothing crosses the edge of the block, and the small print in it is left alone.
        k *= !within && py > line ? 0 : smooth(3, 16, Math.abs(py - line));
        if (k < 0.12) continue;
        // The printer's hand: some passages bite deeper than others.
        const deep = press(px / 340, py / 340) * 0.5 + 0.5;
        const colour = hue < (within ? 0.07 : 0.1) && tones.extra.length > 0;
        const own = colour ? 2 + Math.floor((hue * 997) % tones.extra.length) : Number(within !== py > line);
        lists[own]!.push({
          x: px, y: py, off, pace,
          len: (within ? 7 + long * 24 : (9 + long * 30) * (0.55 + deep * 0.9)) * k * fine,
          wide: (within ? 1.2 + wide * 2.4 : 1.6 + deep * 4.4 * (0.5 + wide * 0.7)) * k * fine * (colour ? 1.35 : 1),
          home: stage.home(px, py),
          drift: (within ? 14 : 30) * fine,
        });
      }
  };
  fill(false);
  fill(true);

  let seed = stage.seed + 7;
  let now = field(seed);
  let next: ReturnType<typeof field> | null = null;
  let ripple = { x: 0, y: 0, at: 0 };
  let opening = stage.opening;

  return {
    still: 12,
    press(x, y, t) {
      if (next) return;
      seed += 13;
      next = field(seed);
      ripple = { x, y, at: t };
    },
    draw(pen, t, p) {
      now.update(t * 0.01);
      const front = next ? (t - ripple.at) * reach * 0.62 : 0;
      if (next) {
        next.update(t * 0.01);
        if (front > reach + 200) {
          now = next;
          next = null;
        }
      }
      const turn = stage.scroll() * 0.0011;
      const ct = Math.cos(turn), st = Math.sin(turn);
      if (opening && t > GATHER[3]) opening = false;
      // How far from the initials the field reaches while the tide is out.
      const tide = opening ? mix(reach, 4, smooth(GATHER[0], GATHER[1], t) * (1 - smooth(GATHER[2], GATHER[3], t))) : reach;

      lists.forEach((marks, colour) => {
        const ink = batch(pen, colour === 0 ? tones.block : colour === 1 ? tones.ground : tones.extra[colour - 2]!);
        for (const m of marks) {
          const life = (m.off + t * m.pace) % 1;
          let size = Math.sin(life * Math.PI) ** 0.7;
          if (opening) size *= (1 - smooth(tide, tide + TIDE, m.home)) * (1 + 0.6 * Math.exp(-(((m.home - tide) / 80) ** 2)));
          if (size < 0.12) continue;

          const gx = Math.max(0, Math.min(cols - 1.01, m.x / CELL)), gy = Math.max(0, Math.min(rows - 1.01, m.y / CELL));
          const ci = Math.floor(gx), ri = Math.floor(gy), fx = gx - ci, fy = gy - ri, i = ri * cols + ci;
          const read = (a: Float32Array) => mix(mix(a[i]!, a[i + 1]!, fx), mix(a[i + cols]!, a[i + cols + 1]!, fx), fy);
          let dx = read(now.dx), dy = read(now.dy);
          if (next) {
            const away = front - Math.hypot(m.x - ripple.x, m.y - ripple.y);
            const k = smooth(0, 150, away);
            dx = mix(dx, read(next.dx), k);
            dy = mix(dy, read(next.dy), k);
            // The ring itself: cuts stand up a little as it passes.
            size *= 1 + 0.8 * Math.exp(-((away / 70) ** 2));
          }
          if (turn) [dx, dy] = [dx * ct - dy * st, dx * st + dy * ct];
          if (p.on > 0.01) {
            const ox = m.x - p.x, oy = m.y - p.y, d2 = ox * ox + oy * oy, d = Math.sqrt(d2) || 1;
            const k = p.on * Math.exp(-d2 / 30000) * 1.6;
            dx -= (oy / d) * k;
            dy += (ox / d) * k;
          }
          const l = Math.hypot(dx, dy) || 1;
          dx /= l;
          dy /= l;
          const along = (life - 0.5) * m.drift;
          cut(pen, m.x + dx * along, m.y + dy * along, dx, dy, m.len * size, m.wide * size, (m.off - 0.5) * 3);
          ink.next();
        }
        ink.done();
      });
    },
  };
};
