// Renders the link preview (1200x630) to public/og.jpg, which the pages name, and to public/og.png,
// the address that earlier links were shared with. WhatsApp crops a preview to its middle square,
// so the face and the name stay inside the middle 630px. The photo is not enlarged or retouched.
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
  document.body.innerHTML = `<div class="og"><img src="/portrait/lloyd-1122.webp" alt=""><h1></h1><p>AI/ML engineering student</p></div>`;
  document.querySelector('.og h1').textContent = name;
  await document.querySelector('.og img').decode();
});
await page.addStyleTag({
  content: `
    .og { position: fixed; inset: 0; z-index: 99; overflow: hidden; color: #f3eee4; text-align: center;
      background: radial-gradient(360px 300px at 740px 280px, #4a1a1b, transparent), linear-gradient(#171313, #1f1919 45%, #0b090a 80%); }
    /* The face (x 330 to 775 and y 205 to 835 of the photo) lands on x 480 to 720 and y 28 to 368. */
    .og img { position: absolute; left: 302px; top: -83px; width: 606px; max-width: none;
      mask: linear-gradient(90deg, transparent, #000 26%, #000 74%, transparent), linear-gradient(#000 60%, transparent 84%);
      mask-composite: intersect; }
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
