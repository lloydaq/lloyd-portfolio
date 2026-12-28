import { StrictMode, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { watchDesktopMotion } from './components/desktopMotion';

/**
 * Brings a page to life in one synchronous step. The first screen is already in its HTML and is
 * kept, so the largest words on the page paint once; the rest is added under it (Below.tsx). On a
 * move between pages this script blocks rendering (see vite.config.ts), and the view transition's
 * picture is of the finished page.
 */
export function mount(page: ReactNode): void {
  const el = document.getElementById('root')!;
  const app = <StrictMode>{page}</StrictMode>;
  flushSync(() => {
    // The dev server's pages arrive empty.
    if (el.firstElementChild) hydrateRoot(el, app);
    else createRoot(el).render(app);
  });
  el.dataset.live = 'true';
  // The browser looked for the address's #section before the script had built it.
  const type = (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id && (!type || type === 'navigate')) {
    // Safari looks for the target once, before the app has added it, and `:target` would never match.
    if (!document.querySelector(':target')) window.location.replace(window.location.hash);
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  watchDesktopMotion();
  // A button pressed before this script arrived does its work now.
  const early = window.__early;
  window.__early = undefined;
  if (early) requestAnimationFrame(() => document.querySelector<HTMLElement>(early)?.click());
}

declare global {
  interface Window {
    /** Selector of the last button pressed before the app took over (set inline, vite.config.ts). */
    __early?: string;
  }
}
