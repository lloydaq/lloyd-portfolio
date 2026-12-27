import { describe, expect, it } from 'vitest';
import { make as campussignal } from './campussignal';
import { make as datasentry } from './datasentry';
import { SEEDS } from './engine';
import { make as flowcast } from './flowcast';
import { make as inkshift } from './inkshift';
import { make as scamuraii } from './scamuraii';
import { make as tnd } from './tnd';
import type { ArtId, Make, Pen, Stage } from './types';

const pieces: Record<ArtId, Make> = { tnd, datasentry, flowcast, campussignal, scamuraii, inkshift };
const tones = { ground: '#fff', block: '#000', a: '#111', b: '#222' };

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

const stageFor = (id: ArtId, w = 640, h = 480): Stage => ({ w, h, seed: SEEDS[id], tones, density: 1 });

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
