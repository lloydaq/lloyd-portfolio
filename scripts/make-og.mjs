// Renders public/og.png (1200x630), the social preview image, from the site's own cover: the
// name and the field of cuts, by day. Needs the built site served (npm run preview).
// Re-run after changing the name, the cover line or the artwork.
//   node scripts/make-og.mjs            (SITE defaults to http://127.0.0.1:4173)
import { chromium } from '@playwright/test';

const site = process.env.SITE ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
// Reduced motion hangs the artwork's one finished frame, so the picture is the same every time.
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', colorScheme: 'light' });
await page.goto(`${site}/`);
await page.addStyleTag({
  content: `
    :root { --header: 0rem; --gutter: 3rem; }
    .site-header, .cover__open, .cover__actions { display: none !important; }
    .cover { --foot: 6.5rem; }
    .cover__foot { display: block; }
    .cover__role { max-width: none; font-size: 1.75rem; }`,
});
await page.waitForSelector('.cover .art[data-hung]');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('wrote public/og.png');
