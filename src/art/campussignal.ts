import { batch, cut, random, TAU } from './cuts';
import type { Make, Pen } from './types';

/**
 * CampusSignal: a plan with its walls inked solid and the rooms cut out of them. Every room
 * keeps its own people, moving in their own way, and nobody ever crosses a wall. A metaphor
 * for colleges that cannot see each other's data.
 */
export const make: Make = ({ w, h, seed, tones, density }) => {
  const rand = random(seed);
  const unit = Math.min(w, h);
  const wall = Math.max(6, unit * 0.026);

  // Halve the plan until the rooms are about the right size, always across the longer side.
  interface Box { x: number; y: number; w: number; h: number }
  const boxes: Box[] = [];
  const split = (b: Box, depth: number) => {
    const long = Math.max(b.w, b.h), small = Math.min(b.w, b.h);
    const enough = unit * (0.34 + rand() * 0.3);
    if (depth > 7 || small < unit * 0.17 || (long < enough && long / small < 2.4)) return void boxes.push(b);
    const k = [0.34, 0.42, 0.58, 0.66][Math.floor(rand() * 4)]!;
    if (b.w > b.h) {
      split({ ...b, w: b.w * k }, depth + 1);
      split({ ...b, x: b.x + b.w * k, w: b.w * (1 - k) }, depth + 1);
    } else {
      split({ ...b, h: b.h * k }, depth + 1);
      split({ ...b, y: b.y + b.h * k, h: b.h * (1 - k) }, depth + 1);
    }
  };
  split({ x: 0, y: 0, w, h }, 0);

  const manners = ['ranks', 'rings', 'files', 'orbit', 'ranks', 'spokes'] as const;
  const rooms = boxes.map((b, i) => {
    const x = b.x + wall / 2, y = b.y + wall / 2, rw = b.w - wall, rh = b.h - wall;
    const a = rw / 2, c = rh / 2, round = Math.min(a, c), lying = a >= c;
    const near = Math.max(a, c) / round;
    // Plain halls, halls with one or two rounded ends, rotundas, and rooms with cut corners.
    const kind = near < 1.25 ? (['rotunda', 'eight', 'hall', 'rotunda'] as const)[i % 4]! : (['apse', 'hall', 'both', 'hall', 'apse'] as const)[i % 5]!;
    const manner = kind === 'rotunda' ? (i % 2 ? 'rings' : 'spokes') : kind === 'eight' ? 'orbit' : manners[i % manners.length]!;
    return {
      x: x + a, y: y + c, a, c, round, lying, kind, manner, dir: i % 2 ? -1 : 1, flip: i % 3 === 0 ? -1 : 1,
      tint: (['ground', 'a', 'ground', 'ground', 'b', 'ground', 'a'] as const)[i % 7]!, pace: 0.6 + rand() * 0.7, seed: rand() * 100,
    };
  });
  type Room = (typeof rooms)[number];

  /** Whether a point, from the middle of a room, is on its floor and `off` away from the wall. */
  const onFloor = (r: Room, x: number, y: number, off: number) => {
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax > r.a - off || ay > r.c - off) return false;
    if (r.kind === 'rotunda') return (x / (r.a - off)) ** 2 + (y / (r.c - off)) ** 2 < 1;
    if (r.kind === 'eight') return r.a - ax + (r.c - ay) > r.round * 0.56 + off * 1.4;
    if (r.kind === 'hall') return true;
    const along = (r.lying ? x : y) * r.flip, side = r.lying ? y : x;
    const start = Math.max(r.a, r.c) - r.round;
    const past = r.kind === 'both' ? Math.abs(along) - start : along - start;
    return past <= 0 || Math.hypot(past, side) < r.round - off;
  };
  const outline = (pen: Pen, r: Room) => {
    const { x, y, a, c } = r;
    const go = (pts: (readonly [number, number])[]) => {
      pts.forEach(([u, v], i) => (i ? pen.lineTo(x + u, y + v) : pen.moveTo(x + u, y + v)));
      pen.closePath();
    };
    if (r.kind === 'rotunda') return go(Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * TAU) * a, Math.sin((i / 72) * TAU) * c]));
    if (r.kind === 'hall') return go([[-a, -c], [a, -c], [a, c], [-a, c]]);
    if (r.kind === 'eight') {
      const k = r.round * 0.56;
      return go([[-a + k, -c], [a - k, -c], [a, -c + k], [a, c - k], [a - k, c], [-a + k, c], [-a, c - k], [-a, -c + k]]);
    }
    const long = Math.max(a, c), start = long - r.round;
    const end = (s: 1 | -1) => Array.from({ length: 25 }, (_, i) => {
      const q = -Math.PI / 2 + (i / 24) * Math.PI;
      return [s * (start + Math.cos(q) * r.round), s * Math.sin(q) * r.round] as const;
    });
    const flat = [[-long, r.round], [-long, -r.round]] as const;
    const pts = [...end(1), ...(r.kind === 'both' ? end(-1) : flat)];
    go(pts.map(([u, v]) => (r.lying ? [u * r.flip, v] : [v, u * r.flip])));
  };

  const size = unit * 0.031;
  const gap = (unit * 0.029) / Math.sqrt(density);
  return {
    still: 5,
    draw(pen, t, p) {
      pen.fillStyle = tones.block;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(w, 0);
      pen.lineTo(w, h);
      pen.lineTo(0, h);
      pen.closePath();
      pen.fill();
      for (const tint of ['ground', 'a', 'b'] as const) {
        pen.fillStyle = tones[tint];
        pen.beginPath();
        for (const r of rooms) if (r.tint === tint) outline(pen, r);
        pen.fill();
      }

      const ink = batch(pen, tones.block);
      for (const r of rooms) {
        const inside = p.on > 0.01 && onFloor(r, p.x - r.x, p.y - r.y, 0);
        // The room under the pointer hurries; its neighbours do not notice.
        const go = t * r.pace * r.dir * 0.5 + (inside ? Math.sin(t * 5) * 0.12 * p.on : 0);
        const person = (x: number, y: number, dx: number, dy: number, k = 1) => {
          if (!onFloor(r, x, y, size * 0.62)) return;
          cut(pen, r.x + x, r.y + y, dx, dy, size * k, size * 0.3);
          ink.next();
        };
        if (r.manner === 'ranks' || r.manner === 'files') {
          const lying = r.manner === 'ranks';
          const long = lying ? r.a : r.c, side = lying ? r.c : r.a;
          const step = gap * 1.7;
          const n = Math.floor(side / gap), m = Math.ceil(long / step) + 1;
          for (let j = -n; j <= n; j++)
            for (let i = -m; i <= m; i++) {
              // Every other rank walks the other way.
              const way = j % 2 ? 1 : -1;
              const u = (i + (j % 2 ? 0.5 : 0)) * step + ((((go * way * unit * 0.05) % step) + step) % step);
              const v = j * gap + Math.sin(u / (unit * 0.09) + r.seed) * gap * 0.35;
              if (lying) person(u, v, 1, 0);
              else person(v, u, 0, 1);
            }
        } else {
          const most = Math.max(r.a, r.c);
          for (let ring = 1; ring * gap * 1.15 < most * 1.45; ring++) {
            const f = ring * gap * 1.15;
            const count = Math.max(5, Math.floor((TAU * f) / (gap * (r.manner === 'spokes' ? 1.15 : 1.7))));
            const way = r.manner === 'orbit' && ring % 2 ? -1 : 1;
            for (let i = 0; i < count; i++) {
              const q = (i / count) * TAU + ring * 0.6 + (go * way * unit * 0.055) / f;
              const x = Math.cos(q) * f * (r.kind === 'rotunda' ? r.a / r.round : 1), y = Math.sin(q) * f * (r.kind === 'rotunda' ? r.c / r.round : 1);
              if (r.manner === 'spokes') person(x, y, Math.cos(q + 0.5), Math.sin(q + 0.5));
              else person(x, y, -Math.sin(q), Math.cos(q));
            }
          }
        }
      }
      ink.done();
    },
  };
};
