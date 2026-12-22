import { homeSections } from '../content/site';
import { setSiteMotionReduced, siteMotionReduced } from './motionPref';
import { switchTheme } from './themeSwitch';

/**
 * Keyboard shortcuts, for visitors who keep their hands on the keyboard. Single keys,
 * no modifiers, ignored while typing in a field. `g` starts a two-key "go to". The command
 * palette lists every one of them beside the command it runs.
 */

/** Places reachable with `g` + a letter; ids are the home page's section anchors. */
export const GO_TO: Record<string, string> = {
  h: 'top',
  r: 'resume',
  ...Object.fromEntries(homeSections.map((s) => [s.key, s.id])),
};

const OFF_KEY = 'shortcuts';

/** Single keys can fire by accident, from speech input above all, so they can be turned off. */
export function shortcutsOff(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) === 'off';
  } catch {
    return false;
  }
}

export function setShortcutsOff(off: boolean): void {
  try {
    if (off) localStorage.setItem(OFF_KEY, 'off');
    else localStorage.removeItem(OFF_KEY);
  } catch {
    // Storage unavailable (private mode): the keys stay as they are.
  }
}

/** Puts the keyboard in a section, so the next Tab goes on from there. */
export function focusSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

/** A second key must follow `g` within this long (ms). */
const SEQUENCE_MS = 1000;

/** True when a key press belongs to whatever has focus (a field, an editor, a select). */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  // A dialog that has just closed can keep the focus for a frame, but nobody types there.
  if (target.closest('dialog:not([open])')) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

type Action = { type: 'palette' } | { type: 'theme' } | { type: 'motion' } | { type: 'go'; id: string } | { type: 'next' };

/**
 * Turns key presses into actions. Kept free of the DOM so it can be tested directly:
 * `press` takes the key and a timestamp and returns the action, if any.
 */
export function createKeyReader() {
  let previous = '';
  let last = -Infinity;
  return function press(key: string, now: number): Action | null {
    if (now - last > SEQUENCE_MS) previous = '';
    last = now;
    const k = key.length === 1 ? key.toLowerCase() : '';
    const after = previous;
    previous = k;
    if (!k) return null;
    if (after === 'g') {
      previous = '';
      if (k === 'n') return { type: 'next' };
      return GO_TO[k] ? { type: 'go', id: GO_TO[k] } : null;
    }
    // ` opened the terminal the palette replaced, and ? its list of shortcuts.
    if (k === '/' || k === '?' || k === '`') return { type: 'palette' };
    if (k === 't') return { type: 'theme' };
    if (k === 'm') return { type: 'motion' };
    return null;
  };
}

/** Goes to a home page section: a jump on the home page, a page change elsewhere. */
export function goTo(id: string): void {
  if (document.getElementById(id)) {
    window.location.hash = id;
    focusSection(id);
  } else window.location.href = id === 'top' ? '/' : `/#${id}`;
}

/** Carries out an action on the current page. */
export function run(action: Exclude<Action, { type: 'palette' }>): void {
  switch (action.type) {
    case 'theme': {
      const toggle = document.querySelector<HTMLElement>('.theme-toggle');
      if (toggle) switchTheme(toggle);
      return;
    }
    case 'motion':
      setSiteMotionReduced(!siteMotionReduced());
      return;
    case 'go':
      goTo(action.id);
      return;
    case 'next':
      document.querySelector<HTMLAnchorElement>('.next-work__link')?.click();
      return;
  }
}
