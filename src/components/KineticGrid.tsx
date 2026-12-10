import { useEffect, useRef } from 'react';
import { onMotionChange, prefersReducedMotion } from './motionPref';
import { INK_SPLASH_EVENT, InkLayer } from './inkTrail';

interface Point {
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  born: number;
}

type RGB = [number, number, number];

/** Pressing on any of these is reading or using the page, not drawing on it. */
const NOT_BACKGROUND =
  'a,button,input,textarea,select,summary,label,details,dialog,img,picture,svg,p,h1,h2,h3,h4,h5,li,dt,dd,td,th,code,pre,figcaption,blockquote,span,kbd,.site-header,[role="button"],[contenteditable]';

function isBackground(target: EventTarget | null): boolean {
  return target instanceof Element && !target.closest(NOT_BACKGROUND);
}

interface GridNode {
  pt: Point;
  proximity: number;
}

const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const LERP_SPEED = 0.08;
const NODE_BASE_RADIUS = 1.8;
const NODE_ACTIVE_RADIUS = 3.2;
const OFFSCREEN = -9999;
const TAU = Math.PI * 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a.toFixed(3)})`;

function mix(base: RGB, baseAlpha: number, active: RGB, activeAlpha: number, t: number) {
  return rgba(
    [
      Math.round(lerp(base[0], active[0], t)),
      Math.round(lerp(base[1], active[1], t)),
      Math.round(lerp(base[2], active[2], t)),
    ],
    lerp(baseAlpha, activeAlpha, t),
  );
}

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Displaces one grid intersection away from the cursor and along any passing ripple. */
function warp(
  gx: number,
  gy: number,
  col: number,
  row: number,
  cols: number,
  rows: number,
  mouse: Point,
  ripples: Ripple[],
): GridNode {
  // Boundary rows and columns stay pinned so the grid never tears from the edge.
  const edgeMargin = 1.5;
  const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1);
  const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1);
  const pin = colPin * colPin * rowPin * rowPin;

  const dx = gx - mouse.x;
  const dy = gy - mouse.y;
  const dist = Math.hypot(dx, dy);
  const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pin;

  let rx = 0;
  let ry = 0;
  for (const r of ripples) {
    const rdx = gx - r.x;
    const rdy = gy - r.y;
    const diff = Math.hypot(rdx, rdy) - r.radius;
    const waveWidth = 55;
    if (Math.abs(diff) < waveWidth) {
      const strength = (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * pin;
      const angle = Math.atan2(rdy, rdx);
      const sign = diff < 0 ? 1 : -1;
      rx += Math.cos(angle) * strength * sign;
      ry += Math.sin(angle) * strength * sign;
    }
  }

  if (dist < INFLUENCE_RADIUS && dist > 0 && pin > 0) {
    const t = dist / INFLUENCE_RADIUS;
    const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60);
    const amount = eased * MAX_WARP * pin;
    const angle = Math.atan2(dy, dx);
    return {
      pt: { x: gx - Math.cos(angle) * amount + rx, y: gy - Math.sin(angle) * amount + ry },
      proximity,
    };
  }
  return { pt: { x: gx + rx, y: gy + ry }, proximity };
}

/**
 * Page background: a hairline grid that bends away from the pointer and ripples on click.
 * Colours come from the theme tokens; with reduced motion it is drawn once and stays still.
 * The loop runs only while the grid is moving.
 */
export function KineticGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = { get matches() { return prefersReducedMotion(); } };
    const mouse: Point = { x: OFFSCREEN, y: OFFSCREEN };
    const target: Point = { x: OFFSCREEN, y: OFFSCREEN };
    const ripples: Ripple[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let ink: RGB = [237, 230, 218];
    let accent: RGB = [224, 168, 79];
    let groundTop: RGB = [11, 13, 18];
    let groundBottom: RGB = [11, 13, 18];
    /** Page colour at a height on screen: the sky gradient in light, flat ink in dark. */
    const groundAt = (y: number): RGB => {
      const t = Math.min(1, Math.max(0, y / Math.max(1, h)));
      return [0, 1, 2].map((i) => Math.round(lerp(groundTop[i]!, groundBottom[i]!, t))) as RGB;
    };
    const inkLayer = new InkLayer();
    const root = document.documentElement;
    /** Set when a drag drew ink, so the click that ends it does not also ripple. */
    let drew = false;
    // Resting strength of the grid (the lit part near the pointer is unaffected), per theme
    // from CSS, and how calm it gets once the reader has scrolled past the hero.
    let lineAlpha = 0.07;
    let nodeAlpha = 0.12;
    let calmFloor = 0.4;
    let calm = 1;
    const calmFor = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / Math.max(1, h * 1.1)));
      return 1 - (1 - calmFloor) * smoothstep(t);
    };

    const readColours = () => {
      const style = getComputedStyle(document.documentElement);
      ink = hexToRgb(style.getPropertyValue('--ink'));
      accent = hexToRgb(style.getPropertyValue('--accent'));
      groundTop = hexToRgb(style.getPropertyValue('--ground-top'));
      groundBottom = hexToRgb(style.getPropertyValue('--ground-bottom'));
      const num = (name: string, fallback: number) => {
        const v = parseFloat(style.getPropertyValue(name));
        return Number.isFinite(v) ? v : fallback;
      };
      lineAlpha = num('--grid-line', 0.07);
      nodeAlpha = num('--grid-node', 0.12);
      calmFloor = num('--grid-calm', 0.4);
      calm = calmFor();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      // Ink first, so the grid prints over it.
      inkLayer.update(now);
      inkLayer.draw(ctx, now, accent, groundAt);

      const line = lineAlpha * calm;
      const node = nodeAlpha * calm;

      for (const r of ripples) {
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * 400);
        r.opacity = Math.max(0, 1 - age * 1.2);
      }
      ripples.splice(0, ripples.length, ...ripples.filter((r) => r.opacity > 0));

      const cols = Math.max(2, Math.ceil(w / CELL_SIZE)) + 1;
      const rows = Math.max(2, Math.ceil(h / CELL_SIZE)) + 1;
      const cellW = w / (cols - 1);
      const cellH = h / (rows - 1);
      const grid: GridNode[][] = [];
      for (let row = 0; row < rows; row++) {
        const line: GridNode[] = [];
        for (let col = 0; col < cols; col++) {
          line.push(warp(col * cellW, row * cellH, col, row, cols, rows, mouse, ripples));
        }
        grid.push(line);
      }

      // Resting segments share one path; only those near the pointer get their own stroke.
      const lit: [Point, Point, number][] = [];
      ctx.beginPath();
      const segment = (a: GridNode, b: GridNode) => {
        const t = smoothstep((a.proximity + b.proximity) / 2);
        if (t > 0.001) {
          lit.push([a.pt, b.pt, t]);
        } else {
          ctx.moveTo(a.pt.x, a.pt.y);
          ctx.lineTo(b.pt.x, b.pt.y);
        }
      };
      grid.forEach((line, row) => {
        const above = grid[row - 1];
        line.forEach((node, col) => {
          const left = line[col - 1];
          const up = above?.[col];
          if (left) segment(left, node);
          if (up) segment(up, node);
        });
      });
      ctx.lineCap = 'butt';
      ctx.strokeStyle = rgba(ink, line);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      for (const [a, b, t] of lit) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = mix(ink, line, accent, 0.9, t);
        ctx.lineWidth = lerp(0.8, 1.5, t);
        ctx.stroke();
      }

      ctx.fillStyle = rgba(ink, node);
      ctx.beginPath();
      const litNodes: [Point, number][] = [];
      for (const { pt: p, proximity } of grid.flat()) {
        const t = smoothstep(proximity);
        if (t > 0.001) {
          litNodes.push([p, t]);
        } else {
          ctx.moveTo(p.x + NODE_BASE_RADIUS, p.y);
          ctx.arc(p.x, p.y, NODE_BASE_RADIUS, 0, TAU);
        }
      }
      ctx.fill();
      for (const [p, t] of litNodes) {
        const r = lerp(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t);
        if (t > 0.3) {
          const glowR = r + lerp(0, 6, (t - 0.3) / 0.7);
          const glow = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
          glow.addColorStop(0, rgba(accent, t * 0.3));
          glow.addColorStop(1, rgba(accent, 0));
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowR, 0, TAU);
          ctx.fillStyle = glow;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fillStyle = mix(ink, node, accent, 1, t);
        ctx.fill();
      }

      ctx.lineWidth = 1.5;
      for (const r of ripples) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, TAU);
        ctx.strokeStyle = rgba(accent, r.opacity * 0.28);
        ctx.stroke();
      }
    };

    const moving = () =>
      inkLayer.active() ||
      ripples.length > 0 || Math.abs(mouse.x - target.x) > 0.5 || Math.abs(mouse.y - target.y) > 0.5;

    const frame = (now: number) => {
      raf = 0;
      mouse.x = lerp(mouse.x, target.x, LERP_SPEED);
      mouse.y = lerp(mouse.y, target.y, LERP_SPEED);
      if (!moving()) {
        mouse.x = target.x;
        mouse.y = target.y;
      }
      draw(now);
      if (moving()) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (inkLayer.drawing) {
        inkLayer.move(e.clientX, e.clientY, performance.now());
        wake();
      }
      if (reduce.matches || e.pointerType === 'touch') return;
      // Enter at the pointer instead of sweeping in from the off-screen rest position.
      if (target.x === OFFSCREEN) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      wake();
    };

    const onPointerLeave = () => {
      mouse.x = target.x = OFFSCREEN;
      mouse.y = target.y = OFFSCREEN;
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduce.matches || e.pointerType === 'touch' || e.button !== 0 || !isBackground(e.target)) return;
      // No text selection while drawing.
      root.classList.add('inking');
      window.getSelection()?.removeAllRanges();
      inkLayer.start(e.clientX, e.clientY, performance.now());
      drew = false;
      wake();
    };

    const onPointerUp = () => {
      if (!inkLayer.drawing) return;
      drew = inkLayer.travelled > 6;
      inkLayer.end();
      root.classList.remove('inking');
      wake();
    };

    const onSplash = () => {
      if (reduce.matches) return;
      inkLayer.splash(w, h, performance.now());
      wake();
    };

    const onClick = (e: MouseEvent) => {
      if (drew) {
        drew = false;
        return;
      }
      // detail is 0 for keyboard-activated clicks, which have no meaningful position.
      if (reduce.matches || e.detail === 0) return;
      // The theme toggle's ink is the animation there; a ripple would repaint under it every frame.
      if (document.documentElement.classList.contains('ink-transition')) return;
      ripples.push({ x: e.clientX, y: e.clientY, radius: 0, opacity: 1, born: performance.now() });
      wake();
    };

    const onScroll = () => {
      const next = calmFor();
      if (Math.abs(next - calm) < 0.005) return;
      calm = next;
      wake();
    };

    const onResize = () => {
      resize();
      wake();
    };

    // Redraw straight away (not on the next frame), so a theme switch's "after"
    // snapshot already has the grid in the new colours.
    const onThemeChange = () => {
      readColours();
      draw(performance.now());
      wake();
    };

    const onReduceChange = () => {
      if (reduce.matches) {
        ripples.length = 0;
        onPointerUp();
        onPointerLeave();
      }
    };

    readColours();
    resize();
    wake();

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('blur', onPointerUp);
    window.addEventListener(INK_SPLASH_EVENT, onSplash);
    const offMotion = onMotionChange(onReduceChange);

    return () => {
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', onPointerUp);
      window.removeEventListener(INK_SPLASH_EVENT, onSplash);
      root.classList.remove('inking');
      offMotion();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="kinetic-grid" aria-hidden="true" />;
}
