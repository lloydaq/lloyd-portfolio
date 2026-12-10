import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersReducedMotion, useReducedMotion } from './motionPref';

/**
 * Small motion helpers for the home page. All of them do nothing with reduced motion or
 * without a fine pointer, so touch screens and keyboards get the plain, still page.
 */

export { prefersReducedMotion };
const finePointer = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;

/**
 * Magnetic pull: elements marked `data-magnetic` inside `root` lean towards the pointer
 * while it is near, and spring back when it leaves. Only `transform` changes.
 */
export function useMagnetic(root: RefObject<HTMLElement | null>): void {
  const reduced = useReducedMotion();
  useEffect(() => {
    const host = root.current;
    if (!host || reduced || !finePointer()) return;
    const items = Array.from(host.querySelectorAll<HTMLElement>('[data-magnetic]'));
    const offs = items.map((el) => {
      const strength = Number(el.dataset.magnetic) || 0.3;
      const move = (event: PointerEvent) => {
        const box = el.getBoundingClientRect();
        const x = event.clientX - (box.left + box.width / 2);
        const y = event.clientY - (box.top + box.height / 2);
        el.style.transform = `translate3d(${(x * strength).toFixed(1)}px, ${(y * strength).toFixed(1)}px, 0)`;
      };
      const leave = () => {
        el.style.transform = '';
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });
    return () => {
      offs.forEach((off) => off());
      items.forEach((el) => (el.style.transform = ''));
    };
  }, [root, reduced]);
}

/**
 * Scroll progress for each `[data-ink-read]` element inside `root`, written to its `--p`
 * custom property (0 as it enters at the bottom of the screen, 1 once it reaches the
 * reading line). Words inside fill with ink as `--p` grows. One passive listener, one
 * read per frame.
 */
export function useInkRead(root: RefObject<HTMLElement | null>): void {
  const reduced = useReducedMotion();
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const items = Array.from(host.querySelectorAll<HTMLElement>('[data-ink-read]'));
    if (reduced) {
      items.forEach((el) => el.style.setProperty('--p', '1'));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = window.innerHeight;
      // Starts as the top passes 92% of the screen, done when the bottom reaches 55%.
      const start = h * 0.92;
      const end = h * 0.55;
      // All reads first, then all writes, so the browser lays the page out once, not per item.
      const boxes = items.map((el) => el.getBoundingClientRect());
      items.forEach((el, i) => {
        const box = boxes[i]!;
        const p = Math.min(1, Math.max(0, (start - box.top) / (start - end + box.height)));
        el.style.setProperty('--p', p.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [root, reduced]);
}

/** Local time in Karkala (IST), refreshed each minute. Empty until mounted. */
export function useLocalTime(): string {
  const [time, setTime] = useState('');
  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(
        new Date(),
      );
    setTime(format());
    const timer = window.setInterval(() => setTime(format()), 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return time;
}

/**
 * A preview that follows the pointer across a list (the project index). Returns a ref for
 * the floating element; its position is eased towards the pointer each frame while the
 * pointer is over `area`, and only `transform` is written.
 */
export function useFollower(area: RefObject<HTMLElement | null>) {
  const follower = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const host = area.current;
    const el = follower.current;
    if (!host || !el || !finePointer()) return;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    let inside = false;
    const tick = () => {
      const ease = reduce ? 1 : 0.16;
      pos.x += (target.x - pos.x) * ease;
      pos.y += (target.y - pos.y) * ease;
      const tilt = reduce ? 0 : Math.max(-8, Math.min(8, (target.x - pos.x) * 0.05));
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      raf = inside || Math.abs(target.x - pos.x) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!inside) {
        inside = true;
        pos.x = target.x;
        pos.y = target.y;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      inside = false;
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, [area, reduce]);
  return follower;
}

/**
 * The hero name breathes with the pointer: letters near it thin out along Archivo's weight
 * axis (ink spreading thin), and thicken back as it moves away. Eased per frame; stops
 * when settled. Fine pointers only, never with reduced motion.
 */
export function useWeightWave(root: RefObject<HTMLElement | null>, selector: string): void {
  const reduced = useReducedMotion();
  useEffect(() => {
    const host = root.current;
    if (!host || reduced || !finePointer()) return;
    const chars = Array.from(host.querySelectorAll<HTMLElement>(selector));
    const HEAVY = 760;
    const LIGHT = 260;
    const weights = chars.map(() => HEAVY);
    let px = -1e4;
    let py = -1e4;
    let raf = 0;
    const tick = () => {
      let moving = false;
      const reach = Math.max(180, window.innerWidth * 0.16);
      chars.forEach((ch, i) => {
        const r = ch.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const near = Math.exp(-((d / reach) ** 2));
        const goal = HEAVY - (HEAVY - LIGHT) * near;
        const w = weights[i]! + (goal - weights[i]!) * 0.14;
        if (Math.abs(w - weights[i]!) > 0.5) moving = true;
        weights[i] = w;
        ch.style.fontWeight = String(Math.round(w));
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const move = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      px = py = -1e4;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      chars.forEach((ch) => ch.style.removeProperty('font-weight'));
    };
  }, [root, selector, reduced]);
}
