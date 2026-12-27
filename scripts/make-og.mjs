// Renders the link preview (1200x630) to public/og.jpg, which the pages name, and to public/og.png,
// the address that earlier links were shared with. WhatsApp crops a preview to its middle square,
// so the samurai's helmet and the name stay inside the middle 630px.
// Needs the built site served (npm run preview), for its fonts.
//   node scripts/make-og.mjs                       (SITE defaults to http://127.0.0.1:4173)
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const site = process.env.SITE ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(`${site}/`);
await page.evaluate(async () => {
  const name = document.querySelector('#name').textContent;
  // His eyes are holes: the page's own drawing of them goes behind.
  const eyes = document.querySelector('.cover__eyes').outerHTML;
  document.body.innerHTML = `<div class="og">${eyes}<img src="/figures/samurai-1440.webp" alt=""><h1></h1><p>AI/ML engineering student</p></div>`;
  document.querySelector('.og h1').textContent = name;
  await document.querySelector('.og img').decode();
});
await page.addStyleTag({
  content: `
    .og { position: fixed; inset: 0; z-index: 99; overflow: hidden; color: #f3eee4; text-align: center;
      background: radial-gradient(420px 340px at 600px 210px, #dd2c12, transparent), #c01102; }
    /* The eyes, at 47% across, land in the middle. */
    .og img { position: absolute; left: 154px; top: 12px; width: 950px; max-width: none; }
    .og .cover__eyes { position: absolute; left: calc(154px + 0.41 * 950px); top: calc(12px + 0.24 * 950px); width: calc(0.115 * 950px); }
    .og::after { content: ''; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, #0c0402 62%); }
    .og h1, .og p { z-index: 1; }
    .og h1 { position: absolute; inset: 456px 0 auto; font: 900 100px/1 Fraunces; letter-spacing: -0.03em; }
    .og p { position: absolute; inset: 572px 0 auto; margin: 0; font: 600 28px/1 'Inter Tight'; }`,
});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const box = await page.evaluate(() => {
  const range = document.createRange();
  range.selectNodeContents(document.querySelector('.og h1'));
  const { left, right } = range.getBoundingClientRect();
  return { left, right };
});
if (box.left < 300 || box.right > 900) throw new Error(`The name leaves the middle square: ${box.left} to ${box.right}`);
const shot = await page.screenshot();
await browser.close();
await sharp(shot).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile('public/og.jpg');
await sharp(shot).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log(`wrote public/og.jpg and public/og.png; the name runs from ${Math.round(box.left)} to ${Math.round(box.right)}`);
