import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  { name: 'home', path: '/' },
  { name: 'case study', path: '/work/tnd/' },
  { name: 'DataSentry case study', path: '/work/datasentry/' },
  { name: 'FlowCast case study', path: '/work/flowcast/' },
  { name: 'CampusSignal case study', path: '/work/campussignal/' },
  { name: 'Scamuraii case study', path: '/work/scamuraii/' },
  { name: 'résumé', path: '/resume/' },
  { name: 'detailed résumé', path: '/resume/full/' },
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
  return errors;
}

for (const { name, path } of pages) {
  test.describe(name, () => {
    test('loads without console errors, failed requests, or broken images', async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(path, { waitUntil: 'networkidle' });
      // Bring each lazy image into view and wait until it has decoded.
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
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      const levels = await page.$$eval('h1, h2, h3, h4', (hs) => hs.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
      const missingAlt = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.getAttribute('alt')).length);
      expect(missingAlt).toBe(0);
    });

    test('every in-page link points at an element that exists', async ({ page }) => {
      await page.goto(path);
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
      await page.goto(path);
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
        await page.goto(path, { waitUntil: 'networkidle' });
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

test.describe('home interactions', () => {
  test('identifies the owner and links to verified profiles', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Lloyd Dsouza/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("Lloyd Dsouza");
    await expect(page.locator('.hero').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/lloydaq');
    await expect(page.getByRole('link', { name: /View code: TND/ })).toHaveAttribute(
      'href',
      'https://github.com/lloydaq/TND-The-News-Detector',
    );
    await expect(page.getByRole('link', { name: /View code: DataSentry/ })).toHaveAttribute(
      'href',
      'https://github.com/lloydaq/DataSentry',
    );
    await expect(page.getByRole('link', { name: /View code: FlowCast/ })).toHaveAttribute(
      'href',
      'https://github.com/lloydaq/flowcast',
    );
    await expect(page.getByRole('link', { name: /Open the live demo: FlowCast/ })).toHaveAttribute(
      'href',
      'https://lloydaq.github.io/flowcast/',
    );
    await expect(page.getByRole('link', { name: /View code: CampusSignal/ })).toHaveAttribute(
      'href',
      'https://github.com/lloydaq/CampusSignal-pro',
    );
    await expect(page.getByRole('link', { name: 'lloyd25dsouza@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:lloyd25dsouza@gmail.com',
    );
    await expect(page.getByRole('link', { name: 'linkedin.com/in/lloyddso' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/lloyddso',
    );
  });

  test('hero actions reach their sections', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Explore projects/ }).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.getByRole('heading', { name: 'Projects', level: 2 })).toBeInViewport();
    await page.goto('/');
    await page.getByRole('link', { name: 'Contact me' }).click();
    await expect(page.getByRole('heading', { name: 'Contact', level: 2 })).toBeInViewport();
  });

  test('the pipeline diagram works with the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Narrow screens use the list layout, covered below.');
    await page.goto('/work/tnd/');
    const graph = page.getByRole('group', { name: 'TND analysis pipeline' });
    const selected = graph.getByRole('button', { pressed: true });
    await expect(selected).toContainText('Evidence search');
    await expect(page.locator('.pipeline__detail')).toContainText('in parallel');
    await selected.focus();
    await page.keyboard.press('ArrowRight');
    await expect(graph.getByRole('button', { pressed: true })).toContainText('Evidence text');
    await expect(page.locator('.pipeline__detail-title')).toHaveText('Evidence text');
  });

  test('the pipeline list opens specs inline on narrow screens', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/work/tnd/');
    const list = page.getByRole('list', { name: 'TND analysis pipeline' });
    await expect(list).toBeVisible();
    await expect(page.getByRole('group', { name: 'TND analysis pipeline' })).toBeHidden();
    await list.getByRole('button', { name: /Risk scoring/ }).click();
    await expect(list).toContainText('at 70 or above');
  });

  test('theme choice persists across reloads and pages', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.goto('/work/tnd/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f1f1ec');
  });

  test('the theme switch bleeds ink across the whole page', async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.goto('/', { waitUntil: 'networkidle' });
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

  test('with reduced motion the theme switches at once', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).not.toHaveClass(/ink-transition|theme-fade/);
  });

  test('follows the system theme on first visit', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('copy email button reports the result', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only in Playwright.');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#contact');
    await page.getByRole('button', { name: 'Copy email address' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lloyd25dsouza@gmail.com');
  });
});

