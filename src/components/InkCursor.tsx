import { useEffect, useRef } from 'react';
import { useReducedMotion } from './motionPref';

/**
 * A round ember label that follows the pointer over anything marked `data-cursor="Label"`
 * (the project screenshots, which open their case study). The system cursor is never
 * hidden; the label rides beside it. Mouse and pen with hover only, and not with reduced
 * motion. Only `transform` and `opacity` change.
 */
export function InkCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const text = label.current;
    if (!el || !text || reduced || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200 };
    let raf = 0;
    let shown = false;

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.2;
      pos.y += (target.y - pos.y) * 0.2;
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      target.x = event.clientX;
      target.y = event.clientY;
      const host = (event.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
      if (host) {
        if (text.textContent !== host.dataset.cursor) text.textContent = host.dataset.cursor ?? '';
        if (!shown) {
          // Appear where the pointer is, not sliding in from the last place it was seen.
          pos.x = target.x;
          pos.y = target.y;
        }
      }
      if (!!host !== shown) {
        shown = !!host;
        el.dataset.on = shown ? 'true' : 'false';
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      shown = false;
      el.dataset.on = 'false';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      el.dataset.on = 'false';
    };
  }, [reduced]);

  return (
    <div className="ink-cursor" ref={ref} aria-hidden="true" data-on="false">
      <span className="ink-cursor__dot">
        <span ref={label} />
      </span>
    </div>
  );
}
