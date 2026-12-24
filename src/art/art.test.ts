import { describe, expect, it } from 'vitest';
import { make as campussignal } from './campussignal';
import { make as cover } from './cover';
import type { CoverStage } from './coverStage';
import { make as datasentry } from './datasentry';
import { SEEDS } from './engine';
import { make as flowcast } from './flowcast';
import { make as inkshift } from './inkshift';
import { make as scamuraii } from './scamuraii';
import { make as tnd } from './tnd';
import type { ArtId, Make, Pen, Stage } from './types';

const pieces: Record<ArtId, Make> = { cover, tnd, datasentry, flowcast, campussignal, scamuraii, inkshift };
const tones = { ground: '#fff', block: '#000', a: '#111', b: '#222', extra: ['#1', '#2', '#3', '#4', '#5', '#6'] };

/** A pen that writes down everything it is asked to draw. */
function recorder() {
  const log: string[] = [];
  const pen = new Proxy({} as Record<string, unknown>, {
    get: (_, key) => (...args: unknown[]) => void log.push(`${String(key)}(${args.join()})`),
    set: (_, key, value) => {
      log.push(`${String(key)}=${String(value)}`);
      return true;
    },
  }) as unknown as Pen;
  return { pen, log };
}

const stageFor = (id: ArtId, w = 640, h = 480): Stage => {
  const stage: Stage = { w, h, seed: SEEDS[id], tones, density: 1 };
  const more: Omit<CoverStage, keyof Stage> = {
    outside: () => 1e4,
    inside: () => 0,
    home: (x, y) => Math.hypot(x, y),
    line: h * 0.8,
    scroll: () => 0,
    opening: false,
  };
  return id === 'cover' ? { ...stage, ...more } : stage;
};

const drawn = (id: ArtId, t: number, stage = stageFor(id)) => {
  const { pen, log } = recorder();
  pieces[id](stage).draw(pen, t, { x: 0, y: 0, on: 0 });
  return log;
};

describe.each(Object.keys(pieces) as ArtId[])('%s', (id) => {
  const still = pieces[id](stageFor(id)).still;

  it('is the same picture every time for the same moment', () => {
    expect(drawn(id, still)).toEqual(drawn(id, still));
  });

  it('is a full picture at its still, and moves', () => {
    expect(drawn(id, still).length).toBeGreaterThan(100);
    expect(drawn(id, still + 1)).not.toEqual(drawn(id, still));
  });

  it('never draws a number the canvas cannot take, at any size', () => {
    for (const [w, h] of [[320, 240], [1900, 900]] as const)
      for (const t of [0, still, 90]) expect(drawn(id, t, stageFor(id, w, h)).join('\n')).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('cover', () => {
  /** Where each cut starts, with the colour it is filled in. */
  const cuts = (stage: CoverStage, t = 12) => {
    let colour = '';
    return drawn('cover', t, stage).flatMap((l) => {
      if (l.startsWith('fillStyle=')) colour = l.slice(10);
      const at = /^moveTo\(([\d.-]+),([\d.-]+)\)/.exec(l);
      return at ? [{ x: +at[1]!, y: +at[2]!, colour }] : [];
    });
  };
  const base = stageFor('cover') as CoverStage;

  it('leaves the block of ink at the foot, with its small print, uncut', () => {
    expect(cuts(base).filter((c) => c.y > base.line + 4)).toEqual([]);
  });

  it('cuts paper inside the letters and ink outside them, and turns over below the line', () => {
    const letter = (x: number) => x > 200 && x < 400;
    const stage: CoverStage = {
      ...base,
      outside: (x) => (letter(x) ? 0 : Math.min(Math.abs(x - 200), Math.abs(x - 400))),
      inside: (x) => (letter(x) ? Math.min(x - 200, 400 - x) : 0),
    };
    const own = cuts(stage).filter((c) => !c.colour.match(/^#\d$/) && c.x > 0 && Math.abs(c.y - stage.line) > 25);
    for (const c of own.filter((c) => c.x > 230 && c.x < 370)) expect(c.colour).toBe(c.y < stage.line ? tones.ground : tones.block);
    for (const c of own.filter((c) => c.x < 170 || c.x > 430)) expect(c.colour).toBe(tones.block);
  });

  it('opens by drawing in to the initials and flooding back', () => {
    const stage = { ...base, opening: true };
    const count = (t: number) => cuts(stage, t).length;
    expect(count(1.4)).toBeLessThan(count(0) / 10);
    expect(count(4)).toBeGreaterThan(count(1.4) * 10);
  });
});
