import { useSyncExternalStore, type ReactNode } from 'react';

const never = () => () => {};

/**
 * What lies under the first screen. It is left out of the page's HTML (src/prerender.tsx) and
 * added in the same step as the app takes over, so what has already painted is never replaced.
 */
export function Below({ children }: { children: ReactNode }) {
  return useSyncExternalStore(never, () => true, () => false) ? children : null;
}
