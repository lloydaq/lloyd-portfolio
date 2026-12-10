import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOTION_KEY, onMotionChange, prefersReducedMotion, setSiteMotionReduced, siteMotionReduced } from './motionPref';

describe('site motion switch', () => {
  afterEach(() => {
    delete document.documentElement.dataset.motion;
    localStorage.clear();
  });

  it('sets the attribute, remembers the choice and notifies listeners', () => {
    const seen = vi.fn();
    const off = onMotionChange(seen);
    setSiteMotionReduced(true);
    expect(document.documentElement.dataset.motion).toBe('reduce');
    expect(localStorage.getItem(MOTION_KEY)).toBe('reduce');
    expect(siteMotionReduced()).toBe(true);
    expect(prefersReducedMotion()).toBe(true);

    setSiteMotionReduced(false);
    expect(document.documentElement.dataset.motion).toBeUndefined();
    expect(localStorage.getItem(MOTION_KEY)).toBeNull();
    expect(seen).toHaveBeenCalledTimes(2);
    off();
    setSiteMotionReduced(true);
    expect(seen).toHaveBeenCalledTimes(2);
  });
});
