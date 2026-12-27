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

test('the samurai is whole beside the words, and nothing lies on its face', async ({ page }) => {
  // At rest: it settles into place for a second when motion is on.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [2560, 1600]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    const found = await page.evaluate(() => {
      const img = document.querySelector<HTMLImageElement>('.cover__figure img')!;
      const box = img.getBoundingClientRect();
      const part = (x0: number, x1: number, y0: number, y1: number) => ({ left: box.left + x0 * box.width, right: box.left + x1 * box.width, top: box.top + y0 * box.height, bottom: box.top + y1 * box.height });
      // Horns to chin; and the blade at the height of the name, as shares of the picture.
      const face = part(0.29, 0.64, 0.01, 0.36);
      const blade = part(0.03, 0.2, 0.08, 0.36);
      const words = Array.from(document.querySelectorAll('.site-header, .cover__scroll, .cover__words > *')).map((e) => {
        // The words themselves, not the empty end of their line.
        const range = document.createRange();
        range.selectNodeContents(e);
        return { name: e.className, box: e.matches('.cover__words > *') ? range.getBoundingClientRect() : e.getBoundingClientRect() };
      });
      const over = (p: typeof face) => words.filter(({ box: r }) => r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top).map((w) => w.name);
      // The blade leans: its box and the name's may share a corner, so only the tip counts beside the first line.
      return { face: over(face), blade: over({ ...blade, right: blade.left + 0.02 * box.width, bottom: blade.top + 0.04 * box.height }), wide: innerWidth >= 1024, inside: face.left >= 0 && face.right <= innerWidth, loaded: img.currentSrc };
    });
    expect(found.face, `${width}x${height}`).toEqual([]);
    if (found.wide) expect(found.blade, `${width}x${height}`).toEqual([]);
    expect(found.inside, `${width}x${height}`).toBe(true);
    expect(found.loaded).toMatch(/\/figures\/samurai-\d+\.(avif|webp)$/);
  }
});

test('no word on the cover is cut off or covered on a small, short or zoomed screen', async ({ page }) => {
  for (const [width, height] of [[320, 256], [320, 568], [320, 640], [352, 624], [360, 640], [375, 667], [390, 664], [844, 390], [1024, 640], [1280, 640]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    const found = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const [stage, words, scroll, last] = [box('.cover__stage'), document.querySelector('.cover__words')!, box('.cover__scroll'), box('.cover__open')];
      const over = scroll.width > 0 && scroll.left < last.right && scroll.top < last.bottom && scroll.bottom > last.top;
      return { below: last.bottom <= stage.bottom, above: words.firstElementChild!.getBoundingClientRect().top >= box('.site-header').bottom, over };
    });
    expect(found, `${width}x${height}`).toEqual({ below: true, above: true, over: false });
  }
});