test.describe('project screenshots', () => {
  const homeShots = (theme: 'dark' | 'light') => [
    `/tnd/tnd-results-${theme}.png`,
    `/datasentry/datasentry-overview-${theme}.png`,
    `/flowcast/flowcast-network-${theme}.png`,
    `/campussignal/campussignal-home-${theme}.png`,
    `/scamuraii/scamuraii-home-${theme}.png`,
    `/inkshift/inkshift-demo-${theme}.png`,
  ];
  const DARK = homeShots('dark');
  const LIGHT = homeShots('light');
  const shots = (page: Page) => page.locator('.plate:first-child .project__shot img');
  const sources = (page: Page) => shots(page).evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));

  test('all five applications are listed with their case studies', async ({ page }) => {
    const projectPages = [
      ['TND', /\/work\/tnd\/$/, 'TND'],
      ['DataSentry', /\/work\/datasentry\/$/, 'DataSentry'],
      ['FlowCast', /\/work\/flowcast\/$/, 'FlowCast'],
      ['CampusSignal', /\/work\/campussignal\/$/, 'CampusSignal'],
      ['Scamuraii', /\/work\/scamuraii\/$/, 'Scamuraii'],
    ] as const;
    for (const [name, url, h1] of projectPages) {
      await page.goto('/');
      await expect(page.locator('#projects').getByRole('heading', { name, level: 3 })).toBeVisible();
      await page.getByRole('link', { name: `Read the case study: ${name}` }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(h1);
    }
  });

  test('each case study links back to its own project on the home page', async ({ page }) => {
    for (const id of ['flowcast', 'campussignal', 'datasentry']) {
      await page.goto(`/work/${id}/`);
      await page.getByRole('link', { name: 'Back to the portfolio' }).click();
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test('switch with the theme toggle, without a reload, and persist', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await sources(page)).toEqual(DARK);

    const navigations: string[] = [];
    page.on('framenavigated', (f) => f === page.mainFrame() && navigations.push(f.url()));
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect.poll(() => sources(page)).toEqual(LIGHT);
    expect(navigations).toEqual([]);

    await page.reload();
    expect(await sources(page)).toEqual(LIGHT);
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.poll(() => sources(page)).toEqual(DARK);
  });

  test('follow the system theme until the visitor chooses', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    expect(await sources(page)).toEqual(LIGHT);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => sources(page)).toEqual(DARK);
  });

  test('keep their size when the theme changes', async ({ page }) => {
    await page.goto('/');
    const img = shots(page).first();
    await img.scrollIntoViewIfNeeded();
    // Layout size, not the on-screen box: the plate's scroll-driven tilt scales the box with
    // the scroll position, which is not what a theme swap must leave alone.
    const size = () => img.evaluate((el: HTMLImageElement) => ({ width: el.offsetWidth, height: el.offsetHeight }));
    const before = await size();
    await page.getByRole('button', { name: /Switch to/ }).click();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    expect(await size()).toEqual(before);
  });

  test('every screenshot is dark for the dark theme and light for the light theme', async ({ page }) => {
    await page.goto('/');
    const pairs = [
      ['tnd', ['tnd-home', 'tnd-results', 'tnd-evidence']],
      ['datasentry', ['datasentry-overview', 'datasentry-findings', 'datasentry-ml-checks']],
      ['flowcast', ['flowcast-network', 'flowcast-forecast', 'flowcast-models']],
      ['campussignal', ['campussignal-home', 'campussignal-issue', 'campussignal-notices']],
      ['scamuraii', ['scamuraii-home', 'scamuraii-call', 'scamuraii-coaching']],
      ['inkshift', ['inkshift-demo']],
    ].flatMap(([dir, names]) => (names as string[]).map((n) => `/${dir}/${n}`));
    // Mean luminance (0-255) of each file, measured in the browser.
    const luminance = (src: string) =>
      page.evaluate(async (url) => {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 100;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
        return sum / (data.length / 4);
      }, src);
    for (const base of pairs) {
      const dark = await luminance(`${base}-dark.png`);
      const light = await luminance(`${base}-light.png`);
      expect(dark, `${base}-dark.png`).toBeLessThan(90);
      expect(light, `${base}-light.png`).toBeGreaterThan(165);
    }
  });

  test('case study galleries follow the theme too', async ({ page }) => {
    for (const path of ['/work/tnd/', '/work/datasentry/', '/work/flowcast/', '/work/campussignal/', '/work/scamuraii/']) {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto(path);
      const imgs = page.locator('.case__gallery img');
      await expect(imgs).toHaveCount(3);
      const dark = await imgs.evaluateAll((els) => els.map((e) => e.getAttribute('src')));
      expect(dark.every((s) => s?.endsWith('-dark.png')), path).toBe(true);
      await page.getByRole('button', { name: 'Switch to light theme' }).click();
      await expect
        .poll(() => imgs.evaluateAll((els) => els.every((e) => e.getAttribute('src')?.endsWith('-light.png'))))
        .toBe(true);
      await page.evaluate(() => localStorage.clear());
    }
  });
});

