import { expect, test, type Page } from '@playwright/test';
import { open } from './helpers';

const WORKS = ['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii', 'inkshift'];

test('the cover says who, what, one proof, and whether he is available', async ({ page }) => {
  await open(page, '/');
  await expect(page).toHaveTitle(/Lloyd Dsouza/);
  const cover = page.locator('.cover');
  await expect(cover.getByRole('heading', { level: 1, name: 'Lloyd Dsouza' })).toBeInViewport();
  await expect(cover).toContainText('AI/ML engineering student');
  await expect(cover).toContainText('Open to ML and software engineering internships');
  await expect(cover).toContainText('Remote, or on-site in Bengaluru or Mangaluru');
  await expect(cover).toContainText(/Last confirmed \d+ \w+ 2026/);
  await expect(cover.getByText('Top 10 of 25 shortlisted teams, ForgeX 2026', { exact: true })).toBeInViewport({ ratio: 1 });
  for (const name of ['View Projects', 'Résumé']) await expect(cover.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
  // His name leads: nothing else the cover says is set as large.
  const [name, ...rest] = await cover.locator('.cover__words > *').evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
  expect(name).toBeGreaterThan(1.8 * Math.max(...rest));
});

test('the portrait is never upscaled, nothing lies on the face, and it is dark in both themes', async ({ page }) => {
  for (const [width, height] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [2560, 1600]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    const found = await page.evaluate(() => {
      const img = document.querySelector<HTMLImageElement>('.cover__portrait img')!;
      const box = img.getBoundingClientRect();
      // object-fit: cover, from the top.
      const scale = Math.max(box.width / 1122, box.height / 1402);
      const left = box.left + (box.width - 1122 * scale) / 2;
      // Hair to chin and ear to ear, in the photo's own pixels.
      const face = { left: left + 320 * scale, right: left + 780 * scale, top: box.top + 205 * scale, bottom: box.top + 845 * scale };
      const over = Array.from(document.querySelectorAll('.site-header, .cover__band, .cover__scroll, .cover__words > *')).filter((e) => {
        // The words themselves, not the empty end of their line.
        const range = document.createRange();
        range.selectNodeContents(e);
        const r = e.matches('.cover__words > *') ? range.getBoundingClientRect() : e.getBoundingClientRect();
        return r.left < face.right && r.right > face.left && r.top < face.bottom && r.bottom > face.top;
      });
      return { scale, over: over.map((e) => e.className), loaded: img.currentSrc };
    });
    expect(found.scale, `${width}x${height}`).toBeLessThanOrEqual(1.001);
    expect(found.over, `${width}x${height}`).toEqual([]);
    expect(found.loaded).toMatch(/\/portrait\/lloyd-\d+\.(avif|webp)$/);
  }
  const ground = () => page.locator('.cover').evaluate((e) => getComputedStyle(e).backgroundImage + getComputedStyle(e).color);
  const first = await ground();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('t');
  expect(await ground()).toBe(first);
});

test('the portrait is preloaded with the same choices the page makes, and fetched once', async ({ browser, browserName }) => {
  for (const [width, height, deviceScaleFactor] of [[360, 740, 2], [390, 664, 3], [412, 839, 2.625], [768, 1024, 2], [1440, 900, 1]] as const) {
    const phone = browserName === 'chromium' && width < 1000 ? { isMobile: true, hasTouch: true } : {};
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, ...phone });
    const page = await context.newPage();
    const fetched: string[] = [];
    page.on('request', (r) => r.url().includes('/portrait/') && fetched.push(r.url()));
    await open(page, '/');
    await page.waitForLoadState('networkidle');
    const preload = page.locator('link[rel="preload"][as="image"]');
    const source = page.locator('.cover__portrait source');
    expect(await preload.getAttribute('imagesrcset')).toBe(await source.getAttribute('srcset'));
    expect(await preload.getAttribute('imagesizes')).toBe(await source.getAttribute('sizes'));
    expect(new Set(fetched).size, `${width}px: ${fetched.join(' ')}`).toBe(1);
    await context.close();
  }
});

test('the cover fits its screen at every width', async ({ page }) => {
  for (const [width, height] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    const bottom = await page.locator('.cover').evaluate((e) => e.getBoundingClientRect().bottom);
    expect(bottom, `${width}x${height}`).toBeLessThanOrEqual(height + 1);
  }
});

