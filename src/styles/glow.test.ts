import { expect, test } from 'vitest';
import { contrast, last } from './colours';

const DARK = ":root[data-theme='dark']";
const lit = (scope: string) => {
  const [glow, ground] = [last(scope, '--glow'), last(scope, '--ground')];
  return { ground, bright: glow.slice(0, 3).map((v, i) => v * glow[3] + ground[i]! * (1 - glow[3])) };
};

test.each([':root', DARK])('text stays at AA where the light is brightest (%s)', (scope) => {
  for (const name of ['--ink', '--secondary', '--faint', '--accent-text']) {
    expect(contrast(last(scope, name).slice(0, 3), lit(scope).bright), name).toBeGreaterThanOrEqual(4.5);
  }
});

test('the daylight paper turns neither dirty nor pink', () => {
  const { ground, bright } = lit(':root');
  // Dirty: less red than the paper. Pink: green falls away as fast as blue.
  expect(bright[0]).toBeGreaterThanOrEqual(ground[0]);
  expect(ground[1] - bright[1]!).toBeLessThan((ground[2] - bright[2]!) * 0.7);
  // And so faint that the paper is still the same paper.
  expect(contrast(bright, ground)).toBeLessThan(1.1);
});