test.describe('phone layout', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test('screenshots offer the full-size file for the current theme', async ({ page }) => {
    // The home page shows compact cards; case study galleries carry the full-size links.
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/work/tnd/');
    const links = page.locator('.case__gallery').getByRole('link', { name: 'Open full-size screenshot' });
    await expect(links).toHaveCount(3);
    await expect(links.first()).toBeVisible();
    await expect(links.first()).toHaveAttribute('href', '/tnd/tnd-results-light.png');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(links.first()).toHaveAttribute('href', '/tnd/tnd-results-dark.png');
  });

  test('the pipeline loop label does not overlap the first loop stage', async ({ page }) => {
    await page.goto('/work/tnd/');
    const list = page.getByRole('list', { name: 'TND analysis pipeline' });
    const label = await list.locator('.pipeline__loop-label').boundingBox();
    const stage = await list.getByRole('button', { name: /Evidence search/ }).boundingBox();
    expect(label!.y + label!.height).toBeLessThanOrEqual(stage!.y);
  });

  test('action buttons share each row instead of stacking at uneven widths', async ({ page }) => {
    await page.goto('/');
    const actions = page.locator('#tnd .stage__actions .button');
    const [a, b] = await Promise.all([actions.nth(0).boundingBox(), actions.nth(1).boundingBox()]);
    expect(Math.round(a!.width)).toBe(Math.round(b!.width));
  });
});

test('full-size screenshot links stay hidden on wider screens', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/work/tnd/');
  await expect(page.locator('.figure__full')).toHaveCount(3);
  await expect(page.locator('.figure__full').first()).toBeHidden();
});

