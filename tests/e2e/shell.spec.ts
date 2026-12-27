import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { collectErrors, open } from './helpers';

test.describe('theme', () => {
  test('is day by default, night if the system asks, and remembers a choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, '/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    // Until the visitor chooses, it follows the system.
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Switch to day theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await open(page, '/work/tnd/');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f3eee4');
  });

  test('the theme switch bleeds ink across the whole page', async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await open(page, '/');
    const supported = await page.evaluate(
      () => typeof document.startViewTransition === 'function' && 'pseudoElement' in KeyframeEffect.prototype,
    );
    // Click by position: a locator click would scroll the sticky header first.
    const box = (await page.locator('.theme-toggle').boundingBox())!;
    const press = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const settled = () => expect(page.locator('html')).not.toHaveClass(/ink-transition/);

    await press();
    if (supported) {
      // The splat mask animates the new snapshot and covers the viewport by the end.
      const ink = await page.waitForFunction(() => {
        const a = document.getAnimations().find((x) => (x.effect as KeyframeEffect | null)?.pseudoElement === '::view-transition-new(root)');
        if (!a) return null;
        const frames = (a.effect as KeyframeEffect).getKeyframes();
        return { layers: String(frames.at(-1)?.maskSize).split(',').length, duration: a.effect?.getTiming().duration };
      });
      expect(await ink.jsonValue()).toEqual({ layers: 2, duration: 900 });
    }
    await settled();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

    // Pressed again mid-spread, the ink pulls back and the old theme stays.
    await press();
    await page.waitForTimeout(300);
    await press();
    await settled();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Three quick presses end on the other theme.
    await press();
    await press();
    await press();
    await settled();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    expect(errors).toEqual([]);
  });

  test('the artwork is repainted in the new theme, in the same step', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/');
    await page.locator('.work--inkshift .art').scrollIntoViewIfNeeded();
    await expect(page.locator('.work--inkshift .art')).toHaveAttribute('data-hung', 'true');
    // Mean lightness of the strokes on the canvas: dark ink by day, light by night.
    const strokes = () =>
      page.locator('.work--inkshift canvas').evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
        let sum = 0;
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 200) [sum, n] = [sum + data[i + 1]!, n + 1];
        return sum / n;
      });
    expect(await strokes()).toBeLessThan(90);
    await page.getByRole('button', { name: 'Switch to night theme' }).click();
    expect(await strokes()).toBeGreaterThan(165);
  });

  test('with reduced motion it switches at once', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await open(page, '/');
    await page.getByRole('button', { name: 'Switch to day theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).not.toHaveClass(/ink-transition|theme-fade/);
  });

  test('a press that comes before the script still counts', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    await page.route('**/assets/*.js', async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Switch to night theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    release();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('command palette', () => {
  const field = (page: import('@playwright/test').Page) => page.getByRole('combobox');

  test('opens by key, by Ctrl+K and by its button, and gives focus back', async ({ page }) => {
    await open(page, '/');
    const button = page.locator('.tool--palette');
    for (const how of [() => page.keyboard.press('/'), () => page.keyboard.press('Control+k'), () => button.click()]) {
      await how();
      await expect(field(page)).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(button).toBeFocused();
    }
  });

  test('goes to a section, a case study and the résumé from the keyboard alone', async ({ page }) => {
    for (const [typed, url] of [
      ['materials', /\/#engineering$/],
      ['open flowcast', /\/work\/flowcast\/$/],
      ['resume', /\/resume\/$/],
    ] as const) {
      await open(page, '/');
      await page.keyboard.press('/');
      await expect(field(page)).toBeFocused();
      await page.keyboard.type(typed);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(url);
    }
  });

  test('switches theme, stills motion, and says who he is', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/resume/');
    await page.keyboard.press('/');
    await field(page).fill('theme');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.keyboard.press('/');
    await field(page).fill('motion');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    await field(page).fill('whoami');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('Last confirmed');
  });

  test('says each work’s status and caveat as it is picked out', async ({ page }) => {
    await open(page, '/resume/');
    await page.keyboard.press('/');
    const said = page.getByRole('dialog').getByRole('status');
    for (const [name, caveat] of [
      ['TND', 'Not deployed'],
      ['DataSentry', 'Not deployed'],
      ['FlowCast', 'not live traffic'],
      ['CampusSignal', 'fictional demo colleges'],
      ['Scamuraii', 'expired on 6 December 2026'],
      ['Inkshift', 'v0.1.0 on npm'],
    ] as const) {
      await field(page).fill(name);
      await expect(page.getByRole('option', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
      await expect(said, name).toContainText(caveat);
    }
  });

  test('arrows walk the whole list and wrap, with the picked option always in view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    await page.keyboard.press('/');
    await expect(field(page)).toBeFocused();
    const options = page.getByRole('option');
    const count = await options.count();
    const first = await options.first().getAttribute('id');
    for (let i = 0; i < count; i++) {
      const picked = page.locator('[role="option"][aria-selected="true"]');
      await expect(picked).toHaveCount(1);
      await expect(picked).toBeInViewport({ ratio: 0.9 });
      await expect(field(page)).toHaveAttribute('aria-activedescendant', (await picked.getAttribute('id'))!);
      await page.keyboard.press('ArrowDown');
    }
    await expect(field(page)).toHaveAttribute('aria-activedescendant', first!);
  });

  test('is accessible, open', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await open(page, '/');
      await page.keyboard.press('/');
      await expect(field(page)).toBeFocused();
      const { violations } = await new AxeBuilder({ page }).include('.palette').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    }
  });

  test('old links to the terminal open it', async ({ page }) => {
    await open(page, '/#terminal');
    await expect(field(page)).toBeFocused();
  });

  test('copies a plain-text summary with absolute links', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only in Playwright.');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page, '/');
    await page.keyboard.press('/');
    await field(page).fill('copy summary flowcast');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog').getByRole('status')).toHaveText('Summary of FlowCast copied.');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain(`Case study: ${new URL(page.url()).origin}/work/flowcast/`);
    expect(text).toContain('Code: https://github.com/lloydaq/flowcast');
  });
});

test.describe('keys', () => {
  test('single keys can be turned off, and Ctrl+K still works', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/resume/');
    await page.keyboard.press('/');
    await page.getByRole('combobox').fill('shortcuts');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('shortcuts are off');
    await open(page, '/');
    await page.keyboard.press('t');
    await page.keyboard.press('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('combobox')).toBeFocused();
  });

  test('a palette jump takes the keyboard to the section', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('/');
    await expect(page.getByRole('combobox')).toBeFocused();
    await page.keyboard.type('contact');
    await page.keyboard.press('Enter');
    await expect(page.locator('#contact')).toBeFocused();
  });

  test('t, m and g + a letter work anywhere, and not in a field', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, '/work/tnd/');
    const html = page.locator('html');
    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('m');
    await expect(html).toHaveAttribute('data-motion', 'reduce');
    await page.keyboard.press('m');
    await expect(html).not.toHaveAttribute('data-motion');
    // Typed at once, before the palette's code has arrived: it is a search, not the shortcut.
    await page.keyboard.press('/');
    await page.keyboard.type('tnd');
    await expect(page.getByRole('combobox')).toHaveValue('tnd');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Escape');
    await page.keyboard.press('g');
    await page.keyboard.press('c');
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(page.getByRole('heading', { name: 'Contact', level: 2 })).toBeInViewport();
  });

  test('the skip link is the first stop and lands on the content', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari tabs to links only with a system setting.');
    await open(page, '/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.locator('main a:focus, main button:focus')).toHaveCount(1);
  });

  test('the old cheat code hurries the art and says so', async ({ page }) => {
    await open(page, '/');
    for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'])
      await page.keyboard.press(key);
    await expect(page.locator('.toast')).toContainText('The old code still works');
  });
});

