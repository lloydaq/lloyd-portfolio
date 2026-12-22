import { HATCH, LETTER_CELL } from './coverStage';
import { mix, noise2, random, smooth } from './noise';
import type { Make, Piece, Stage } from './types';

export { prepare } from './coverStage';

export interface CoverStage extends Stage {
  /** Boxes the strokes keep clear of: the small print on the cover. */
  clear: { x: number; y: number; w: number; h: number }[];
  /** 1 where the name's letters are, 0 elsewhere, one value per LETTER_CELL square. */
  letters: Float32Array | null;
  /** Points inside the "LD" monogram, 0..1 in its own box; empty for no opening gather. */
  monogram: [number, number][];
  /** Where the monogram forms, in px. */
  mark: { x: number; y: number; size: number };
  /** How far the page has scrolled, in px. */
  scroll: () => number;
}

const CELL = 34;
/** Direction of the hatching, a little off the horizontal. */
const HATCH_X = Math.cos(-0.3);
const HATCH_Y = Math.sin(-0.3);
const FIELD = 1 / 520;
/** How closely the strokes come to the letters, in px. */
const CLEAR = 26;
/** The opening: strokes gather, hold, and let go (seconds). */
const GATHER = [0.15, 1.05, 1.75, 2.9] as const;

/**
 * The cover: thousands of short ink strokes lying along a curl-noise field, most of them
 * ink, a few in the six projects' colours.
 */