test('the home page stays readable: one chapter per project, depth in the case studies', async ({ page }) => {
  // Each project has a chapter with its screenshots; the words stay few. On wide screens the
  // pinned "How I work" adds two screens of scrolling (not content) while its rules slide by.
  // Ceilings raised on 2026-12-11 for the explorer, skills map, journey timeline and terminal
  // the owner asked for, and again the same day for Scamuraii's return as a sixth project
  // (measured with every section loaded: 24.1 / 28.2 screens, 2,131 words). They stop
  // further growth.
  for (const [width, height, maxScreens] of [
    [1440, 900, 25],
    [390, 844, 29],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });
    const screens = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
    expect(screens, `${width}px`).toBeLessThanOrEqual(maxScreens);
  }
  const words = await page.evaluate(() => document.querySelector('main')!.innerText.split(/\s+/).length);
  expect(words).toBeLessThan(2200);
  // Every project still links to its full case study, and the TND principles moved there intact.
  await expect(page.getByRole('link', { name: /Read the case study:/ })).toHaveCount(5);
  await page.goto('/work/tnd/#principles');
  await expect(page.locator('table.principles tbody tr')).toHaveCount(5);
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens, navigates, and closes', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeHidden();
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(nav).toBeVisible();
    // Once it has finished springing open, every link is a full-size tap target.
    await nav.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)));
    for (const link of await nav.getByRole('link').all()) {
      await expect(link).toBeVisible();
      const box = (await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(nav.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/lloydaq');
    await nav.getByRole('link', { name: 'Skills' }).click();
    await expect(nav).toBeHidden();
    await expect(page).toHaveURL(/#engineering$/);
    await expect(page.getByRole('heading', { name: 'How I work' })).toBeInViewport();
  });

  test('the menu grows out of the menu button and shrinks back into it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const button = page.getByRole('button', { name: 'Open menu' });
    const nav = page.locator('#site-nav');
    const b = (await button.boundingBox())!;
    const n = (await nav.boundingBox())!;
    // The card is anchored on the button: same top edge, same right edge.
    expect(Math.abs(n.y - b.y)).toBeLessThan(1.5);
    expect(Math.abs(n.x + n.width - (b.x + b.width))).toBeLessThan(1.5);
    // Closed, its visible shape is clipped to exactly the button's square.
    const closedClip = await nav.evaluate((e) => getComputedStyle(e).clipPath);
    expect(closedClip).toMatch(/^inset\(/);
    const side = Math.round(b.width);
    const radius = await button.evaluate((e) => getComputedStyle(e).borderTopRightRadius);
    expect(Math.round(b.height)).toBe(side);
    expect(closedClip).toBe(`inset(0px 0px calc(100% - ${side}px) calc(100% - ${side}px) round ${radius})`);
    // Open: unclipped to the full card.
    await button.click();
    await nav.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    expect(await nav.evaluate((e) => getComputedStyle(e).clipPath)).toMatch(/^inset\(0px( 0px)* round/);
    // Closed again: back to the button's square.
    await page.getByRole('button', { name: 'Close menu' }).click();
    await expect(nav).toBeHidden();
    expect(await nav.evaluate((e) => getComputedStyle(e).clipPath)).toBe(closedClip);
  });

  test('the menu switches theme and shows the local time', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Open menu' }).click();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(page.locator('.site-nav__clock')).toHaveText(/^· Karkala \d{2}:\d{2} IST$/);
    const themes = nav.getByRole('group', { name: 'Theme' });
    await expect(themes.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
    await themes.getByRole('button', { name: 'Light' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(themes.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'true');
    // Pressing the theme already in use changes nothing.
    await themes.getByRole('button', { name: 'Light' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('Escape closes the menu and returns focus', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });
});

test.describe('case study', () => {
  test('is reachable from the home page and covers every required section', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Read the case study: TND' }).click();
    await expect(page).toHaveURL(/\/work\/tnd\/$/);
    for (const heading of [
      'The problem',
      'Intended users',
      'Architecture',
      'Implementation',
      'Key engineering decisions',
      'Challenges',
      'Testing and verification',
      'Current limitations',
      'Future improvements',
    ]) {
      await expect(page.getByRole('heading', { name: heading, level: 2 })).toHaveCount(1);
    }
  });

  test('marks open roadmap items in text, not colour alone', async ({ page }) => {
    await page.goto('/work/tnd/');
    const items = page.locator('.status-list li');
    await expect(items.filter({ hasText: 'Open' })).toHaveCount(4);
    await expect(items.filter({ hasText: 'Done' })).toHaveCount(5);
  });

  test('progressive disclosure opens and closes', async ({ page }) => {
    await page.goto('/work/tnd/');
    const details = page.locator('details', { hasText: 'Claim statuses' });
    await expect(details.getByText('INSUFFICIENT_EVIDENCE')).toBeHidden();
    await details.locator('summary').click();
    await expect(details.getByText('INSUFFICIENT_EVIDENCE')).toBeVisible();
  });

  test('back link returns to the projects section', async ({ page }) => {
    await page.goto('/work/tnd/');
    await page.getByRole('link', { name: 'Back to the portfolio' }).click();
    await expect(page).toHaveURL(/\/#projects$/);
  });
});

test.describe('responsive layout', () => {
  const viewports = [
    [1440, 900],
    [1280, 800],
    [1024, 768],
    [768, 1024],
    [767, 1024],
    [430, 932],
    [390, 844],
    [375, 812],
    [360, 800],
    [320, 800],
  ] as const;

  for (const [width, height] of viewports) {
    test(`no horizontal overflow and adequate tap targets at ${width}x${height}`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'Layout is checked once, in Chromium.');
      await page.setViewportSize({ width, height });
      for (const { path } of pages) {
        await page.goto(path, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
        // WCAG 2.5.8: interactive targets at least 24x24 CSS px (inline text links exempt).
        const small = await page.$$eval('button, .button, .site-nav__link, .icon-button', (els) =>
          els
            // Only what can be seen and tapped: the closed phone menu is laid out but hidden.
            .filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
            .map((e) => e.getBoundingClientRect())
            .filter((r) => r.width < 24 || r.height < 24).length,
        );
        expect(small, path).toBe(0);
      }
    });
  }
});

test('reduced motion leaves all content visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/tnd/');
  const opacity = await page.locator('.pipeline__detail .stage-spec').evaluate((e) => getComputedStyle(e).opacity);
  expect(opacity).toBe('1');
  const running = await page.evaluate(() => document.getAnimations().length);
  expect(running).toBe(0);
});

test('background grid sits behind content and ignores the pointer', async ({ page }) => {
  // The home page has the ink hero instead (InkField); the case studies keep the grid.
  for (const path of ['/work/tnd/', '/work/datasentry/', '/work/flowcast/', '/work/campussignal/', '/work/scamuraii/']) {
    await page.goto(path);
    const grid = page.locator('canvas.kinetic-grid');
    await expect(grid).toHaveAttribute('aria-hidden', 'true');
    const style = await grid.evaluate((e) => {
      const s = getComputedStyle(e);
      return { position: s.position, zIndex: s.zIndex, pointerEvents: s.pointerEvents };
    });
    expect(style).toEqual({ position: 'fixed', zIndex: '-1', pointerEvents: 'none' });
  }
});

test.describe('scroll reveal', () => {
  test('every block is shown once it has been scrolled past', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const path of ['/', '/work/tnd/']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(await page.locator('[data-reveal]').count()).toBeGreaterThan(10);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 400) {
        await page.mouse.wheel(0, 400);
        await page.waitForTimeout(40);
      }
      await expect(page.locator('[data-reveal]')).toHaveCount(0, { timeout: 4000 });
      await expect(page.locator('img[data-loaded="false"]')).toHaveCount(0);
    }
  });

  test('with reduced motion nothing is hidden', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/reveal-on/);
    await expect(page.locator('[data-reveal]')).toHaveCount(0);
  });
});

