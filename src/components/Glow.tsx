import { useEffect, useRef, useState } from 'react';

/** One of the page's three lights: decoration behind everything, and at rest while it is off screen. */
export function Glow({ at }: { at: 'cover' | 'flowcast' | 'inkshift' }) {
  const root = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === 'undefined') return;
    const view = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting));
    view.observe(root.current);
    return () => view.disconnect();
  }, []);
  return <span ref={root} className={`glow glow--${at}`} data-seen={seen || undefined} aria-hidden="true" />;
}
