import type { Stage } from './types';

/** Size of one square of the letter maps, in px. */
const CELL = 5;

/** Distances in px, one value per CELL square of the cover. */
export type Map = (x: number, y: number) => number;

export interface CoverStage extends Stage {
  /** From each spot to the nearest letter of the name: 0 inside one. */
  outside: Map;
  /** From each spot inside a letter to its edge: 0 outside. */
  inside: Map;
  /** From each spot to the name's initials, where the opening gathers. */
  home: Map;
  /** Where the block of ink at the foot begins, in px. Below it only the letters are cut. */
  line: number;
  /** How far the page has scrolled, in px. */
  scroll: () => number;
  /** Draw in to the initials and flood back, once. */
  opening: boolean;
}

/** Measures the words on the cover, so the cuts can follow the letters themselves. */
export function prepare(stage: Stage, cover: HTMLElement, opening: boolean): CoverStage {
  const canvas = cover.querySelector('canvas')!.getBoundingClientRect();
  const local = (el: Element | Range) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - canvas.left, y: r.top - canvas.top, w: r.width, h: r.height };
  };
  const words = [...cover.querySelectorAll<HTMLElement>('[data-letters]')];
  const cols = Math.ceil(stage.w / CELL), rows = Math.ceil(stage.h / CELL);

  /** Which squares some of the letters cover, read back from a small drawing of them. */
  const print = (initials: boolean): Uint8Array => {
    const on = new Uint8Array(cols * rows);
    const c = document.createElement('canvas');
    c.width = cols;
    c.height = rows;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return on;
    ctx.scale(1 / CELL, 1 / CELL);
    for (const word of words) {
      const face = getComputedStyle(word), text = word.firstChild as Text;
      ctx.font = `${face.fontWeight} ${face.fontSize} ${face.fontFamily}`;
      const m = ctx.measureText(text.data);
      const range = document.createRange();
      // Letter by letter, so kerning and tracking land where the browser put them.
      for (let i = 0; i < (initials ? 1 : text.length); i++) {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = local(range);
        // An inline box is as tall as the font's ascent and descent, whatever the line height.
        ctx.fillText(text.data[i]!, box.x, box.y + (box.h * m.fontBoundingBoxAscent) / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent));
      }
    }
    const { data } = ctx.getImageData(0, 0, cols, rows);
    for (let i = 0; i < on.length; i++) on[i] = data[i * 4 + 3]! > 110 ? 1 : 0;
    return on;
  };
  const all = print(false);
  return {
    ...stage,
    outside: distances(all, 1, cols, rows),
    inside: distances(all, 0, cols, rows),
    home: distances(print(true), 1, cols, rows),
    line: cover.querySelector('[data-line]')!.getBoundingClientRect().top - canvas.top,
    scroll: () => window.scrollY,
    opening,
  };
}

/** Distance from every square to the nearest one that holds `to`: two chamfer passes. */
function distances(on: Uint8Array, to: 0 | 1, cols: number, rows: number): Map {
  const d = Float32Array.from(on, (v) => (v === to ? 0 : 1e4));
  const relax = (i: number, j: number, step: number) => {
    if (j >= 0 && j < d.length && d[j]! + step < d[i]!) d[i] = d[j]! + step;
  };
  const near = CELL, far = CELL * Math.SQRT2;
  const pass = (from: number, dir: 1 | -1) => {
    for (let n = 0, i = from; n < d.length; n++, i += dir) {
      const c = i % cols, back = dir > 0 ? c > 0 : c < cols - 1, ahead = dir > 0 ? c < cols - 1 : c > 0;
      if (back) relax(i, i - dir, near);
      relax(i, i - dir * cols, near);
      if (back) relax(i, i - dir * (cols + 1), far);
      if (ahead) relax(i, i - dir * (cols - 1), far);
    }
  };
  pass(0, 1);
  pass(d.length - 1, -1);
  const hold = (v: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(v / CELL)));
  return (x, y) => d[hold(y, rows) * cols + hold(x, cols)]!;
}
