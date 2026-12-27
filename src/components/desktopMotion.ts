import { onMotionChange, prefersReducedMotion } from './motionPref';

/**
 * Smooth scrolling and the pull of the main buttons (glide.ts), for a mouse on a wide screen.
 * GSAP and Lenis are fetched at the first sign of that mouse, so a phone, a keyboard and a
 * visitor who wants less motion never download them. They stop as soon as motion is reduced.
 */
export function watchDesktopMotion(): void {
  const desktop = window.matchMedia?.('(hover: hover) and (pointer: fine) and (min-width: 64rem)');
  if (!desktop) return;
  let awake = false;
  let stop: (() => void) | undefined;
  const wanted = () => awake && desktop.matches && !prefersReducedMotion();
  const sync = () => {
    if (!wanted()) {
      stop?.();
      stop = undefined;
    } else if (!stop) {
      void import('./glide').then(
        ({ glide }) => {
          if (wanted() && !stop) stop = glide();
        },
        // Offline, or a new version was deployed: the page scrolls as the browser does.
        () => undefined,
      );
    }
  };
  const wake = (event: Event) => {
    if (event instanceof PointerEvent && event.pointerType !== 'mouse') return;
    window.removeEventListener('pointermove', wake);
    window.removeEventListener('wheel', wake);
    awake = true;
    sync();
  };
  window.addEventListener('pointermove', wake, { passive: true });
  window.addEventListener('wheel', wake, { passive: true });
  desktop.addEventListener('change', sync);
  onMotionChange(sync);
}