test.describe('the way in', () => {
  const timeline = (page: Page) => page.evaluate(() => CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 100%'));
  const look = (page: Page) =>
    page.evaluate(() => {
      const opacity = (s: string) => Number(getComputedStyle(document.querySelector(s)!).opacity);
      return { scale: Number(getComputedStyle(document.querySelector('.cover__figure')!).scale.replace('none', '1')), words: opacity('.cover__words'), fire: opacity('.cover__fire') };
    });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`goes in by scrolling, comes back the same way, and leaves the works clear (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
      await open(page, '/');
      test.skip(!(await timeline(page)), 'No scroll timelines here: the cover is an ordinary first screen.');
      expect(await look(page)).toEqual({ scale: 1, words: 1, fire: 0 });
      const at = async (share: number) => {
        await page.evaluate((k) => window.scrollTo({ top: k * 2.7 * innerHeight, behavior: 'instant' }), share);
        // The look follows with the next frames: wait until it holds still.
        let last = '';
        await expect.poll(async () => {
          const now = JSON.stringify(await look(page));
          const still = now === last;
          last = now;
          return still;
        }, { intervals: [150] }).toBe(true);
        return look(page);
      };
      const sizes = [];
      for (const share of [0.07, 0.14, 0.21, 0.28, 0.35]) sizes.push((await at(share)).scale);
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
      expect(sizes[4]).toBeGreaterThan(8);
      expect((await look(page)).words).toBe(0);
      await expect.poll(async () => (await look(page)).fire).toBe(1);
      // Through the eye: nothing of the figure is left, and the works have not begun.
      await at(0.628);
      const [left, works] = await page.evaluate(() => [Number(getComputedStyle(document.querySelector('.cover__figure')!).opacity), document.querySelector('#projects')!.getBoundingClientRect().top - innerHeight]);
      expect(left).toBeLessThan(0.3);
      expect(works).toBeGreaterThanOrEqual(-1);
      // And at the end of the way they lie over all of it, and can be clicked.
      await at(1);
      const reach = await page.evaluate(() => [0.1, 0.5, 0.95].map((y) => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight * y)!.closest('.cover'))));
      expect(reach).toEqual([false, false, false]);
      await at(0);
      await expect.poll(() => look(page)).toEqual({ scale: 1, words: 1, fire: 0 });
    });
  }

  test('is not there with less motion: the works follow the first screen', async ({ page }) => {
    for (const how of ['system', 'switch']) {
      await page.emulateMedia({ reducedMotion: how === 'system' ? 'reduce' : 'no-preference' });
      await open(page, '/');
      if (how === 'switch') await page.keyboard.press('m');
      await expect.poll(() => page.evaluate(() => document.querySelector('#projects')!.getBoundingClientRect().top - innerHeight)).toBeLessThanOrEqual(1);
      const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      expect(moving, how).toBe(0);
    }
  });

  test('the motion switch keeps the place of whoever has read past it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Uses the keyboard shortcut.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '/');
    // A scene is longer than its still layout, so what holds is the scene in view and, back on, the exact place.
    for (const id of ['flowcast', 'evidence', 'practice', 'about', 'engineering', 'contact']) {
      const box = () => page.locator(`#${id}`).evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
      const middle = page.viewportSize()!.height / 2;
      await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(200);
      const before = await box();
      for (let i = 0; i < 2; i++) {
        await page.keyboard.press('m');
        await page.waitForTimeout(200);
        const now = await box();
        // Some engines scroll by whole pixels, and one of the still layout's is several of the scene's.
        expect(now.top, id).toBeLessThan(middle);
        expect(now.bottom, id).toBeGreaterThan(middle);
        // The still Chronology fits on the screen and keeps no more than its start.
        if (i) expect(Math.abs(now.top - before.top), id).toBeLessThanOrEqual(id === 'about' ? 100 : 12);
      }
    }
  });

  test('turning a phone keeps the scene that was being read', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'For phones.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '/');
    const { width, height } = page.viewportSize()!;
    for (const id of ['evidence', 'practice', 'about', 'engineering']) {
      const inView = () =>
        page.locator(`#${id}`).evaluate((e) => e.getBoundingClientRect().top < innerHeight / 2 && e.getBoundingClientRect().bottom > innerHeight / 2);
      await page.locator(`#${id}`).evaluate((e: HTMLElement) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) / 2, behavior: 'instant' }));
      await page.waitForTimeout(300);
      for (const size of [{ width: height, height: width }, { width, height }]) {
        await page.setViewportSize(size);
        await expect.poll(inView, `${id} at ${size.width}`).toBe(true);
        await page.waitForTimeout(300);
        expect(await inView(), `${id} at ${size.width}`).toBe(true);
      }
    }
  });

  test('the way to the résumé lands on it from inside the page too', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const from of ['/', '/#resume']) {
      await open(page, from);
      if (from === '/') await page.evaluate(() => (location.hash = 'resume'));
      const title = page.locator('#resume').getByRole('heading');
      await expect(title).toBeInViewport();
      await page.waitForTimeout(1200);
      const box = (await title.boundingBox())!;
      expect(box.y, from).toBeGreaterThan(60);
      expect(box.y, from).toBeLessThan(page.viewportSize()!.height * 0.8);
    }
  });

  test('on paper the page is a document, not its scenes', async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'PDF comes from desktop Chromium.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '/');
    const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page\b/g)!.length).toBeLessThan(25);
  });

  test('a keyboard that comes back to the cover sees where it is', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard, checked on desktop.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '/');
    await page.locator('.cover__scroll').focus();
    await page.evaluate(() => window.scrollTo({ top: 1.9 * innerHeight, behavior: 'instant' }));
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('.cover').getByRole('link', { name: 'Résumé' })).toBeFocused();
    await expect.poll(async () => (await look(page)).words).toBe(1);
  });
});

test('every print opens as it arrives, in a shape of its own', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'It shows the prints open: no scroll timelines there.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  const shapes = new Set<string>();
  for (const print of await page.locator('.plate__print > .art').all()) {
    const clip = () => print.evaluate((e) => getComputedStyle(e).clipPath);
    const put = (share: number) =>
      print.evaluate((e, s) => window.scrollBy({ top: e.closest('.plate')!.getBoundingClientRect().top - innerHeight * s, behavior: 'instant' }), share);
    await put(0.7);
    await page.waitForTimeout(100);
    const early = await clip();
    await put(0.5);
    await expect.poll(clip).not.toBe(early);
    shapes.add(early);
  }
  expect(shapes.size).toBe(6);
});

