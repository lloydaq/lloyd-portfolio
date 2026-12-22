import { mix, random, TAU } from './noise';
import type { Make } from './types';

interface Room { x: number; y: number; w: number; h: number; tone: number; solid: boolean; dir: number; pace: number }

/**
 * CampusSignal: separate rooms. Everyone in a room circles inside it, in that room's own
 * direction and at its own pace, and nobody ever crosses a wall into the next.
 */
export const make: Make = (stage) => {
  const { w, h, seed, tones, density } = stage;
  const rand = random(seed);
  const unit = Math.min(w, h);
  const gap = unit * 0.026;
  const rooms: Room[] = [];
  const split = (x: number, y: number, rw: number, rh: number, depth: number) => {
    if (depth === 0 || Math.max(rw, rh) < unit * 0.36) {
      const i = rooms.length;
      rooms.push({
        x: x + gap / 2, y: y + gap / 2, w: rw - gap, h: rh - gap,
        tone: i % 3, solid: i % 5 === 1 || i % 5 === 4, dir: i % 2 ? -1 : 1, pace: 0.7 + rand() * 0.6,
      });
      return;
    }
    const k = 0.34 + rand() * 0.32;
    if (rw > rh * 1.05) {
      split(x, y, rw * k, rh, depth - 1);
      split(x + rw * k, y, rw * (1 - k), rh, depth - 1);
    } else {
      split(x, y, rw, rh * k, depth - 1);
      split(x, y + rh * k, rw, rh * (1 - k), depth - 1);
    }
  };
  const m = unit * 0.06;
  split(m, m, w - 2 * m, h - 2 * m, 3);

  const people = rooms.map((room) => {
    const n = Math.round(((room.w * room.h) / (unit * unit)) * 720 * density) + 14;
    return Array.from({ length: n }, () => {
      const ring = Math.sqrt(0.02 + rand() * 0.98);
      return { ring, a: rand() * TAU, v: (0.32 - ring * 0.2) * (0.8 + rand() * 0.4), arc: 0.05 + rand() * 0.22 };
    });
  });

  return {
    still: 2,
    draw(pen, t, p) {
      pen.lineCap = 'round';
      rooms.forEach((room, i) => {
        const colour = [tones.line, tones.a, tones.b][room.tone]!;
        const inside = p.x > room.x && p.x < room.x + room.w && p.y > room.y && p.y < room.y + room.h;
        const lean = inside ? p.on * 0.16 : 0;
        pen.strokeStyle = colour;
        pen.fillStyle = colour;
        pen.lineWidth = Math.max(1.3, unit * 0.0045);
        pen.beginPath();
        pen.rect(room.x, room.y, room.w, room.h);
        if (room.solid) pen.fill();
        else pen.stroke();

        const inset = unit * 0.024;
        const rx = room.w / 2 - inset, ry = room.h / 2 - inset;
        const cx = mix(room.x + room.w / 2, p.x, lean), cy = mix(room.y + room.h / 2, p.y, lean);
        // A rounded-square orbit fills the corners and still never touches the wall.
        const spot = (ring: number, a: number): [number, number] => {
          const c = Math.cos(a), s = Math.sin(a);
          const k = ring * (1 - lean) * Math.pow(c ** 4 + s ** 4, -0.25 * ring);
          return [cx + c * k * rx, cy + s * k * ry];
        };
        pen.strokeStyle = room.solid ? tones.ground : colour;
        pen.lineWidth = Math.max(1.1, unit * 0.0044);
        pen.beginPath();
        for (const q of people[i]!) {
          const a = q.a + t * q.v * room.pace * room.dir;
          pen.moveTo(...spot(q.ring, a));
          pen.lineTo(...spot(q.ring, a + q.arc * 0.5));
          pen.lineTo(...spot(q.ring, a + q.arc));
        }
        pen.stroke();
      });
    },
  };
};
