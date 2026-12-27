import { expect, test } from 'vitest';
import { contrast, last } from './colours';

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