test.describe('project summaries, next project and image weight', () => {
  test('copy summary puts a plain-text summary with absolute links on the clipboard', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only in Playwright.');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#flowcast');
    const button = page.getByRole('button', { name: 'Copy summary: FlowCast' });
    await button.click();
    await expect(page.getByRole('status').filter({ hasText: 'Summary of FlowCast copied.' })).toBeAttached();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    const origin = new URL(page.url()).origin;
    expect(text.split('\n')[0]).toBe('FlowCast');
    expect(text).toContain(`Case study: ${origin}/work/flowcast/`);
    expect(text).toContain('Code: https://github.com/lloydaq/flowcast');
    expect(text).toContain('Live demo: https://lloydaq.github.io/flowcast/');
  });

  test('each case study ends with a link to the next project, wrapping to the first', async ({ page }) => {
    const chain = [
      ['/work/tnd/', 'DataSentry', /\/work\/datasentry\/$/],
      ['/work/datasentry/', 'FlowCast', /\/work\/flowcast\/$/],
      ['/work/flowcast/', 'CampusSignal', /\/work\/campussignal\/$/],
      ['/work/campussignal/', 'Scamuraii', /\/work\/scamuraii\/$/],
      ['/work/scamuraii/', 'Trustworthy News Detector', /\/work\/tnd\/$/],
    ] as const;
    for (const [from, name, to] of chain) {
      await page.goto(from);
      const next = page.getByRole('navigation', { name: 'Next project' }).getByRole('link');
      await expect(next).toContainText(name);
      await next.click();
      await expect(page).toHaveURL(to);
    }
  });

  test('a phone downloads small AVIF screenshots, not the PNGs', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'Measured once, in Chromium.');
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const images: { url: string; bytes: number }[] = [];
    page.on('response', async (r) => {
      if (r.request().resourceType() !== 'image' || r.url().startsWith('data:') || r.url().startsWith('blob:')) return;
      images.push({ url: new URL(r.url()).pathname, bytes: (await r.body().catch(() => Buffer.alloc(0))).length });
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(50);
    }
    await page.waitForLoadState('networkidle');
    const shots = images.filter((i) => /\/(tnd|datasentry|flowcast|campussignal|scamuraii)\//.test(i.url));
    expect(shots.length).toBeGreaterThanOrEqual(4);
    expect(shots.filter((i) => i.url.endsWith('.png')), 'no PNG screenshots').toEqual([]);
    expect(shots.every((i) => i.url.endsWith('.avif'))).toBe(true);
    const total = shots.reduce((sum, i) => sum + i.bytes, 0);
    expect(total, `screenshot bytes: ${JSON.stringify(shots)}`).toBeLessThan(700 * 1024);
    await context.close();
  });
});

test.describe('ink trail and keyboard shortcuts', () => {
  // Share of a small square of the background canvas, around a point, painted in the page's
  // accent: the ink takes the accent, which on a case study is that project's own colour.
  const inkAt = (page: Page, x: number, y: number) =>
    page.evaluate(
      ([px, py]) => {
        const canvas = document.querySelector<HTMLCanvasElement>('canvas.kinetic-grid')!;
        const scale = canvas.width / window.innerWidth;
        const ctx = canvas.getContext('2d')!;
        const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().slice(1);
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
        const { data } = ctx.getImageData(Math.round((px! - 4) * scale), Math.round((py! - 4) * scale), Math.round(8 * scale), Math.round(8 * scale));
        let inked = 0;
        for (let i = 0; i < data.length; i += 4) {
          const off = Math.abs(data[i]! - r!) + Math.abs(data[i + 1]! - g!) + Math.abs(data[i + 2]! - b!);
          if (off < 90 && data[i + 3]! > 200) inked++;
        }
        return inked / (data.length / 4);
      },
      [x, y],
    );

  test('dragging on empty page leaves ink that dries away, without selecting text', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Drawing is for mouse and pen; touch scrolls.');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.goto('/work/tnd/', { waitUntil: 'networkidle' });
    // The left gutter, beside the hero text, is background.
    const x = 14;
    expect(await page.evaluate(([px]) => document.elementFromPoint(px!, 420)?.closest('p,h1,a,button') ?? null, [x])).toBeNull();
    await page.mouse.move(x, 300);
    await page.mouse.down();
    // A human-paced drag: Playwright's instant jumps read as a very fast stroke, which the
    // trail draws at its thinnest by design.
    for (let y = 300; y <= 560; y += 10) {
      await page.mouse.move(x, y, { steps: 2 });
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
    expect(await inkAt(page, x, 420)).toBeGreaterThan(0.3);
    expect(await page.evaluate(() => String(window.getSelection()))).toBe('');
    await expect.poll(() => inkAt(page, x, 420), { timeout: 6000 }).toBeLessThan(0.05);
  });

  test('? opens the shortcut sheet and Escape closes it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcuts need a keyboard.');
    await page.goto('/', { waitUntil: 'networkidle' });
    const sheet = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await expect(sheet).toBeHidden();
    await page.keyboard.press('?');
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText('Go to Contact');
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await page.getByRole('button', { name: /for keyboard shortcuts/ }).click();
    await expect(sheet).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(sheet).toBeHidden();
  });

  test('t switches theme and g + letter jumps to a section or the next project', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcuts need a keyboard.');
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('t');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.keyboard.press('g');
    await page.keyboard.press('c');
    await expect(page.getByRole('heading', { name: 'Contact', level: 2 })).toBeInViewport();
    await page.goto('/work/tnd/', { waitUntil: 'networkidle' });
    await page.keyboard.press('g');
    await page.keyboard.press('n');
    await expect(page).toHaveURL(/\/work\/datasentry\/$/);
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('g');
    await page.keyboard.press('j');
    await expect(page).toHaveURL(/\/#about$/);
  });

  test('typing ink splashes the background without errors', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcuts need a keyboard.');
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/work/tnd/', { waitUntil: 'networkidle' });
    // Pixels in the page's accent (the ink's colour; on a case study, the project's own).
    const inkPixels = () =>
      page.evaluate(() => {
        const c = document.querySelector<HTMLCanvasElement>('canvas.kinetic-grid')!;
        const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().slice(1);
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
        let n = 0;
        for (let i = 0; i < data.length; i += 16) {
          const off = Math.abs(data[i]! - r!) + Math.abs(data[i + 1]! - g!) + Math.abs(data[i + 2]! - b!);
          if (off < 90 && data[i + 3]! > 200) n++;
        }
        return n;
      });
    const before = await inkPixels();
    await page.keyboard.type('ink');
    await expect.poll(inkPixels).toBeGreaterThan(before + 500);
    expect(errors).toEqual([]);
  });
});

