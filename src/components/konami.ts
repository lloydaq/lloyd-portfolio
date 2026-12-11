import { prefersReducedMotion } from './motionPref';

/** ↑ ↑ ↓ ↓ ← → ← → B A, the oldest cheat code there is. */
const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Returns a reader that is true on the key press completing the code. */
export function createKonamiReader() {
  let at = 0;
  return (key: string): boolean => {
    const k = key.length === 1 ? key.toLowerCase() : key;
    at = k === CODE[at] ? at + 1 : k === CODE[0] ? 1 : 0;
    if (at === CODE.length) {
      at = 0;
      return true;
    }
    return false;
  };
}

/** A sweep of scan lines down the page (none with reduced motion) and a short note. */
export function celebrate(): void {
  if (!prefersReducedMotion()) {
    const sweep = document.createElement('div');
    sweep.className = 'sweep';
    sweep.setAttribute('aria-hidden', 'true');
    sweep.addEventListener('animationend', () => sweep.remove());
    document.body.append(sweep);
  }
  const toast = document.createElement('p');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = 'Signal found. You know the old codes; try the terminal next (press `).';
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}
