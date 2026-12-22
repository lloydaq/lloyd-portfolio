import type { CoverStage } from './cover';
import type { Stage } from './types';

/** Size of one square of the letter map, in px. */
export const LETTER_CELL = 6;

/** Length of a stroke in the "LD" of the opening, in px. */
export const HATCH = 9;

/** Measures the cover's words, so the strokes can part around them. */
export function prepare(stage: Stage, cover: HTMLElement, opening: boolean): CoverStage {
  const canvas = cover.querySelector('canvas')!.getBoundingClientRect();
  const local = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - canvas.left, y: r.top - canvas.top, w: r.width, h: r.height };
  };
  const lines = [...cover.querySelectorAll<HTMLElement>('[data-letters]')];
  const face = lines[0] ? getComputedStyle(lines[0]) : null;
  const name = lines.map(local);
  const right = Math.max(0, ...name.map((b) => b.x + b.w));
  // "LD" forms in the emptiest part: beside the name on wide screens, above it on narrow ones.
  const beside = stage.w - right > stage.w * 0.3;
  const size = beside ? Math.min((stage.w - right) * 0.62, stage.h * 0.5) : Math.min(stage.w * 0.5, stage.h * 0.3);
  const top = Math.min(...name.map((b) => b.y));
  return {
    ...stage,
    clear: [...cover.querySelectorAll('[data-clear]')].map(local),
    letters: face && letterMap(stage, lines, name, face),
    monogram: opening && face ? monogram(face, size) : [],
    mark: beside
      ? { x: right + (stage.w - right - size * 1.5) / 2, y: stage.h * 0.24, size }
      : { x: (stage.w - size * 1.5) / 2, y: Math.max(0, (top - size) / 2), size },
    scroll: () => window.scrollY,
  };
}

function letterMap(stage: Stage, lines: HTMLElement[], boxes: { x: number; y: number; w: number; h: number }[], face: CSSStyleDeclaration) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(stage.w / LETTER_CELL);
  c.height = Math.ceil(stage.h / LETTER_CELL);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = `${face.fontWeight} ${face.fontSize} ${face.fontFamily}`;
  lines.forEach((line, i) => {
    const text = line.textContent ?? '';
    const m = ctx.measureText(text);
    const box = boxes[i]!;
    // An inline box is as tall as the font's own ascent and descent, whatever the line height.
    const baseline = box.y + (box.h * m.fontBoundingBoxAscent) / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
    ctx.setTransform((box.w / m.width) / LETTER_CELL, 0, 0, 1 / LETTER_CELL, box.x / LETTER_CELL, baseline / LETTER_CELL);
    ctx.fillText(text, 0, 0);
  });
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  return Float32Array.from({ length: c.width * c.height }, (_, i) => data[i * 4 + 3]! / 255);
}

/** "LD" hatched like an engraving: one place per stroke, in even rows, in units of its height. */
function monogram(face: CSSStyleDeclaration, height: number): [number, number][] {
  const c = document.createElement('canvas');
  c.width = Math.ceil(height * 1.6);
  c.height = Math.ceil(height);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = `400 ${height}px ${face.fontFamily}`;
  // A little heavier than the type, so its hairlines are wide enough to catch a row.
  ctx.lineWidth = height * 0.018;
  ctx.fillText('LD', 2, height * 0.88);
  ctx.strokeText('LD', 2, height * 0.88);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const row = Math.max(4.5, height / 60);
  const step = HATCH + 2.5;
  const out: [number, number][] = [];
  for (let y = row / 2, r = 0; y < c.height; y += row, r++)
    for (let x = r % 2 ? step / 2 : 0; x < c.width; x += step)
      if (data[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3]! > 128) out.push([x / height, y / height]);
  return out;
}