export const make: Make = (base) => {
  const stage = base as CoverStage;
  const { w, h, tones, density } = stage;
  const rand = random(stage.seed);
  // Small screens get finer strokes, so the field still reads as a field.
  const fine = w < 700 ? 0.72 : 1;
  const gap = (fine < 1 ? 9.4 : 14.5) / Math.sqrt(density);
  const cols = Math.ceil(w / CELL) + 2;
  const rows = Math.ceil(h / CELL) + 2;

  /** Flow direction on a coarse grid: the curl of a noise field, so it never converges. */
  const field = (seed: number) => {
    const n = noise2(seed);
    const potential = (x: number, y: number, t: number) => n(x * FIELD + t, y * FIELD) + 0.42 * n(x * FIELD * 2.3, y * FIELD * 2.3 + 40 + t);
    const dx = new Float32Array(cols * rows);
    const dy = new Float32Array(cols * rows);
    return {
      dx, dy,
      update(t: number) {
        for (let r = 0, i = 0; r < rows; r++)
          for (let c = 0; c < cols; c++, i++) {
            const x = c * CELL, y = r * CELL;
            const e = 9;
            const vx = potential(x, y + e, t) - potential(x, y - e, t);
            const vy = potential(x - e, y, t) - potential(x + e, y, t);
            const l = Math.hypot(vx, vy) || 1;
            dx[i] = vx / l;
            dy[i] = vy / l;
          }
      },
    };
  };

  // How far each spot is from the nearest letter, in px (two chamfer passes).
  const lc = Math.ceil(w / LETTER_CELL), lr = Math.ceil(h / LETTER_CELL);
  const away = new Float32Array(lc * lr).fill(1e4);
  if (stage.letters) {
    for (let i = 0; i < away.length; i++) if (stage.letters[i]! > 0.4) away[i] = 0;
    const relax = (i: number, j: number, d: number) => {
      if (j >= 0 && j < away.length && away[j]! + d < away[i]!) away[i] = away[j]! + d;
    };
    const a = LETTER_CELL, d = LETTER_CELL * 1.414;
    for (let i = 0; i < away.length; i++) {
      const c = i % lc;
      if (c) relax(i, i - 1, a);
      relax(i, i - lc, a);
      if (c) relax(i, i - lc - 1, d);
      if (c < lc - 1) relax(i, i - lc + 1, d);
    }
    for (let i = away.length - 1; i >= 0; i--) {
      const c = i % lc;
      if (c < lc - 1) relax(i, i + 1, a);
      relax(i, i + lc, a);
      if (c < lc - 1) relax(i, i + lc + 1, d);
      if (c) relax(i, i + lc - 1, d);
    }
  }

  /** 0 on the words, rising to full strength a little way outside them. */
  const shade = (x: number, y: number) => {
    const at = Math.min(lr - 1, Math.max(0, Math.floor(y / LETTER_CELL))) * lc + Math.min(lc - 1, Math.max(0, Math.floor(x / LETTER_CELL)));
    let k = smooth(CLEAR * 0.45, CLEAR * 1.7, away[at]!);
    for (const b of stage.clear) {
      const ax = Math.max(b.x - x, 0, x - b.x - b.w);
      const ay = Math.max(b.y - y, 0, y - b.y - b.h);
      k = Math.min(k, smooth(CLEAR * 0.5, CLEAR * 2.2, Math.hypot(ax, ay)));
    }
    return k;
  };

  const strokes: { x: number; y: number; off: number; pace: number; len: number; k: number; group: number; goal: number }[] = [];
  const groups = 3 + tones.extra.length;
  for (let y = -gap; y < h + gap; y += gap)
    for (let x = -gap; x < w + gap; x += gap) {
      const px = x + (rand() - 0.5) * gap * 1.5;
      const py = y + (rand() - 0.5) * gap * 1.5;
      const colour = rand() < 0.085 ? 3 + Math.floor(rand() * tones.extra.length) : Math.floor(rand() ** 1.4 * 3);
      strokes.push({
        x: px, y: py, off: rand(), pace: 0.035 + rand() * 0.05,
        len: (8 + rand() ** 2 * 22) * fine, k: shade(px, py), group: colour,
        goal: -1,
      });
    }
  // One stroke for each place in the "LD", from anywhere in the field.
  stage.monogram.forEach((_, place) => {
    const from = Math.floor(rand() * strokes.length);
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[(from + i) % strokes.length]!;
      if (s.goal < 0) return void (s.goal = place);
    }
  });
  const byGroup = Array.from({ length: groups }, (_, g) => strokes.filter((s) => s.group === g));

  let now = field(stage.seed + 7);
  let next: ReturnType<typeof field> | null = null;
  let ripple = { x: 0, y: 0, at: 0 };
  let reseed = stage.seed + 7;

  const piece: Piece & { opening: boolean } = {
    still: 12,
    opening: stage.monogram.length > 0,
    press(x, y, t) {
      if (next) return;
      reseed += 13;
      next = field(reseed);
      ripple = { x, y, at: t };
    },
    draw(pen, t, p) {
      const drift = t * 0.012;
      now.update(drift);
      const front = next ? (t - ripple.at) * Math.hypot(w, h) * 0.62 : 0;
      if (next) {
        next.update(drift);
        if (front > Math.hypot(w, h) + 200) {
          now = next;
          next = null;
        }
      }
      const turn = stage.scroll() * 0.0011;
      const ct = Math.cos(turn), st = Math.sin(turn);
      const g = piece.opening ? smooth(GATHER[0], GATHER[1], t) * (1 - smooth(GATHER[2], GATHER[3], t)) : 0;
      if (piece.opening && t > GATHER[3]) piece.opening = false;
      const { mark, monogram } = stage;
      const colours = [tones.line, tones.line, tones.a, ...tones.extra];
      const widths = [1.25, 1.9, 1.25, 2.1].map((v) => v * (fine < 1 ? 0.85 : 1));

      // At this size nobody can see a round end, and a square one costs half as much.
      pen.lineCap = fine < 1 ? 'butt' : 'round';
      byGroup.forEach((group, gi) => {
        pen.strokeStyle = colours[gi]!;
        pen.lineWidth = widths[Math.min(gi, 3)]!;
        pen.beginPath();
        for (const s of group) {
          const gather = s.goal >= 0 ? g : 0;
          if (s.k < 0.03 && gather < 0.02) continue;
          const life = (s.off + t * s.pace) % 1;
          const swell = Math.sin(life * Math.PI);
          let len = s.len * swell * s.k;

          const gx = Math.max(0, Math.min(cols - 2, s.x / CELL)), gy = Math.max(0, Math.min(rows - 2, s.y / CELL));
          const ci = Math.floor(gx), ri = Math.floor(gy);
          const fx = gx - ci, fy = gy - ri;
          const i = ri * cols + ci;
          const read = (a: Float32Array) =>
            mix(mix(a[i]!, a[i + 1]!, fx), mix(a[i + cols]!, a[i + cols + 1]!, fx), fy);
          let dx = read(now.dx), dy = read(now.dy);
          if (next) {
            const d = Math.hypot(s.x - ripple.x, s.y - ripple.y);
            const k = smooth(0, 150, front - d);
            dx = mix(dx, read(next.dx), k);
            dy = mix(dy, read(next.dy), k);
            // The ring itself: strokes stand up a little as it passes.
            const crest = Math.exp(-(((front - d) / 70) ** 2));
            len *= 1 + crest * 0.8;
          }
          if (turn) [dx, dy] = [dx * ct - dy * st, dx * st + dy * ct];
          if (p.on > 0.01) {
            const ox = s.x - p.x, oy = s.y - p.y;
            const d2 = ox * ox + oy * oy;
            const k = p.on * Math.exp(-d2 / 26000) * 1.5;
            const d = Math.sqrt(d2) || 1;
            dx += (-oy / d) * k;
            dy += (ox / d) * k;
          }
          const l = Math.hypot(dx, dy) || 1;
          dx /= l;
          dy /= l;
          let x = s.x + dx * (life - 0.5) * 34;
          let y = s.y + dy * (life - 0.5) * 34;
          if (gather > 0) {
            const m = monogram[s.goal]!;
            x = mix(x, mark.x + m[0] * mark.size, gather);
            y = mix(y, mark.y + m[1] * mark.size, gather);
            len = mix(len, HATCH, gather);
            dx = mix(dx, HATCH_X, gather);
            dy = mix(dy, HATCH_Y, gather);
          } else if (g > 0 && s.x > mark.x - 40 && s.x < mark.x + mark.size * 1.6 && s.y < mark.y + mark.size + 30 && s.y > mark.y - 30) {
            // The paper behind the letters clears while they stand.
            len *= 1 - g;
          }
          // Shorter than this is a speck of dust, not a stroke.
          if (len < 2.6) continue;
          // A slight bow, so strokes read as drawn by hand and not as ruled ticks.
          const bow = len * 0.12 * (s.off - 0.5);
          pen.moveTo(x - dx * len * 0.5, y - dy * len * 0.5);
          pen.quadraticCurveTo(x - dy * bow, y + dx * bow, x + dx * len * 0.5, y + dy * len * 0.5);
        }
        pen.stroke();
      });
    },
  };
  return piece;
};