test('the motion switch stills every page, is remembered, and turns back on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  await page.locator('.work--tnd canvas').scrollIntoViewIfNeeded();
  await expect(page.locator('.work--tnd canvas')).toHaveAttribute('data-running', 'true');
  await page.keyboard.press('m');
  await expect(page.locator('.work--tnd canvas')).toHaveAttribute('data-running', 'false');
  expect(await page.evaluate(() => localStorage.getItem('motion'))).toBe('reduce');
  await open(page, '/work/tnd/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press('m');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion');
  expect(await page.evaluate(() => localStorage.getItem('motion'))).toBeNull();
});

test.describe('page transitions', () => {
  test('moving between home and a case study is a view transition, with one title and one plate morphing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Cross-page view transitions are checked in Chromium.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const w = window as unknown as { __reveal: string };
      w.__reveal = 'none';
      addEventListener('pagereveal', (e) => {
        w.__reveal = (e as Event & { viewTransition: unknown }).viewTransition ? 'transition' : 'plain';
      });
    });
    await open(page, '/#projects');
    // Registered after the app's own listener, so it sees the name the app has just set.
    await page.evaluate(() =>
      addEventListener('pageswap', () => {
        const named = Array.from(document.querySelectorAll<HTMLElement>('[data-morph]')).filter(
          (el) => el.style.viewTransitionName,
        ).length;
        sessionStorage.setItem('named-on-swap', String(named));
      }),
    );
    await page.getByRole('link', { name: 'Case study of DataSentry' }).click();
    await expect(page).toHaveURL(/\/work\/datasentry\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __reveal: string }).__reveal)).toBe('transition');
    // Only the work that was opened carried shared names as the page left: its title and plate.
    expect(await page.evaluate(() => sessionStorage.getItem('named-on-swap'))).toBe('2');
    await expect(page.locator('.case-cover .straddle')).toHaveCSS('view-transition-name', 'title-datasentry');
    // And back: a transition again; once it ends, no work keeps a name.
    await page.getByRole('link', { name: 'Back to the works' }).click();
    await expect(page).toHaveURL(/\/#datasentry$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __reveal: string }).__reveal)).toBe('transition');
    await expect
      .poll(() => page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-morph]')).filter((el) => el.style.viewTransitionName).length))
      .toBe(0);
  });

  test('with reduced motion pages load without a transition', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Cross-page view transitions are checked in Chromium.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      addEventListener('pagereveal', (e) => {
        (window as unknown as { __reveal: string }).__reveal = (e as Event & { viewTransition: unknown }).viewTransition
          ? 'transition'
          : 'plain';
      });
    });
    await open(page, '/#projects');
    await page.getByRole('link', { name: 'Case study of DataSentry' }).click();
    await expect(page).toHaveURL(/\/work\/datasentry\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __reveal?: string }).__reveal)).toBe('plain');
  });
});