test.describe('résumé', () => {
  test('the home page has a résumé section with a working PDF download', async ({ page, request }) => {
    await page.goto('/#resume');
    const section = page.locator('#resume');
    await expect(section.getByRole('heading', { name: 'Résumé', level: 2 })).toBeVisible();
    await expect(section).toContainText('8.43');
    await expect(section).toContainText('Foundations of Virtual Reality');
    // The rest of the record is in the journey.
    await expect(page.locator('#about .tl')).toContainText('AIvibeX');
    const pdf = section.getByRole('link', { name: /Download résumé/ });
    await expect(pdf).toHaveAttribute('download', /\.pdf$/);
    const response = await request.get((await pdf.getAttribute('href'))!);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
    const detailed = section.getByRole('link', { name: /Detailed résumé/ });
    const full = await request.get((await detailed.getAttribute('href'))!);
    expect(full.status()).toBe(200);
    expect((await full.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });

  test('says what he is looking for, and shows no certificate score', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero')).toContainText('Open to ML and software engineering internships');
    await expect(page.locator('.hero')).toContainText('Remote, or on-site in Bengaluru or Mangaluru');
    await expect(page.locator('#resume')).not.toContainText('67%');
    await page.goto('/resume/');
    await expect(page.locator('.cv-sheet')).toContainText('Open to ML and software engineering internships');
    await expect(page.locator('.cv-sheet')).not.toContainText('67%');
  });

  test('the printable page holds the whole résumé and prints only the sheet', async ({ page }) => {
    await page.goto('/resume/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("Lloyd Dsouza");
    for (const heading of ['Education', 'Projects', 'Skills', 'Certification', 'Leadership']) {
      await expect(page.getByRole('heading', { name: heading, level: 2 })).toBeVisible();
    }
    // Public page: no phone number.
    expect(await page.locator('main').innerText()).not.toMatch(/\+91|\d{10}/);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.resume-page__bar')).toBeHidden();
    await expect(page.locator('.cv-sheet')).toBeVisible();
  });
});

test.describe('page transitions', () => {
  test('moving between home and a case study is a view transition, with one title morphing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Cross-page view transitions are checked in Chromium.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const w = window as unknown as { __reveal: string };
      w.__reveal = 'none';
      addEventListener('pagereveal', (e) => {
        w.__reveal = (e as Event & { viewTransition: unknown }).viewTransition ? 'transition' : 'plain';
      });
    });
    await page.goto('/#projects', { waitUntil: 'networkidle' });
    // Registered after the app's own listener, so it sees the name the app has just set.
    await page.evaluate(() =>
      addEventListener('pageswap', () => {
        const named = Array.from(document.querySelectorAll<HTMLElement>('[data-morph]')).filter(
          (el) => el.style.viewTransitionName,
        ).length;
        sessionStorage.setItem('named-on-swap', String(named));
      }),
    );
    await page.getByRole('link', { name: 'Read the case study: DataSentry' }).click();
    await expect(page).toHaveURL(/\/work\/datasentry\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __reveal: string }).__reveal)).toBe('transition');
    // Exactly one card (the one opened) carried the shared title name as the page left.
    expect(await page.evaluate(() => sessionStorage.getItem('named-on-swap'))).toBe('1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('view-transition-name', 'title-datasentry');
    // And back: a transition again; once it ends, no card keeps a name.
    await page.getByRole('link', { name: 'Back to the portfolio' }).click();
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
    await page.goto('/#projects', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Read the case study: DataSentry' }).click();
    await expect(page).toHaveURL(/\/work\/datasentry\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __reveal?: string }).__reveal)).toBe('plain');
  });
});

test.describe('Inkshift', () => {
  test('the open-source card links the repo and npm, and "Try it" switches the theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/#inkshift', { waitUntil: 'networkidle' });
    const card = page.locator('#inkshift');
    await expect(card.getByRole('heading', { name: 'Inkshift', level: 3 })).toBeVisible();
    await expect(card).toContainText('npm v0.1.0');
    await expect(card.getByRole('link', { name: 'View code: Inkshift' })).toHaveAttribute('href', 'https://github.com/lloydaq/inkshift');
    await expect(card.getByRole('link', { name: 'Open on npm: Inkshift' })).toHaveAttribute(
      'href',
      'https://www.npmjs.com/package/inkshift',
    );
    await card.getByRole('button', { name: /^Try it/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(card.locator('img')).toHaveAttribute('src', '/inkshift/inkshift-demo-light.png');
  });
});

