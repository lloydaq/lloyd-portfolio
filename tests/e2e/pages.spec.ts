import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { collectErrors, open, pages } from './helpers';

for (const { name, path } of pages) {
  test.describe(name, () => {
    test('loads without console errors, failed requests, or broken images', async ({ page }) => {
      const errors = collectErrors(page);
      await open(page, path);
      // Bring each lazy image into view and wait until it has decoded.
      // Screenshots on the home page arrive as their work comes near.
      for (const work of await page.locator('.work').all()) await work.scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');
      const images = page.locator('img');
      for (let i = 0; i < (await images.count()); i++) {
        const img = images.nth(i);
        // The fire behind the samurai's eyes, and the half that tears, are only there where the page can move.
        if (await img.evaluate((el) => !el.getClientRects().length && Boolean(el.closest('.cover__fire, .crack__half--right')))) continue;
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
            message: await img.getAttribute('src') ?? 'img',
            // Firefox under a fully parallel run can take ~10 s to decode; a
            // missing or broken file still fails.
            timeout: 15_000,
          })
          .toBe(true);
      }
      expect(errors).toEqual([]);
    });

    test('the app keeps the first screen that has already painted', async ({ page }) => {
      // Replacing it would paint the largest words twice, the second time only once the script is in.
      await page.addInitScript(() =>
        addEventListener('DOMContentLoaded', () => {
          (window as unknown as { __first: Element[] }).__first = Array.from(document.querySelectorAll('h1, main p, header a'));
        }),
      );
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await open(page, path);
      const [painted, kept] = await page.evaluate(() => {
        const { __first } = window as unknown as { __first: Element[] };
        return [__first.length, __first.filter((e) => e.isConnected).length];
      });
      expect(painted).toBeGreaterThan(5);
      expect(kept).toBe(painted);
    });

    test('has one h1, ordered headings, and alt text on every image that says something', async ({ page }) => {
      await open(page, path);
      await expect(page.locator('h1')).toHaveCount(1);
      const levels = await page.$$eval('h1, h2, h3, h4', (hs) => hs.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
      const missingAlt = await page.$$eval('img', (imgs) => imgs.filter((i) => (i.src.includes('/figures/') ? !i.hasAttribute('alt') : !i.getAttribute('alt'))).length);
      expect(missingAlt).toBe(0);
    });

    test('every in-page link points at an element that exists', async ({ page }) => {
      await open(page, path);
      const missing = await page.$$eval('a[href]', (links) =>
        links
          .map((a) => new URL((a as HTMLAnchorElement).href))
          .filter((u) => u.origin === location.origin && u.pathname === location.pathname && u.hash)
          .map((u) => decodeURIComponent(u.hash.slice(1)))
          .filter((id) => !document.getElementById(id)),
      );
      expect(missing).toEqual([]);
    });

    test('links CampusSignal only through its current repository', async ({ page }) => {
      await open(page, path);
      const hrefs = await page.$$eval('a[href]', (links) => links.map((a) => a.getAttribute('href') ?? ''));
      // The older lloydaq/CampusSignal repository is not part of the portfolio.
      for (const href of hrefs) {
        if (/github\.com\/lloydaq\/campussignal/i.test(href)) {
          expect(href).toBe('https://github.com/lloydaq/CampusSignal-pro');
        }
      }
    });

    for (const theme of ['dark', 'light'] as const) {
      test(`has no serious accessibility violations (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await open(page, path);
        await page.waitForLoadState('networkidle');
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const serious = results.violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        expect(serious).toEqual([]);
      });
    }
  });
}

test('Tab reaches everything on every page, always with a visible ring and never under the header', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Walked once, in desktop Chromium.');
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { path } of pages) {
    await open(page, path);
    const stops = await page
      .locator('a[href], button, summary, input, [tabindex="0"]')
      .evaluateAll((els) => els.filter((e) => e.checkVisibility() && (e as HTMLElement).tabIndex >= 0).length);
    const reached = new Set<string>();
    const wrong: string[] = [];
    for (let i = 0; i < stops; i++) {
      await page.keyboard.press('Tab');
      const { key, ring, seen } = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const all = Array.from(document.querySelectorAll('*'));
        const drawn = (s: CSSStyleDeclaration) => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
        const r = el.getBoundingClientRect();
        const header = document.querySelector('.site-header')!;
        const top = header.contains(el) ? 0 : header.getBoundingClientRect().bottom;
        return {
          key: `${all.indexOf(el)} ${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}`,
          ring: drawn(getComputedStyle(el)) || drawn(getComputedStyle(el, '::after')),
          seen: r.bottom > top + 8 && r.top < innerHeight - 8,
        };
      });
      reached.add(key);
      if (!ring) wrong.push(`${key}: no ring`);
      if (!seen) wrong.push(`${key}: out of sight`);
    }
    expect(wrong, path).toEqual([]);
    expect(reached.size, path).toBe(stops);
  }
});

test('letters cut out of ink are never cut off by their own box', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Measured once: the letters are the same everywhere.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { path } of pages) {
    await open(page, path);
    const cut = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('body *'))
        .filter((el) => getComputedStyle(el).backgroundClip === 'text' && el.childElementCount === 0)
        .flatMap((el) => {
          const face = getComputedStyle(el), text = el.textContent!, last = text.slice(-1);
          const ctx = document.createElement('canvas').getContext('2d')!;
          ctx.font = `${face.fontWeight} ${face.fontSize} ${face.fontFamily}`;
          // An empty box at the end of the line sits on the baseline, just after the last letter.
          const mark = document.createElement('span');
          mark.style.cssText = 'display: inline-block; width: 0; height: 0';
          el.append(mark);
          const end = mark.getBoundingClientRect(), box = el.getBoundingClientRect();
          mark.remove();
          const letter = ctx.measureText(last), under = end.bottom + ctx.measureText(text).actualBoundingBoxDescent - box.bottom;
          const past = end.left - parseFloat(face.letterSpacing || '0') - letter.width + letter.actualBoundingBoxRight - box.right;
          return under > 1 || past > 1 ? [`${text}: ${under.toFixed(1)}px below, ${past.toFixed(1)}px past the end`] : [];
        }),
    );
    expect(cut, path).toEqual([]);
  }
});

test('the header names the right theme before the script is in', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort());
  for (const [colorScheme, word] of [['light', 'Night'], ['dark', 'Day']] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await expect(page.locator('.theme-toggle')).toHaveText(word, { useInnerText: true });
  }
});

test('no page shows an excluded project', async ({ page }) => {
  for (const { path } of pages) {
    await open(page, path);
    expect(await page.content(), path).not.toMatch(/jal\s*setu|focus\s*cut/i);
  }
});

test('no page asks another site for anything', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => !/^(http:\/\/127\.0\.0\.1:4173|data:|blob:)/.test(r.url()) && outside.push(r.url()));
  for (const { path } of pages) {
    await open(page, path);
    await page.waitForLoadState('networkidle');
  }
  expect(outside).toEqual([]);
});

test.describe('responsive layout', () => {
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
    [320, 800],
  ] as const) {
    test(`no horizontal overflow, and targets big enough to press, at ${width}x${height}`, async ({ browser, browserName }) => {
      test.skip(browserName !== 'chromium', 'Layout is checked once, in Chromium.');
      const touch = width < 1000;
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      const page = await context.newPage();
      for (const { path } of pages) {
        await open(page, path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
        // The big titles are clipped with their block, so they would leave the sheet without a scrollbar.
        const cut = await page.$$eval('.straddle__word', (words) =>
          words.flatMap((word) => {
            const range = document.createRange();
            range.selectNodeContents(word);
            const { left, right } = range.getBoundingClientRect();
            return left < 0 || right > document.documentElement.clientWidth ? [`${word.textContent} ${left}–${right}`] : [];
          }),
        );
        expect(cut, path).toEqual([]);
        // 44px on touch screens for everything but links inside a sentence; 24px (WCAG 2.5.8) elsewhere.
        const small = await page.$$eval(
          'button, a, summary',
          (els, min) =>
            els
              .filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
              .filter((e) => !(getComputedStyle(e).display === 'inline' && e.closest('p, dd, td, li, figcaption')))
              .filter((e) => !e.matches('.skip-link'))
              .map((e) => ({ what: (e.textContent || e.getAttribute('aria-label') || '').slice(0, 40), r: e.getBoundingClientRect() }))
              .filter(({ r }) => Math.min(Math.round(r.width), Math.round(r.height)) < min)
              .map(({ what, r }) => `${what} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`),
          touch ? 44 : 24,
        );
        expect(small, path).toEqual([]);
      }
      await context.close();
    });
  }
});