test.describe('desktop motion', () => {
  test.beforeEach(({ isMobile }) => test.skip(isMobile, 'For a mouse on a wide screen.'));

  const y = (page: Page) => page.evaluate(() => window.scrollY);
  /** Opens a page and wakes the effects with the mouse. */
  const wake = async (page: Page, path = '/') => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, path);
    await page.mouse.move(700, 300);
    await page.mouse.move(710, 310);
    await expect(page.locator('html')).toHaveClass(/lenis/);
  };

  test('the wheel glides to the same place the browser would go', async ({ page }) => {
    await wake(page);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => y(page)).toBeGreaterThan(0);
    await expect.poll(() => y(page)).toBe(600);
    // The keyboard scrolls as ever, and ends a glide under way.
    await page.mouse.wheel(0, 2000);
    await expect.poll(() => y(page)).toBeGreaterThan(700);
    await page.keyboard.press('Home');
    await expect.poll(() => y(page)).toBe(0);
    await page.waitForTimeout(400);
    expect(await y(page)).toBe(0);
    await page.keyboard.press('PageDown');
    await expect.poll(() => y(page)).toBeGreaterThan(600);
    await page.keyboard.press('End');
    await expect.poll(() => page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - scrollY))).toBeLessThanOrEqual(1);
  });

  test('a link to a section glides to exactly where a jump lands, with its address and Back', async ({ page }) => {
    /** Where the page comes to rest: still for 300ms, away from the top. */
    const lands = () =>
      page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let at = window.scrollY;
            let since = performance.now();
            const look = () => {
              if (window.scrollY !== at || at === 0) {
                at = window.scrollY;
                since = performance.now();
              }
              if (performance.now() - since > 300) resolve(at);
              else requestAnimationFrame(look);
            };
            look();
          }),
      );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    const link = page.locator('.site-nav').getByRole('link', { name: 'Contact' });
    // With motion on, because the cover is longer then.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => document.querySelector('#contact')!.scrollIntoView({ behavior: 'instant' }));
    const jump = await lands();

    await page.goto('about:blank');
    await wake(page);
    await link.click();
    await page.waitForTimeout(120);
    expect(await y(page)).toBeLessThan(jump);
    expect(Math.abs((await lands()) - jump)).toBeLessThanOrEqual(1);
    expect(page.url()).toMatch(/#contact$/);
    // Again, now that the address already says so.
    await page.keyboard.press('Home');
    await expect.poll(() => y(page)).toBe(0);
    await link.click();
    expect(Math.abs((await lands()) - jump)).toBeLessThanOrEqual(1);
    await page.goBack();
    await expect.poll(() => y(page)).toBeLessThan(jump);
  });

  test('the palette scrolls its own list, and goes to a section at once', async ({ page }) => {
    await wake(page);
    await page.setViewportSize({ width: 1100, height: 420 });
    await page.keyboard.press('/');
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    await list.hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => Math.max(...Array.from(document.querySelectorAll('.palette__list, .palette__panel'), (e) => e.scrollTop)))).toBeGreaterThan(0);
    expect(await y(page)).toBe(0);
    await page.keyboard.type('materials');
    await page.keyboard.press('Enter');
    await expect(page.locator('#engineering')).toBeInViewport();
    await expect(page.locator('#engineering')).toBeFocused();
  });

  test('the main button leans, and its click area does not', async ({ page }) => {
    await wake(page);
    const button = page.getByRole('link', { name: 'View Projects' });
    const face = button.locator('.button__face');
    const box = (await button.boundingBox())!;
    const rest = (await face.boundingBox())!;
    expect(rest).toEqual(box);
    await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3, { steps: 4 });
    await expect.poll(async () => (await face.boundingBox())!.x - rest.x).toBeGreaterThan(4);
    const leant = (await face.boundingBox())!;
    expect(leant.x - rest.x).toBeLessThanOrEqual(6);
    expect(leant.y - rest.y).toBeLessThanOrEqual(4);
    expect(await button.boundingBox()).toEqual(box);
    // Just outside the frame, on the part of the face that leans out of it, there is no button.
    const hit = (dx: number) => page.evaluate(([px, py]) => Boolean(document.elementFromPoint(px!, py!)?.closest('.button')), [box.x + box.width + dx, box.y + box.height / 2]);
    expect(await hit(2)).toBe(false);
    expect(await hit(-2)).toBe(true);
    await page.mouse.move(700, 300);
    await expect.poll(async () => (await face.boundingBox())!.x).toBeCloseTo(rest.x, 0);
    // The second button beside it is not a magnet.
    expect(await page.locator('.cover .button:not(.button--primary) .button__face').count()).toBe(0);
  });

  test('neither runs with motion reduced, and the switch ends both at once', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => /\/glide-/.test(r.url()) && asked.push(r.url()));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/');
    await page.mouse.move(700, 300);
    await page.mouse.move(710, 310);
    await page.waitForTimeout(300);
    expect(asked).toEqual([]);

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await page.keyboard.press('m');
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    const button = (await page.getByRole('link', { name: 'View Projects' }).boundingBox())!;
    await page.mouse.move(button.x + button.width - 3, button.y + 5, { steps: 3 });
    await page.waitForTimeout(300);
    expect(await page.locator('.cover .button__face').boundingBox()).toEqual(button);
    await page.keyboard.press('m');
    await expect(page.locator('html')).toHaveClass(/lenis/);
  });
});

test('a phone never downloads the desktop effects', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Touch emulation, checked in Chromium.');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const asked: string[] = [];
  page.on('request', (r) => /\/glide-/.test(r.url()) && asked.push(r.url()));
  await open(page, '/');
  await page.getByRole('link', { name: 'View Projects' }).tap();
  await expect(page.locator('#projects')).toBeInViewport();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await context.close();
});
