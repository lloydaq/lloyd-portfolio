import { useSyncExternalStore } from 'react';

/**
 * The interactive sections of the home page (explorer, skills constellation, journey and
 * terminal) live in their own chunk, so the first screen does not wait for them. The chunk
 * loads once the browser is idle after load, when one of those sections comes within reach
 * of the viewport, when the address names one of them, or when the terminal is asked for.
 */

export const LAB_SECTIONS = ['explore', 'engineering', 'about', 'terminal'];
export const TERMINAL_OPEN_EVENT = 'terminal:open';

let ready = false;
/** Set when the terminal was asked for before it existed; the terminal takes it on mount. */
let focusTerminal = false;
const listeners = new Set<() => void>();

export function loadLab(): void {
  if (ready) return;
  ready = true;
  listeners.forEach((l) => l());
}

export function useLabReady(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => ready,
    () => false,
  );
}

/** Scrolls to the terminal and focuses its prompt, loading it first if need be. */
export function openTerminal(): void {
  const section = document.getElementById('terminal');
  if (!section) {
    window.location.href = '/#terminal';
    return;
  }
  focusTerminal = true;
  loadLab();
  section.scrollIntoView({ block: 'start' });
  window.dispatchEvent(new Event(TERMINAL_OPEN_EVENT));
}

export function takeTerminalFocus(): boolean {
  const take = focusTerminal;
  focusTerminal = false;
  return take;
}

/**
 * Keeps an in-page jump on its target while the interactive sections above it load: their
 * placeholders are shorter than the sections, so without this a jump to Contact made early
 * would land short. Holds for a few seconds after the jump, and lets go as soon as the
 * visitor scrolls, types or touches the page themselves.
 */
function holdJumps(): () => void {
  let target: HTMLElement | null = null;
  let until = 0;
  const release = () => {
    target = null;
  };
  const jump = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    target = id ? document.getElementById(id) : null;
    until = performance.now() + 4000;
  };
  const resize = new ResizeObserver(() => {
    if (!target || performance.now() > until) return;
    target.scrollIntoView({ block: 'start' });
  });
  resize.observe(document.body);
  const input = ['wheel', 'touchstart', 'keydown'] as const;
  window.addEventListener('hashchange', jump);
  input.forEach((type) => window.addEventListener(type, release, { passive: true }));
  if (window.location.hash) jump();
  return () => {
    resize.disconnect();
    window.removeEventListener('hashchange', jump);
    input.forEach((type) => window.removeEventListener(type, release));
  };
}

/** Starts the triggers. Call once, from the home page. */
export function armLab(): () => void {
  const unhold = holdJumps();
  const hash = window.location.hash.slice(1);
  if (LAB_SECTIONS.includes(hash)) {
    if (hash === 'terminal') focusTerminal = true;
    loadLab();
    return unhold;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        loadLab();
      }
    },
    { rootMargin: '1200px 0px' },
  );
  for (const id of LAB_SECTIONS) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  }
  let idle = 0;
  const onLoad = () => {
    idle = window.requestIdleCallback
      ? window.requestIdleCallback(loadLab, { timeout: 4000 })
      : window.setTimeout(loadLab, 2500);
  };
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad, { once: true });
  return () => {
    unhold();
    observer.disconnect();
    window.removeEventListener('load', onLoad);
    if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
    window.clearTimeout(idle);
  };
}
