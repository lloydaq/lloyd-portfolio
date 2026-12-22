import { StrictMode, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

/**
 * Renders a page in one synchronous step, over the first screen that is already in its HTML:
 * the same markup, so nothing moves. On a move between pages this script blocks rendering
 * (see vite.config.ts), and the view transition's picture is of the finished page.
 */
export function mount(page: ReactNode): void {
  const el = document.getElementById('root')!;
  const root = createRoot(el);
  flushSync(() => root.render(<StrictMode>{page}</StrictMode>));
  el.dataset.live = 'true';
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
