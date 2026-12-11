// Renders public/og.png (1200x630), the social preview image, from the site's own hero:
// the name over the ink, at night. Needs the built site served (npm run preview).
// Re-run after changing the name, the headline or the hero.
//   node scripts/make-og.mjs            (SITE defaults to http://127.0.0.1:4173)
import { chromium } from '@playwright/test';

const site = process.env.SITE ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
await page.goto(`${site}/`, { waitUntil: 'networkidle' });
await page.addStyleTag({
  content: `.site-header, .hero__hint, .hero__actions, .hero__time, .channels, .hero__seeking, .trace { display: none !important; }
    .hero { margin-top: 0 !important; padding-top: 0 !important; }`,
});
await page.evaluate(() => document.fonts.ready);
// Let the letters rise and the ink fade in.
await page.waitForSelector('.ink-field[data-ready]');
await page.waitForTimeout(3200);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('wrote public/og.png');
