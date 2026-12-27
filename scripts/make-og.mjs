// Renders a social preview image (1200x630) from the site's own cover. public/og.png is still the
// earlier cover, without the photo: the owner has not yet chosen to put the photo on shared links.
// Needs the built site served (npm run preview).
//   node scripts/make-og.mjs <file.png>            (SITE defaults to http://127.0.0.1:4173)
import { chromium } from '@playwright/test';

const out = process.argv[2];
if (!out) throw new Error('Give the file to write');
const site = process.env.SITE ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', colorScheme: 'light' });
await page.goto(`${site}/`);
await page.addStyleTag({
  content: `
    .site-header, .cover__open, .cover .actions, .cover__scroll { display: none !important; }
    .cover { --header: 0rem; }`,
});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.screenshot({ path: out });
await browser.close();
console.log(`wrote ${out}`);
