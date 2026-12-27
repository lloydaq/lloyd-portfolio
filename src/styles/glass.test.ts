import { expect, test } from 'vitest';
import css from './global.css?raw';

type Colour = [number, number, number, number];

const read = (value: string): Colour => {
  if (value.startsWith('#')) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1) as Colour;
  return value.match(/[\d.]+/g)!.map(Number) as Colour;
};
const light = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: number[], b: number[]) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

/** Every value a property is given in the blocks whose selector is exactly this, in order. */
const values = (selector: string, name: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1]!.replace(/\/\*[\s\S]*?\*\//g, '').split(',').some((s) => s.trim() === selector))
    .flatMap((m) => [...m[2]!.matchAll(new RegExp(`${name}:\\s*([^;]+);`, 'g'))].map((v) => v[1]!));
const last = (selector: string, name: string) => {
  const found = values(selector, name).filter((v) => !v.startsWith('var('));
  if (!found.length) throw new Error(`${selector} sets no ${name}`);
  return read(found.at(-1)!);
};

const DARK = ":root[data-theme='dark']";
const OVER = '.glass[data-over-cover]';

test.each([
  ['label by day', last(':root', '--glass-label'), last(':root', '--ink'), '.glass'],
  ['bar by day', last(':root', '--glass-bar'), last(':root', '--ink'), '.glass'],
  ['label by night', last(DARK, '--glass-label'), last(DARK, '--ink'), `${DARK} .glass`],
  ['bar by night', last(DARK, '--glass-bar'), last(DARK, '--ink'), `${DARK} .glass`],
  ['bar over the hero', last(OVER, '--glass-bar'), last(OVER, '--ink'), OVER],
])('text on the %s passes AA over anything from black to white', (_, tint, ink, scope) => {
  expect(tint[3]).toBeLessThan(1);
  const texts = [ink, ...['--secondary', '--faint', '--accent-text'].map((name) => last(scope, name))];
  for (const behind of [0, 255]) {
    const ground = tint.slice(0, 3).map((v) => v * tint[3] + behind * (1 - tint[3]));
    for (const text of texts) expect(contrast(text.slice(0, 3), ground)).toBeGreaterThanOrEqual(4.5);
  }
});
