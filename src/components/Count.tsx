import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motionPref';

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

/**
 * A figure whose numbers count up from zero when it first scrolls into view, e.g. "2.64 mph"
 * or "20 / 180". The final text is what is rendered first and what assistive technology
 * reads; the count only runs if the figure starts out of view, so nothing visible ever
 * jumps backwards. Text without digits is shown as it is.
 */
export function Count({ text, duration = 1400 }: { text: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el || !/\d/.test(text) || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    let raf = 0;
    let armed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting) {
          if (!armed) {
            armed = true;
            setProgress(0);
          }
          return;
        }
        observer.disconnect();
        if (!armed) return; // In view from the start: leave the final figure.
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setProgress(1 - Math.pow(2, -10 * t));
          if (t < 1) raf = requestAnimationFrame(tick);
          else setProgress(1);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, duration]);

  const shown =
    progress >= 1
      ? text
      : text.replace(NUMBER, (match) => {
          const value = Number(match.replace(/,/g, ''));
          const decimals = match.includes('.') ? match.split('.')[1]!.length : 0;
          const now = value * progress;
          const fixed = now.toFixed(decimals);
          return match.includes(',') ? Number(fixed).toLocaleString('en-US') : fixed;
        });

  return (
    <span ref={ref} className="count">
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
