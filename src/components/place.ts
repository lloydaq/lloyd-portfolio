/**
 * Where the reader is, in a way that survives a change of layout: a scene is longer than its still
 * version, and turning a phone swaps one for the other.
 */

/** Notes the scene in the middle of the window. What it returns goes back there once the layout has changed. */
export function keepPlace(): () => void {
  const middle = innerHeight / 2;
  const here = [...document.querySelectorAll<HTMLElement>('main > section:not(#top), main article')]
    .filter((e) => e.getBoundingClientRect().top < middle && e.getBoundingClientRect().bottom > middle)
    .pop();
  if (!here) return () => {};
  const way = (height: number) => Math.max(height - innerHeight, 0);
  const { top, height } = here.getBoundingClientRect();
  const long = way(height);
  return () => {
    const now = here.getBoundingClientRect();
    // Its start stays put while it shows; further in, the same share of its way has been read.
    const at = top < 0 && long ? (top * way(now.height)) / long : top;
    window.scrollBy({ top: now.top - at, behavior: 'instant' });
  };
}

/** Keeps the reader's place when the window gets another width. Its height alone changes with a phone's address bar. */
export function keepPlaceOnTurn(): () => void {
  let width = innerWidth;
  let back = () => {};
  let timer = 0;
  const onScroll = () => {
    clearTimeout(timer);
    // By then a turn has been seen, and what the browser scrolled meanwhile is not where the reader was.
    timer = window.setTimeout(() => (back = keepPlace()), 150);
  };
  const onResize = () => {
    if (innerWidth === width) return;
    width = innerWidth;
    clearTimeout(timer);
    requestAnimationFrame(() => back());
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
  };
}
