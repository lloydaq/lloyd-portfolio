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

    test('has one h1, ordered headings, and alt text on every image', async ({ page }) => {
      await open(page, path);
      await expect(page.locator('h1')).toHaveCount(1);
      const levels = await page.$$eval('h1, h2, h3, h4', (hs) => hs.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
      const missingAlt = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.getAttribute('alt')).length);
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