test('its actions go where they say', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('link', { name: 'View Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('heading', { name: 'The works', level: 2 })).toBeInViewport();
  await open(page, '/');
  await page.locator('.cover').getByRole('link', { name: 'Résumé' }).click();
  await expect(page).toHaveURL(/\/resume\/$/);
});

test.describe('the works', () => {
  test('are the six approved ones, each with its own artwork, label, caveat and links', async ({ page }) => {
    await open(page, '/');
    const works = page.locator('.work');
    // A link to a work leads to its plate.
    expect(await works.locator('> .plate').evaluateAll((els) => els.map((e) => e.id))).toEqual(WORKS);
    const grounds = await works.locator('.plate .art').evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
    expect(new Set(grounds).size).toBe(6);
    for (const id of WORKS) for (const term of ['Made', 'Medium', 'Proof', 'Status']) await expect(page.locator(`.work--${id} .terms`)).toContainText(term);
    for (const id of ['tnd', 'datasentry', 'campussignal']) await expect(page.locator(`.work--${id} .terms`)).toContainText(/not deployed/i);
    await expect(page.locator('.work--scamuraii')).toContainText('The ForgeX AI key expired on 6 December 2026');
    await expect(page.locator('.work--scamuraii')).toContainText('live voice calls are offline');
    await expect(page.locator('.work--inkshift')).toContainText('v0.1.0 on npm');
    for (const [name, href] of [
      ['Code for TND', 'https://github.com/lloydaq/TND-The-News-Detector'],
      ['Code for DataSentry', 'https://github.com/lloydaq/DataSentry'],
      ['Code for FlowCast', 'https://github.com/lloydaq/flowcast'],
      ['Demo for FlowCast', 'https://lloydaq.github.io/flowcast/'],
      ['Code for CampusSignal', 'https://github.com/lloydaq/CampusSignal-pro'],
      ['Code for Scamuraii', 'https://github.com/lloydaq/Scamuraii'],
      ['Code for Inkshift', 'https://github.com/lloydaq/inkshift'],
      ['npm for Inkshift', 'https://www.npmjs.com/package/inkshift'],
    ] as const)
      await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  });

  test('open their case studies, which lead back to them', async ({ page }) => {
    test.slow(); // Fifteen page loads.
    for (const [id, name] of [['tnd', 'TND'], ['datasentry', 'DataSentry'], ['flowcast', 'FlowCast'], ['campussignal', 'CampusSignal'], ['scamuraii', 'Scamuraii']] as const) {
      await open(page, '/');
      await page.getByRole('link', { name: `Case study of ${name}`, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/work/${id}/$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await page.getByRole('link', { name: 'Back to the works' }).click();
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test('show the real screenshot on keyboard focus, in the current theme', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Touch screens have a button, tested below.');
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, '/');
    const plate = page.locator('#tnd .plate__link');
    const shot = page.locator('#tnd .plate__shot');
    await expect(shot).toHaveCSS('clip-path', /^inset\(0px 0px 100%( 0px)?\)$/);
    await page.keyboard.press('Tab');
    await plate.focus();
    await expect(shot).toHaveCSS('clip-path', 'inset(0px)');
    await expect(shot.locator('img')).toHaveAttribute('src', '/tnd/tnd-results-dark.png');
    await page.keyboard.press('t');
    await expect(shot.locator('img')).toHaveAttribute('src', '/tnd/tnd-results-light.png');
  });

  test('show it to a pointer that comes to them, not to one the page scrolls under', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Touch screens have a button, tested below.');
    await open(page, '/');
    const plate = page.locator('#tnd');
    const top = await plate.evaluate((el) => el.getBoundingClientRect().top);
    await page.mouse.move(300, 400);
    await page.mouse.wheel(0, top - 100);
    await expect.poll(() => plate.evaluate((el) => el.matches(':hover'))).toBe(true);
    // Longer than the wipe takes to start and finish.
    await page.waitForTimeout(700);
    await expect(plate.locator('.plate__shot')).toHaveCSS('clip-path', /^inset\(0px 0px 100%( 0px)?\)$/);
    await page.mouse.move(330, 420, { steps: 4 });
    await expect(plate.locator('.plate__shot')).toHaveCSS('clip-path', 'inset(0px)');
    await page.mouse.move(5, 5);
    await expect(plate.locator('.plate__shot')).toHaveCSS('clip-path', /^inset\(0px 0px 100%( 0px)?\)$/);
  });

  test('show it with a button where there is no hover, and only then download it', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'Touch emulation, checked in Chromium.');
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const shots: { url: string; bytes: number }[] = [];
    page.on('response', async (r) => {
      if (/\.(avif|webp|png)$/.test(r.url()) && !r.url().includes('/portrait/')) shots.push({ url: r.url(), bytes: (await r.body()).length });
    });
    await open(page, '/');
    const button = page.locator('#tnd').getByRole('button', { name: 'Show screenshot of TND' });
    await button.scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    expect(shots).toEqual([]);
    await button.tap();
    await expect(page.locator('#tnd .plate__shot')).toHaveCSS('clip-path', 'inset(0px)');
    await expect.poll(() => shots.length).toBeGreaterThan(0);
    expect(shots.every((s) => s.url.endsWith('.avif') && s.bytes < 100 * 1024)).toBe(true);
    await page.getByRole('button', { name: 'Show the print of TND' }).tap();
    await expect(page.locator('#tnd .plate__shot')).toHaveCSS('clip-path', /^inset\(0px 0px 100%( 0px)?\)$/);
    await context.close();
  });

  test('carry titles that fill their plates and never leave them', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'Layout is checked once, in Chromium.');
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/');
      const titles = await page.locator('.plate').evaluateAll((plates) =>
        plates.map((plate) => {
          const range = document.createRange();
          range.selectNodeContents(plate.querySelector('.straddle__word')!);
          const word = range.getBoundingClientRect();
          return { id: plate.id, left: word.left, right: word.right, share: word.width / plate.getBoundingClientRect().width };
        }),
      );
      expect(titles).toHaveLength(6);
      for (const { id, left, right, share } of titles) {
        expect(left, `${id} at ${width}`).toBeGreaterThanOrEqual(0);
        expect(right, `${id} at ${width}`).toBeLessThanOrEqual(width);
        expect(share, `${id} at ${width}`).toBeGreaterThan(0.4);
      }
    }
    await page.close();
  });

  test('Inkshift’s plate is the library: a press turns the page', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/#inkshift');
    await page.getByRole('button', { name: /Try Inkshift/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test('each figure leads to the place that states it', async ({ page }) => {
  await open(page, '/');
  const links = await page.locator('.evidence__list a').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  expect(links).toHaveLength(6);
  const stated: Record<string, RegExp> = {
    '/work/tnd/': /\b159\b/,
    '/work/datasentry/': /\b20 of 180\b/,
    '/work/flowcast/': /\b2\.64\b/,
    '/work/campussignal/': /\b1,410\b/,
    '/work/scamuraii/': /\btop 10\b/,
  };
  for (const [path, figure] of Object.entries(stated)) {
    const id = links.find((href) => href.startsWith(path))!.split('#')[1]!;
    await open(page, `${path}#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(page.locator(`#${id}`)).toContainText(figure, { useInnerText: true });
  }
});

test('the chronology is in order and scrolls from the keyboard', async ({ page }) => {
  await open(page, '/');
  const track = page.getByRole('list', { name: 'Milestones, latest first' });
  const titles = await track.getByRole('heading').allInnerTexts();
  expect(titles).toHaveLength(12);
  expect(titles[0]).toBe('ForgeX 2026: top 10');
  expect(titles.at(-1)).toContain('SSLC');
  await track.focus();
  // Safari scrolls to what has focus a moment later, and a key in between would cancel that.
  await expect(track).toBeInViewport();
  await page.keyboard.press('End');
  await expect(track.getByRole('heading', { name: /SSLC/ })).toBeInViewport();
  await page.keyboard.press('Home');
  await expect(track.getByRole('heading', { name: 'ForgeX 2026: top 10' })).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Later' })).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', { name: 'Earlier' }).click();
  await expect.poll(() => track.evaluate((e) => e.scrollLeft)).toBeGreaterThan(100);
});

test('the index of materials points at the works that use them', async ({ page }) => {
  await open(page, '/');
  const index = page.locator('#engineering');
  await expect(index.getByRole('link', { name: /: PyTorch in FlowCast$/ })).toHaveAttribute('href', '/work/flowcast/');
  await expect(index.getByRole('link', { name: /^Java on the résumé/ })).toHaveAttribute('href', '/resume/');
  await expect(index.getByRole('link', { name: /: Java in/ })).toHaveCount(0);
  // No levels, no percentages.
  expect(await index.innerText()).not.toMatch(/%|expert|advanced|beginner/i);
});

test('contact holds every way to reach him, and both résumés download', async ({ page, request }) => {
  await open(page, '/');
  const contact = page.locator('#contact');
  await expect(contact.getByRole('link', { name: 'lloyd25dsouza@gmail.com' })).toHaveAttribute('href', 'mailto:lloyd25dsouza@gmail.com');
  await expect(contact.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/lloydaq');
  await expect(contact.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/lloyddso');
  for (const pdf of ['/lloyd-dsouza-resume.pdf', '/lloyd-dsouza-resume-detailed.pdf']) {
    const file = await request.get(pdf);
    expect(file.status()).toBe(200);
    expect((await file.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('copy email reports the result', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only in Playwright.');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/#contact');
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lloyd25dsouza@gmail.com');
});

test('the page stays short: 12 screens on a desktop, 16 on a phone, 1,200 words', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Measured once, in Chromium.');
  for (const [width, height, most, touch] of [[1440, 900, 12, false], [390, 844, 16, true]] as const) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    await open(page, '/');
    expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight), `${width}px`).toBeLessThanOrEqual(most);
    expect(await page.evaluate(() => document.querySelector('main')!.innerText.split(/\s+/).length)).toBeLessThanOrEqual(1200);
    await context.close();
  }
});

test.describe('without moving art', () => {
  const running = (page: import('@playwright/test').Page) => page.$$eval('canvas', (cs) => cs.filter((c) => c.dataset.running === 'true').length);

  test('reduced motion hangs one finished frame', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    const canvas = page.locator('.work--tnd canvas');
    await canvas.scrollIntoViewIfNeeded();
    await expect(page.locator('.work--tnd .art')).toHaveAttribute('data-hung', 'true');
    const frame = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    expect(first.length).toBeGreaterThan(20_000);
    await page.mouse.move(300, 300);
    await page.waitForTimeout(400);
    expect(await frame()).toBe(first);
    expect(await running(page)).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test('without canvas the posters stay, and nothing breaks', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await open(page, '/');
    await page.locator('.work--tnd .art').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await expect(page.locator('.work--tnd .art')).not.toHaveAttribute('data-hung');
    // The poster paints something: the drawing has a size, so its file was found.
    const poster = page.locator('.work--tnd .art__poster').filter({ visible: true }).locator('use');
    expect(await poster.evaluate((u: SVGUseElement) => u.getBBox().width)).toBeGreaterThan(200);
    await page.getByRole('button', { name: /Switch to/ }).click();
    expect(errors).toEqual([]);
  });

  test('each still comes in the shape of its frame: a plate on the wall, a wide cover on a study', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const shown = () => page.locator('.art[data-art="tnd"] use').filter({ visible: true }).evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    await open(page, '/');
    expect(await shown()).toEqual(['/art/tnd.svg#art']);
    await open(page, '/work/tnd/');
    expect(await shown()).toEqual(['/art/tnd-wide.svg#art']);
    const box = await page.locator('.case-cover use').filter({ visible: true }).evaluate((u: SVGUseElement) => u.getBBox().width);
    expect(box).toBeGreaterThan(1000);
  });

  test('art off the screen does not run', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '/');
    const print = page.locator('.work--tnd canvas');
    await print.scrollIntoViewIfNeeded();
    await expect(print).toHaveAttribute('data-running', 'true');
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(print).toHaveAttribute('data-running', 'false');
  });
});

test('keyboard focus shows on every plate, with motion on', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard focus, checked on desktop.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  const ring = (selector: string) =>
    page.locator(selector).evaluate((e) => {
      const s = getComputedStyle(e, '::after');
      return `${s.content} ${s.borderTopWidth} ${s.outlineWidth} ${s.zIndex}`;
    });
  for (const id of WORKS) {
    await page.locator(`#${id} .plate__link`).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(await ring(`#${id} .plate__link`), id).toBe('"" 3px 3px 3');
  }
  await open(page, '/work/tnd/');
  await page.locator('.next-work__link').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(await ring('.next-work__link')).toBe('"" 3px 3px 3');
});

