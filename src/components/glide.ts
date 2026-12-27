// The core alone: the plugin that reads and writes CSS is a third of GSAP, and one `translate` needs none of it.
import { gsap } from 'gsap/gsap-core';
import Lenis from 'lenis';

/** Starts both effects; returns the function that ends them and leaves nothing behind. */
export function glide(): () => void {
  const ends = [smoothScroll(), magnets()];
  return () => ends.forEach((end) => end());
}

/**
 * The wheel glides, and so does a click on a link to a section. Everything else (keys, scrollbar,
 * focus, the palette, back and forward) scrolls as the browser does, and ends a glide under way.
 */
function smoothScroll(): () => void {
  const lenis = new Lenis({
    lerp: 0.1,
    // The scenes are read at the pace of the wheel, and a whole notch of it was too much at once.
    wheelMultiplier: 0.7,
    // Sideways is for the chronology's own row.
    virtualScroll: ({ deltaX, deltaY }) => Math.abs(deltaY) > Math.abs(deltaX),
    // The palette scrolls its own list, and the page behind it stays put.
    prevent: (node) => node instanceof HTMLDialogElement,
  });
  // Frames are asked for only while something glides.
  let frame = 0;
  const tick = (now: number) => {
    lenis.raf(now);
    frame = lenis.isScrolling === 'smooth' ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    if (frame) return;
    lenis.raf(performance.now());
    frame = requestAnimationFrame(tick);
  };
  lenis.on('virtual-scroll', run);

  const yieldNow = () => {
    if (lenis.isScrolling === 'smooth') lenis.reset();
  };
  const onClick = (event: MouseEvent) => {
    // From the keyboard (detail 0) a link goes straight there.
    if (event.defaultPrevented || event.button || event.detail === 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest?.('a');
    if (!link?.hash || link.target || link.origin !== location.origin || link.pathname !== location.pathname) return;
    const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!section) return;
    event.preventDefault();
    // The browser makes the jump, with its address, history and place for the next Tab. The page
    // is put back before anything paints, and glides to where the jump ended.
    const from = window.scrollY;
    if (location.hash === link.hash) section.scrollIntoView({ behavior: 'instant', block: 'start' });
    else location.hash = link.hash;
    const to = window.scrollY;
    window.scrollTo({ top: from, behavior: 'instant' });
    lenis.reset();
    run();
    lenis.scrollTo(to, { duration: 1 });
  };
  window.addEventListener('keydown', yieldNow, true);
  window.addEventListener('pointerdown', yieldNow, true);
  window.addEventListener('popstate', yieldNow);
  document.addEventListener('click', onClick);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', yieldNow, true);
    window.removeEventListener('pointerdown', yieldNow, true);
    window.removeEventListener('popstate', yieldNow);
    document.removeEventListener('click', onClick);
    lenis.destroy();
  };
}

/** How far a button's face follows the pointer, in px. */
const REACH = { x: 6, y: 4 };

/**
 * A main button's face leans toward the pointer. Only the face moves: the button itself, which
 * takes the click and carries the focus ring, stays where it is.
 */
function magnets(): () => void {
  let release: (() => void) | undefined;
  /** One pair of tweens for each face, so a pointer that comes back takes over its own return. */
  const made = new Map<HTMLElement, ReturnType<typeof magnet>>();
  const magnet = (face: HTMLElement) => {
    const at = { x: 0, y: 0 };
    const how = { duration: 0.4, ease: 'power3', onUpdate: () => void (face.style.translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`) };
    return { at, x: gsap.quickTo(at, 'x', how), y: gsap.quickTo(at, 'y', how) };
  };
  const onOver = (event: PointerEvent) => {
    const button = event.pointerType === 'mouse' ? (event.target as Element).closest?.<HTMLElement>('.button--primary') : null;
    const face = button?.querySelector<HTMLElement>('.button__face');
    if (!button || !face || release) return;
    if (!made.has(face)) made.set(face, magnet(face));
    const { x, y } = made.get(face)!;
    const onMove = (e: PointerEvent) => {
      const box = button.getBoundingClientRect();
      const lean = (at: number, start: number, size: number) => Math.max(-1, Math.min(1, ((at - start) / size) * 2 - 1));
      x(lean(e.clientX, box.left, box.width) * REACH.x);
      y(lean(e.clientY, box.top, box.height) * REACH.y);
    };
    release = () => {
      button.removeEventListener('pointermove', onMove);
      button.removeEventListener('pointerleave', release!);
      release = undefined;
      x(0);
      y(0);
    };
    button.addEventListener('pointermove', onMove);
    button.addEventListener('pointerleave', release);
    onMove(event);
  };
  document.addEventListener('pointerover', onOver);
  return () => {
    document.removeEventListener('pointerover', onOver);
    release?.();
    for (const [face, { at }] of made) {
      gsap.killTweensOf(at);
      face.style.translate = '';
    }
  };
}
