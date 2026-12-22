import { StrictMode, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

/**
 * Renders a page in one synchronous step, over the first screen that is already in its HTML:
 * the same markup, so nothing moves. On a move between pages this script blocks rendering
 * (see vite.config.ts), and the view transition's picture is of the finished page.
 */
export function mount(page: ReactNode): void {
  const root = createRoot(document.getElementById('root')!);
  flushSync(() => root.render(<StrictMode>{page}</StrictMode>));
}