test.describe('site motion switch', () => {
  test('the header switch stills the page, is remembered, and turns back on', async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const html = page.locator('html');
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.locator('.site-nav__motion').click();
    } else {
      await page.getByRole('button', { name: 'Reduce motion' }).click();
    }
    await expect(html).toHaveAttribute('data-motion', 'reduce');
    expect(await page.evaluate(() => localStorage.getItem('motion'))).toBe('reduce');

    // Set before first paint on the next page: no reveal, the rules are a plain list or cards.
    await page.goto('/work/tnd/');
    await expect(html).toHaveAttribute('data-motion', 'reduce');
    await expect(html).not.toHaveClass(/reveal-on/);
    await expect(page.locator('[data-reveal]')).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

    // The theme still switches, at once.
    const toggle = page.locator('.theme-toggle');
    if (await toggle.isVisible()) {
      await toggle.click();
      await expect(html).not.toHaveClass(/ink-transition|theme-fade/);
    }

    await page.keyboard.press('m');
    await expect(html).not.toHaveAttribute('data-motion', 'reduce');
    expect(await page.evaluate(() => localStorage.getItem('motion'))).toBeNull();
  });

  test('with the switch on, the home page shows everything without pinning', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => localStorage.setItem('motion', 'reduce'));
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/reveal-on/);
    const hs = await page.locator('.hs').evaluate((e) => e.getBoundingClientRect().height);
    expect(hs).toBeLessThan(1200);
    const chars = await page.locator('.rise__ch').first().evaluate((e) => getComputedStyle(e).transform);
    expect(chars).toBe('none');
  });
});

test.describe('case study ending', () => {
  test('the next project carries the next case study title name and keeps going', async ({ page }) => {
    await page.goto('/work/datasentry/');
    const name = page.locator('.next-project__name');
    await expect(name).toHaveAttribute('data-morph', 'title-flowcast');
    await expect(name).toHaveAttribute('data-morph-href', '/work/flowcast/');
    await page.locator('.next-project__card').click();
    await expect(page).toHaveURL(/\/work\/flowcast\/$/);
    await expect(page.locator('h1')).toHaveCSS('view-transition-name', 'title-flowcast');
  });

  test('case study sections carry a section number', async ({ page }) => {
    await page.goto('/work/tnd/');
    const marks = await page
      .locator('.case__section > h2')
      .evaluateAll((hs) => hs.map((h) => getComputedStyle(h, '::before').content));
    expect(marks.length).toBeGreaterThan(5);
    for (const mark of marks) expect(mark).toContain('case-section');
  });
});

