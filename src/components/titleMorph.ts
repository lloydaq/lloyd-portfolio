/**
 * Title morph between a project card on the home page and its case study's headline.
 *
 * Only the card involved may carry the shared transition name: other named cards would have
 * no partner on the case study page and linger in place. So the name is set on demand:
 * - leaving home (`pageswap`): on the card whose case study is the destination;
 * - arriving home (`pagereveal`): on the card the URL's #fragment points at,
 *   and cleared once the transition has finished.
 * Case study headlines carry their name statically (one per page).
 *
 * Call once, from the page's entry module, before first render: `pagereveal` fires at the
 * first rendering opportunity.
 */

// Not yet in TypeScript's DOM lib.
interface NavigationTransitionEvent extends Event {
  viewTransition: ViewTransition | null;
  activation?: { entry?: { url?: string } } | null;
}

const cards = () => document.querySelectorAll<HTMLElement>('[data-morph]');

function name(el: HTMLElement | null | undefined): void {
  if (el?.dataset.morph) el.style.viewTransitionName = el.dataset.morph;
}

function clear(): void {
  for (const el of cards()) el.style.viewTransitionName = '';
  header(false);
}

/**
 * The header holds still across a page change, so it is named for the transition only. A
 * permanent view-transition-name would make it a backdrop root: its frosted bar and the
 * phone menu's glass would blur nothing but the header, and the page would show through.
 */
function header(on: boolean): void {
  const el = document.querySelector<HTMLElement>('.site-header');
  if (el) el.style.viewTransitionName = on ? 'site-header' : '';
}

export function initTitleMorph(): void {
  window.addEventListener('pageswap', (event) => {
    const { viewTransition, activation } = event as NavigationTransitionEvent;
    if (!viewTransition) return;
    header(true);
    if (!activation?.entry?.url) return;
    const path = new URL(activation.entry.url).pathname;
    name([...cards()].find((el) => el.dataset.morphHref === path));
  });

  window.addEventListener('pagereveal', (event) => {
    const { viewTransition } = event as NavigationTransitionEvent;
    if (!viewTransition) return;
    header(true);
    const id = decodeURIComponent(window.location.hash.slice(1));
    name([...cards()].find((el) => el.dataset.morph === `title-${id}`));
    viewTransition.finished.finally(clear);
  });

  // Coming back from the back/forward cache, the old page's names are still set.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) clear();
  });
}