test('a title is whole where a link lands on it, and never lies on what follows it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [width, height] of [[390, 844], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    for (const id of ['evidence', 'practice', 'about', 'engineering', 'contact']) {
      const title = page.locator(`#${id} h2`);
      await page.evaluate((to) => document.getElementById(to)!.scrollIntoView({ behavior: 'instant' }), id);
      await expect.poll(() => title.evaluate((e) => getComputedStyle(e).clipPath), { message: `${id} at ${width}` }).toMatch(/^(none|inset\(-[\d.]+px (calc\(0% - [\d.]+px\)|-[\d.]+px) -[\d.]+px( -[\d.]+px)?\))$/);
      expect(await title.evaluate((e) => getComputedStyle(e).transform), id).toBe('none');
      // These two open with a picture.
      if (id !== 'evidence' && id !== 'practice') expect((await title.boundingBox())!.y, `${id} at ${width}`).toBeLessThan(height * 0.45);
    }
  }
});

test('the other figures wait until they are near, and say nothing to a screen reader', async ({ page }) => {
  const fetched: string[] = [];
  page.on('request', (r) => r.url().includes('/figures/') && fetched.push(r.url()));
  await open(page, '/');
  await page.waitForLoadState('networkidle');
  // The fire is behind the eyes, on the first screen.
  expect(fetched.filter((url) => !/samurai|fire/.test(url))).toEqual([]);
  for (const [section, name] of [['.evidence__figurehead', 'hood'], ['.practice__view', 'dusk'], ['.materials__dragon', 'dragon'], ['.crack', 'crack'], ['.contact__figure', 'robot']] as const) {
    const img = page.locator(`${section} img`).first();
    await expect(img).toHaveAttribute('alt', '');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).currentSrc)).toContain(name);
    await expect.poll(() => img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});

test('the samurai is preloaded with the same choices the page makes, and fetched once', async ({ browser, browserName }) => {
  for (const [width, height, deviceScaleFactor] of [[360, 740, 2], [390, 664, 3], [412, 839, 2.625], [768, 1024, 2], [1440, 900, 1]] as const) {
    const phone = browserName === 'chromium' && width < 1000 ? { isMobile: true, hasTouch: true } : {};
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, ...phone });
    const page = await context.newPage();
    const fetched: string[] = [];
    page.on('request', (r) => r.url().includes('/figures/samurai') && fetched.push(r.url()));
    await open(page, '/');
    await page.waitForLoadState('networkidle');
    const preload = page.locator('link[rel="preload"][as="image"]');
    const source = page.locator('.cover__figure source');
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
    const bottom = await page.locator('.cover__stage').evaluate((e) => e.getBoundingClientRect().bottom);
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
    // The wheel moves the page 0.7 of what it turns (glide.ts).
    await page.mouse.wheel(0, (top - 100) / 0.7);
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
      if (/\.(avif|webp|png)$/.test(r.url()) && !r.url().includes('/figures/')) shots.push({ url: r.url(), bytes: (await r.body()).length });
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
  // The page carries the row along where scrolling can drive it; elsewhere the row scrolls by itself.
  await expect.poll(() => track.evaluate((e) => e.firstElementChild!.getBoundingClientRect().left)).toBeLessThan(-100);
  // Two quick presses are two milestones.
  await track.focus();
  await page.keyboard.press('Home');
  await expect(page.getByRole('button', { name: 'Later' })).toHaveAttribute('aria-disabled', 'true');
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: 'Earlier' }).evaluate((e: HTMLElement) => {
    e.click();
    setTimeout(() => e.click(), 120);
  });
  await expect
    .poll(() => track.evaluate((e) => e.children[2]!.getBoundingClientRect().left))
    .toBeLessThan(260);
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

test('the page stays short: 31 screens on a desktop, 38 on a phone, fewer without motion, 1,200 words', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Measured once, in Chromium.');
  for (const [width, height, most, still, touch] of [[1440, 900, 31, 16, false], [390, 844, 38, 22, true]] as const) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    const screens = () => page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
    await open(page, '/');
    expect(await screens(), `${width}px`).toBeLessThanOrEqual(most);
    expect(await page.evaluate(() => document.querySelector('main')!.innerText.split(/\s+/).length)).toBeLessThanOrEqual(1200);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await screens(), `${width}px, still`).toBeLessThanOrEqual(still);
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
    await expect.poll(shown).toEqual(['/art/tnd.svg#art']);
    await open(page, '/work/tnd/');
    await expect.poll(shown).toEqual(['/art/tnd-wide.svg#art']);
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
