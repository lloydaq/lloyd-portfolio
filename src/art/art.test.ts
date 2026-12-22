import { describe, expect, it } from 'vitest';
import { make as campussignal } from './campussignal';
import { make as cover, type CoverStage } from './cover';
import { make as datasentry } from './datasentry';
import { SEEDS } from './engine';
import { make as flowcast } from './flowcast';
import { make as inkshift } from './inkshift';
import { make as scamuraii } from './scamuraii';
import { make as tnd } from './tnd';
import type { ArtId, Make, Pen, Stage } from './types';

const pieces: Record<ArtId, Make> = { cover, tnd, datasentry, flowcast, campussignal, scamuraii, inkshift };
const tones = { ground: '#fff', line: '#000', a: '#111', b: '#222', extra: ['#1', '#2', '#3', '#4', '#5', '#6'] };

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
  const more: Omit<CoverStage, keyof Stage> = { clear: [], letters: null, monogram: [], mark: { x: 0, y: 0, size: 1 }, scroll: () => 0 };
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
  it('leaves the words clear', () => {
    const stage = { ...stageFor('cover'), clear: [{ x: 100, y: 100, w: 300, h: 120 }] } as CoverStage;
    const inside = drawn('cover', 12, stage).filter((l) => {
      const at = /^moveTo\(([\d.-]+),([\d.-]+)\)/.exec(l);
      return at && +at[1]! > 110 && +at[1]! < 390 && +at[2]! > 110 && +at[2]! < 210;
    });
    expect(inside).toEqual([]);
  });
});