test.describe('glass', () => {
  test('a label lies over its print on wide screens, and never over a title', async ({ page }) => {
    for (const width of [360, 768, 1024, 1280, 1440, 1920, 2560, 3840]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/');
      const found = await page.evaluate(() => {
        const box = (e: Element) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return range.getBoundingClientRect();
        };
        const meet = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        const titles = Array.from(document.querySelectorAll('.works .straddle__word, .works h2'));
        return Array.from(document.querySelectorAll('.work')).map((work) => {
          const label = work.querySelector('.work__label')!.getBoundingClientRect();
          return {
            work: work.className,
            covers: titles.filter((t) => meet(label, box(t))).map((t) => t.textContent),
            onPrint: meet(label, work.querySelector('.plate__print')!.getBoundingClientRect()),
            inside: label.left >= 0 && label.right <= document.documentElement.clientWidth,
          };
        });
      });
      expect(found).toHaveLength(6);
      for (const work of found) {
        expect(work.covers, `${work.work} at ${width}`).toEqual([]);
        expect(work.inside, `${work.work} at ${width}`).toBe(true);
        expect(work.onPrint, `${work.work} at ${width}`).toBe(width >= 1024);
      }
    }
  });

  test('the bar is dark over the hero in both themes, then follows the theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/');
    const bar = page.locator('.site-header');
    await expect(bar).toHaveCSS('color', 'rgb(243, 238, 228)');
    await page.locator('#projects').evaluate((e) => window.scrollTo(0, (e as HTMLElement).offsetTop + 100));
    await expect(bar).toHaveCSS('color', 'rgb(21, 19, 15)');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).toHaveCSS('color', 'rgb(243, 238, 228)');
  });

  test('is solid for a visitor who asks for more contrast', async ({ page }) => {
    await page.emulateMedia({ contrast: 'more' });
    await open(page, '/');
    for (const pane of ['.site-header', '.work--tnd .work__label']) {
      const style = await page.locator(pane).evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).backdropFilter]);
      expect(style[0], pane).toMatch(/^rgb\(/);
      expect(['none', undefined], pane).toContain(style[1]);
    }
  });
});

