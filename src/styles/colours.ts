/** For the tests only: reads colours out of global.css and measures contrast the way WCAG does. */
import css from './global.css?raw';

type Colour = [number, number, number, number];

const read = (value: string): Colour => {
  if (value.startsWith('#')) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1) as Colour;
  return value.match(/[\d.]+/g)!.map(Number) as Colour;
};
export const light = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
export const contrast = (a: number[], b: number[]) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

/** Every value a property is given in the blocks whose selector is exactly this, in order. */
const values = (selector: string, name: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1]!.replace(/\/\*[\s\S]*?\*\//g, '').split(',').some((s) => s.trim() === selector))
    .flatMap((m) => [...m[2]!.matchAll(new RegExp(`${name}:\\s*([^;]+);`, 'g'))].map((v) => v[1]!));
export const last = (selector: string, name: string) => {
  const found = values(selector, name).filter((v) => !v.startsWith('var('));
  if (!found.length) throw new Error(`${selector} sets no ${name}`);
  return read(found.at(-1)!);
};
