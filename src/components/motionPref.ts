import { useSyncExternalStore } from 'react';

/**
 * Motion preference: the system's "reduce motion" setting, or the site's own switch in the
 * header, whichever asks for less. The site's choice lives in `data-motion="reduce"` on
 * <html>, set before first paint by the inline script in each page and saved in
 * localStorage. CSS scopes every motion-only rule to `:root:not([data-motion='reduce'])`;
 * scripts read `prefersReducedMotion()` and re-run when `onMotionChange` fires.
 */

export const MOTION_KEY = 'motion';
const EVENT = 'motion-change';

const systemQuery = () => window.matchMedia?.('(prefers-reduced-motion: reduce)');

/** True when the visitor turned motion off with the site's own switch. */
export const siteMotionReduced = (): boolean => document.documentElement.dataset.motion === 'reduce';

/** True when motion should be kept to a minimum, for either reason. */
export const prefersReducedMotion = (): boolean => siteMotionReduced() || (systemQuery()?.matches ?? false);

/** Turns the site's own reduce-motion switch on or off, and remembers it. */
export function setSiteMotionReduced(reduce: boolean): void {
  const root = document.documentElement;
  // Scenes are longer with motion on: whoever is reading keeps their place in the one they are in.
  const here = [...document.querySelectorAll<HTMLElement>('main > section:not(#top), main article')]
    .filter((e) => e.getBoundingClientRect().top < innerHeight / 2 && e.getBoundingClientRect().bottom > innerHeight / 2)
    .pop();
  const was = here?.getBoundingClientRect();
  if (reduce) root.dataset.motion = 'reduce';
  else delete root.dataset.motion;
  try {
    if (reduce) localStorage.setItem(MOTION_KEY, 'reduce');
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    // Storage unavailable (private mode): the choice lasts for this page only.
  }
  if (here && was) {
    const { top, height } = here.getBoundingClientRect();
    // Its start stays put while it shows; further in, the same share of its way has been read.
    const way = (h: number) => Math.max(h - innerHeight, 0);
    const at = was.top < 0 && way(was.height) ? (was.top * way(height)) / way(was.height) : was.top;
    window.scrollBy({ top: top - at, behavior: 'instant' });
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Calls `onChange` whenever either preference changes; returns the unsubscribe function. */
export function onMotionChange(onChange: () => void): () => void {
  const query = systemQuery();
  query?.addEventListener('change', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    query?.removeEventListener('change', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Whether motion is reduced now, for either reason; components re-render when it changes. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(onMotionChange, prefersReducedMotion, () => false);
}

/** Whether the site's own switch is on (the system setting aside). */
export function useSiteMotionReduced(): boolean {
  return useSyncExternalStore(onMotionChange, siteMotionReduced, () => false);
}