test.describe('ambient light', () => {
  const lights = (page: Page) =>
    page.locator('.glow').evaluateAll((els) =>
      els
        .filter((e) => getComputedStyle(e).display !== 'none')
        .map((e) => {
          const style = getComputedStyle(e);
          return { at: e.className.split('--')[1], z: style.zIndex, playing: e.getAnimations().map((a) => a.playState), properties: e.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k))) };
        }),
    );

  test('three lights behind the page, moving by transform and opacity, and only while on screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/');
    const cover = page.locator('.glow--cover');
    await expect(cover).toHaveAttribute('data-seen', 'true');
    const found = await lights(page);
    expect(found.map((l) => l.at)).toEqual(['cover', 'flowcast', 'inkshift']);
    expect(found.map((l) => l.z)).toEqual(['-1', '-1', '-1']);
    expect(found.map((l) => l.playing)).toEqual([['running'], ['paused'], ['paused']]);
    const moved = new Set(found.flatMap((l) => l.properties).filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p)));
    expect([...moved].sort()).toEqual(['opacity', 'transform']);

    await page.locator('#inkshift').scrollIntoViewIfNeeded();
    await expect(cover).not.toHaveAttribute('data-seen', 'true');
    await expect(page.locator('.glow--inkshift')).toHaveAttribute('data-seen', 'true');
    expect((await lights(page)).find((l) => l.at === 'cover')!.playing).toEqual(['paused']);
  });

  test('two still lights on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '/');
    const found = await lights(page);
    expect(found.map((l) => l.at)).toEqual(['cover', 'flowcast']);
    expect(found.flatMap((l) => l.playing)).toEqual([]);
  });

  test('still for reduced motion and for the motion switch', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    expect((await lights(page)).flatMap((l) => l.playing)).toEqual([]);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect.poll(async () => (await lights(page))[0]!.playing).toEqual(['running']);
    await page.keyboard.press('m');
    await expect.poll(async () => (await lights(page)).flatMap((l) => l.playing)).toEqual([]);
  });
});
