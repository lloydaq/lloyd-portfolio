/**
 * The title and plate of a work on the home page become its case study's title and cover.
 *
 * Only the work involved may carry the shared transition names: any other named one would
 * have no partner on the next page and linger in place. So names are set on demand:
 * - leaving a page (`pageswap`): on the work whose case study is the destination;
 * - arriving home (`pagereveal`): on the work the URL's #fragment points at,
 *   and cleared once the transition has finished.
 * A case study's own title and cover carry theirs statically (one pair per page).
 *
 * Call once, from the page's entry module, before first render: `pagereveal` fires at the
 * first rendering opportunity.
 */

// Not yet in TypeScript's DOM lib.
interface NavigationTransitionEvent extends Event {
  viewTransition: ViewTransition | null;
  activation?: { entry?: { url?: string } } | null;
}

/** The site's own Reduce motion switch: the browser only knows about the system's. */
const still = () => document.documentElement.dataset.motion === 'reduce';

const parts = () => document.querySelectorAll<HTMLElement>('[data-morph]');

function name(el: HTMLElement): void {
  if (el.dataset.morph) el.style.viewTransitionName = el.dataset.morph;
}

function clear(): void {
  for (const el of parts()) el.style.viewTransitionName = '';
  header(false);
}

/**
 * The header holds still across a page change, so it is named for the transition only: a
 * permanent name would lift it out of the ink bleed's single picture of the page.
 */
function header(on: boolean): void {
  const el = document.querySelector<HTMLElement>('.site-header');
  if (el) el.style.viewTransitionName = on ? 'site-header' : '';
}

export function initTitleMorph(): void {
  window.addEventListener('pageswap', (event) => {
    const { viewTransition, activation } = event as NavigationTransitionEvent;
    if (!viewTransition) return;
    if (still()) return viewTransition.skipTransition();
    header(true);
    if (!activation?.entry?.url) return;
    const path = new URL(activation.entry.url).pathname;
    for (const el of parts()) if (el.dataset.morphHref === path) name(el);
  });

  window.addEventListener('pagereveal', (event) => {
    const { viewTransition } = event as NavigationTransitionEvent;
    if (!viewTransition) return;
    if (still()) return viewTransition.skipTransition();
    header(true);
    const id = decodeURIComponent(window.location.hash.slice(1));
    for (const el of parts()) if (el.dataset.morph === `title-${id}` || el.dataset.morph === `art-${id}`) name(el);
    viewTransition.finished.finally(clear);
  });

  // Coming back from the back/forward cache, the old page's names are still set.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) clear();
  });
}