test('on narrow screens the rules swipe sideways and keyboards can reach them', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const list = page.locator('.hs .rules');
  await expect(list).toHaveAttribute('tabindex', '0');
  const scrolls = await list.evaluate((e) => e.scrollWidth > e.clientWidth + 100);
  expect(scrolls).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test.describe('approved projects only', () => {
  test('no page shows an excluded or unapproved project', async ({ page }) => {
    for (const { path } of pages) {
      await page.goto(path, { waitUntil: 'networkidle' });
      // Let the home page's interactive sections load too.
      if (path === '/') await page.locator('.tl').waitFor();
      const text = await page.locator('body').innerText();
      expect(text, path).not.toMatch(/jal\s*setu|focus\s*cut/i);
    }
  });

  test('the home page shows the six approved projects, each in its own colour', async ({ page }) => {
    await page.goto('/');
    const stages = page.locator('.stage');
    await expect(stages).toHaveCount(6);
    expect(await stages.evaluateAll((els) => els.map((e) => e.id))).toEqual(['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii', 'inkshift']);
    const colours = await stages.evaluateAll((els) => els.map((e) => getComputedStyle(e).getPropertyValue('--pc').trim()));
    expect(new Set(colours).size).toBe(6);
    // Each stage carries the problem, the approach, decisions and the stack.
    for (const label of ['Problem', 'Approach', 'Decisions', 'Stack']) {
      await expect(page.locator('#flowcast .stage__spec')).toContainText(label);
    }
  });
});

test.describe('interactive sections', () => {
  test('load on demand, with their headings already in place', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Terminal', level: 2 })).toBeAttached();
    await page.locator('#terminal').scrollIntoViewIfNeeded();
    await expect(page.getByLabel('Terminal command')).toBeVisible();
    expect(requests.some((u) => /\/assets\/Lab-[\w-]+\.js$/.test(u))).toBe(true);
  });

  test('the terminal runs its commands', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/#terminal');
    const input = page.getByLabel('Terminal command');
    const log = page.getByRole('log', { name: 'Terminal output' });
    const run = async (command: string) => {
      await input.fill(command);
      await input.press('Enter');
    };
    await run('help');
    for (const command of ['about', 'projects', 'skills', 'contact', 'github', 'linkedin', 'clear']) await expect(log).toContainText(command);
    await run('projects');
    await expect(log).toContainText('Traffic speed forecasting for Los Angeles highways');
    await run('open datasentry');
    await expect(log).toContainText('Screens a CSV of up to 200,000 rows');
    await expect(log.getByRole('link', { name: 'code' }).last()).toHaveAttribute('href', 'https://github.com/lloydaq/DataSentry');
    await run('contact');
    await expect(log.getByRole('link', { name: 'lloyd25dsouza@gmail.com' })).toHaveAttribute('href', 'mailto:lloyd25dsouza@gmail.com');
    const popup = page.waitForEvent('popup');
    await run('github');
    expect((await popup).url()).toContain('github.com/lloydaq');
    await run('nonsense');
    await expect(log).toContainText('command not found: nonsense');
    // History and completion.
    await input.press('ArrowUp');
    await expect(input).toHaveValue('nonsense');
    await input.fill('proj');
    await input.press('Tab');
    await expect(input).toHaveValue('projects ');
    await run('clear');
    await expect(log.locator('.term__line')).toHaveCount(0);
    // The quick buttons run commands too, for touch.
    await page.getByRole('group', { name: 'Run a command' }).getByRole('button', { name: 'about' }).click();
    await expect(log).toContainText('AI/ML engineering student at MITE');
    expect(errors).toEqual([]);
  });

  test('` opens the terminal from anywhere on the page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard shortcuts need a keyboard.');
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('`');
    await expect(page.getByLabel('Terminal command')).toBeFocused();
    await expect(page.locator('#terminal')).toBeInViewport();
  });

  test('the explorer searches and filters the projects', async ({ page }) => {
    await page.goto('/#explore');
    const results = page.locator('.xp-card');
    await expect(results).toHaveCount(6);
    await page.getByLabel('Search').fill('leakage');
    await expect(results).toHaveCount(1);
    await expect(results.first()).toContainText('DataSentry');
    await page.getByLabel('Search').fill('');
    await page.getByRole('button', { name: 'Library', exact: true }).click();
    await expect(results).toHaveCount(1);
    await expect(results.first()).toContainText('Inkshift');
    await page.getByRole('button', { name: 'Clear filters' }).first().click();
    await page.getByRole('button', { name: 'Featured only' }).click();
    await expect(results).toHaveCount(4);
    await page.getByRole('button', { name: 'Featured only' }).click();
    await page.getByRole('button', { name: 'PostgreSQL', exact: true }).or(page.getByRole('button', { name: /^All \d+$/ })).first().click();
    if (await page.getByRole('button', { name: 'PostgreSQL', exact: true }).count()) {
      await page.getByRole('button', { name: 'PostgreSQL', exact: true }).click();
    }
    await expect(results).toHaveCount(1);
    await expect(results.first()).toContainText('CampusSignal');
    await page.getByLabel('Search').fill('nothing matches this');
    await expect(page.getByText('No project matches all of that.')).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: '0 of 6' })).toBeAttached();
  });

  test('the skills constellation shows which projects use a skill', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#engineering');
    const fields = page.getByRole('group', { name: 'Fields' });
    await expect(fields.getByRole('button')).toHaveCount(6);
    await fields.getByRole('button', { name: /Backend/ }).click();
    await expect(fields.getByRole('button', { name: /Backend/ })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('list', { name: 'Backend skills' }).getByRole('button', { name: 'Alembic' }).click();
    const detail = page.locator('.cn__detail');
    await expect(detail).toContainText('Used in');
    await expect(detail.getByRole('link')).toHaveText(['CampusSignal']);
    await fields.getByRole('button', { name: /Languages/ }).click();
    await page.getByRole('button', { name: 'Java', exact: true }).click();
    await expect(detail).toContainText('no project on this site uses it');
  });

  test('the journey lists verified milestones in order, ending with the projects', async ({ page }) => {
    await page.goto('/#about');
    const items = page.locator('.tl__item');
    await expect(items).toHaveCount(11);
    await expect(items.first()).toContainText('SSLC');
    await expect(page.locator('.tl')).toContainText('Foundations of Virtual Reality');
    await expect(items.last()).toContainText('Scamuraii');
    await expect(items.last()).toContainText('25 Nov 2026');
    await expect(items.last()).toContainText('Top 10');
  });

  test('availability is shown with the date it was last confirmed', async ({ page }) => {
    await page.goto('/#contact');
    await expect(page.locator('#contact .status')).toContainText('Open to internships');
    await expect(page.locator('#contact .status')).toContainText('last confirmed 19 Nov 2026');
  });
});

test('the old cheat code finds the signal', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Needs a keyboard.');
  await page.goto('/', { waitUntil: 'networkidle' });
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
    await page.keyboard.press(key);
  }
  await expect(page.getByRole('status').filter({ hasText: 'Signal found' })).toBeVisible();
});
