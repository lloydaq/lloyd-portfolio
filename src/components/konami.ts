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

/** Every artwork on screen hurries for a moment (not with reduced motion), and a short note. */
export function celebrate(): void {
  if (!prefersReducedMotion()) window.dispatchEvent(new Event('art:rush'));
  const note = document.createElement('p');
  note.className = 'toast';
  note.setAttribute('role', 'status');
  note.textContent = 'The old code still works. The art is in a hurry; press / for the rest.';
  document.body.append(note);
  window.setTimeout(() => note.remove(), 4200);
}
