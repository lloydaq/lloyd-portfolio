import { describe, expect, it } from 'vitest';

const files = import.meta.glob<string>(['./*.css', '!./tokens.css'], { query: '?raw', import: 'default', eager: true });
const sheets = Object.keys(files);

/** Every declaration in a stylesheet, without comments, @font-face and the printed résumé (set in points). */
function declarations(file: string): { prop: string; value: string }[] {
  const css = files[file]!
    .split('/* ---------- Print and PDF')[0]!
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@font-face\s*\{[^}]*\}/g, '');
  return [...css.matchAll(/(?:^|[{;])\s*([a-z-]+):\s*([^;{}]+)/g)].map((m) => ({ prop: m[1]!, value: m[2]! }));
}

it('reads every stylesheet', () => {
  expect(sheets.length).toBeGreaterThan(5);
  for (const file of sheets) expect(declarations(file).length, file).toBeGreaterThan(10);
});

describe.each(sheets)('%s keeps to the scales in tokens.css', (file) => {
  const all = declarations(file);

  it('spaces with tokens; ems belong to lettering only', () => {
    const off = all.filter(({ prop, value }) => /^(padding|margin|gap|row-gap|column-gap)/.test(prop) && /\d(rem|px)|vw|vh/.test(value.replace(/100vw/g, '')));
    // Two exceptions: CampusSignal's title stands on the wall's own columns, and the cover lies over a screen of the works.
    expect(off.filter(({ value }) => !value.includes('/ 24') && value !== '-100svh')).toEqual([]);
  });

  it('sizes type with tokens', () => {
    // cqi: the pipeline diagram and the lead figure scale with their frame.
    const off = all.filter(({ prop, value }) => /^font(-size)?$/.test(prop) && !/cqi/.test(value) && /\d(rem|px)/.test(value.replace(/clamp\(var[^)]*\)[^;]*/, '')));
    expect(off).toEqual([]);
  });

  it('uses three weights', () => {
    const weights = all.flatMap(({ prop, value }) => (prop === 'font-weight' ? [value] : prop === 'font' ? (value.match(/^\d{3}\b/) ?? []) : []));
    expect(weights.filter((w) => !['400', '600', '900', 'inherit'].includes(w.trim()))).toEqual([]);
  });
});

it('names each print font by the weight in its file', () => {
  const faces = [...files['./resume.css']!.matchAll(/inter-tight-latin-(\d+)-normal[^}]*font-weight: (\d+)/g)];
  expect(faces.length).toBe(4);
  for (const [, file, weight] of faces) expect(weight).toBe(file);
});
