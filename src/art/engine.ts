import { onMotionChange, prefersReducedMotion } from '../components/motionPref';
import type { ArtId, Make, Piece, Pointer, Stage, Tones } from './types';

/**
 * Runs one artwork on one canvas.
 *
 * - The first frame is a complete picture, and so is every other: a piece is a function of
 *   time, so a still, a poster and a paused animation all look finished.
 * - It animates only while it is on screen, the tab is visible and motion is welcome, at no
 *   more than 45 frames a second and a resolution capped for the device.
 * - Colours are read from CSS and repainted at once when the theme changes, before the ink
 *   bleed takes its picture of the new page.
 */

/** 45 frames a second at most, 30 on small screens, fewer on a machine that cannot keep up. */
const frameFor = (width: number) => 1000 / (width < 700 ? 30 : 45);
const SLOWEST_MS = 1000 / 15;
/** The art holds still this long after a press, so that the press is answered first. */
const PRESS_MS = 300;

interface ArtModule {
  make: Make;
  /** Adds what a piece needs from the page (the cover's letters). */
  prepare?: (stage: Stage, surface: HTMLElement, opening: boolean) => Stage;
}

const pieces: Record<ArtId, () => Promise<ArtModule>> = {
  cover: () => import('./cover'),
  tnd: () => import('./tnd'),
  datasentry: () => import('./datasentry'),
  flowcast: () => import('./flowcast'),
  campussignal: () => import('./campussignal'),
  scamuraii: () => import('./scamuraii'),
  inkshift: () => import('./inkshift'),
};

/** Each work's seed, so it is the same picture on every visit and in its poster. */
export const SEEDS: Record<ArtId, number> = {
  cover: 2028,
  tnd: 11,
  datasentry: 20,
  flowcast: 207,
  campussignal: 41,
  scamuraii: 8,
  inkshift: 30,
};

function readTones(el: Element): Tones {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    ground: v('--art-ground'),
    block: v('--art-block'),
    a: v('--art-a'),
    b: v('--art-b'),
    extra: [1, 2, 3, 4, 5, 6].map((n) => v(`--art-extra-${n}`)).filter(Boolean),
  };
}

/** Phones and small machines draw fewer marks. */
function densityFor(width: number): number {
  const cores = navigator.hardwareConcurrency || 4;
  return (width < 700 ? 0.62 : 1) * (cores <= 4 ? 0.8 : 1);
}

/** Fired by the Konami code: every work on screen hurries for a moment. */
const RUSH_EVENT = 'art:rush';
const RUSH_MS = 2600;

/** Starts an artwork; resolves to its clean-up, or null where canvas is not available. */
export async function hang(canvas: HTMLCanvasElement, id: ArtId): Promise<(() => void) | null> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const { make, prepare } = await pieces[id]();
  // The words sit over some works, so the whole frame listens, not just the canvas.
  const surface = canvas.closest<HTMLElement>('[data-art-surface]') ?? canvas.parentElement ?? canvas;

  let piece: Piece | null = null;
  let stage: Stage | null = null;
  let scale = 1;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let frame = 0;
  let late = 0;
  let seen = false;
  const pointer: Pointer = { x: 0, y: 0, on: 0 };
  let over = false;
  let rushUntil = 0;
  let holdUntil = 0;

  const paint = () => {
    if (!piece || !stage) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, stage.w, stage.h);
    piece.draw(ctx, clock, pointer);
  };

  const build = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (stage && stage.w === w && stage.h === h)) return;
    scale = Math.min(window.devicePixelRatio || 1, w < 700 || w * h > 700_000 ? 1.5 : 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const first = !stage;
    frame ||= frameFor(w);
    stage = { w, h, seed: SEEDS[id], tones: readTones(canvas), density: densityFor(w) };
    // The opening is for arrivals at the top of the page, once.
    const opening = first && !prefersReducedMotion() && window.scrollY < 80 && !window.location.hash;
    if (prepare) stage = prepare(stage, surface, opening);
    piece = make(stage);
    if (first && !(prepare && opening)) clock = piece.still;
    if (prefersReducedMotion()) clock = Math.max(clock, piece.still);
    paint();
    canvas.parentElement!.dataset.hung = 'true';
    // The cover's poster lies with the name, not beside the canvas.
    if (id === 'cover') surface.dataset.hung = 'true';
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now < holdUntil) {
      last = now;
      return;
    }
    const dt = now - last;
    if (dt < frame - 2) return;
    last = now;
    // Frames that keep arriving late mean the page needs the time more than the art does.
    late = dt > frame * 1.9 ? late + 1 : Math.max(0, late - 0.25);
    if (late > 12 && frame < SLOWEST_MS) {
      frame = Math.min(SLOWEST_MS, frame * 1.4);
      late = 0;
    }
    const rush = now < rushUntil ? 1 + 6 * Math.sin(((rushUntil - now) / RUSH_MS) * Math.PI) : 1;
    clock += (Math.min(dt, 80) / 1000) * rush;
    pointer.on += ((over ? 1 : 0) - pointer.on) * 0.1;
    paint();
  };

  const sync = () => {
    const go = seen && !document.hidden && !prefersReducedMotion();
    if (go && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!go && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    canvas.dataset.running = String(go);
    if (!go && prefersReducedMotion() && piece) {
      // One finished frame, with no trace of the pointer.
      clock = Math.max(clock, piece.still);
      pointer.on = 0;
      paint();
    }
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    over = true;
  };
  const onLeave = () => {
    over = false;
  };
  const onPress = (event: MouseEvent) => {
    if (prefersReducedMotion() || (event.target as Element).closest('a, button')) return;
    const box = canvas.getBoundingClientRect();
    piece?.press?.(event.clientX - box.left, event.clientY - box.top, clock);
  };

  const onHold = () => {
    holdUntil = performance.now() + PRESS_MS;
  };

  const onRush = () => {
    rushUntil = performance.now() + RUSH_MS;
    if (stage) piece?.press?.(stage.w / 2, stage.h / 2, clock);
  };

  const watch = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    sync();
  });
  const resize = new ResizeObserver(build);
  const theme = new MutationObserver(() => {
    if (!stage) return;
    Object.assign(stage.tones, readTones(canvas));
    paint();
  });

  build();
  watch.observe(canvas);
  resize.observe(canvas);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', sync);
  const offMotion = onMotionChange(sync);
  surface.addEventListener('pointermove', onMove, { passive: true });
  surface.addEventListener('pointerleave', onLeave);
  surface.addEventListener('click', onPress);
  window.addEventListener(RUSH_EVENT, onRush);
  window.addEventListener('pointerdown', onHold, { capture: true, passive: true });

  return () => {
    cancelAnimationFrame(raf);
    watch.disconnect();
    resize.disconnect();
    theme.disconnect();
    document.removeEventListener('visibilitychange', sync);
    offMotion();
    surface.removeEventListener('pointermove', onMove);
    surface.removeEventListener('pointerleave', onLeave);
    surface.removeEventListener('click', onPress);
    window.removeEventListener(RUSH_EVENT, onRush);
    window.removeEventListener('pointerdown', onHold, { capture: true });
  };
}
