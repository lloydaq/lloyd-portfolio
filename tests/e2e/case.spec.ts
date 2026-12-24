import { expect, test } from '@playwright/test';
import { open } from './helpers';

test.describe('pipeline diagram', () => {
  test('the pipeline diagram works with the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Narrow screens use the list layout, covered below.');
    await open(page, '/work/tnd/');
    const graph = page.getByRole('group', { name: 'TND analysis pipeline' });
    const selected = graph.getByRole('button', { pressed: true });
    await expect(selected).toContainText('Evidence search');
    await expect(page.locator('.pipeline__detail')).toContainText('in parallel');
    await selected.focus();
    await page.keyboard.press('ArrowRight');
    await expect(graph.getByRole('button', { pressed: true })).toContainText('Evidence text');
    await expect(page.locator('.pipeline__detail').getByRole('heading')).toHaveText('Evidence text');
  });

  test('the pipeline list opens specs inline on narrow screens', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, '/work/tnd/');
    const list = page.getByRole('list', { name: 'TND analysis pipeline' });
    await expect(list).toBeVisible();
    await expect(page.getByRole('group', { name: 'TND analysis pipeline' })).toBeHidden();
    await list.getByRole('button', { name: /Risk scoring/ }).click();
    await expect(list).toContainText('at 70 or above');
  });
});

test.describe('case study', () => {
  test('is reachable from the home page and covers every required section', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('link', { name: 'Case study of TND' }).click();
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
    await open(page, '/work/tnd/');
    const items = page.locator('.status-list li');
    await expect(items.filter({ hasText: 'Open' })).toHaveCount(4);
    await expect(items.filter({ hasText: 'Done' })).toHaveCount(5);
  });

  test('progressive disclosure opens and closes', async ({ page }) => {
    await open(page, '/work/tnd/');
    const details = page.locator('details', { hasText: 'Claim statuses' });
    await expect(details.getByText('INSUFFICIENT_EVIDENCE')).toBeHidden();
    await details.locator('summary').click();
    await expect(details.getByText('INSUFFICIENT_EVIDENCE')).toBeVisible();
  });

  test('back link returns to the same work on the wall', async ({ page }) => {
    await open(page, '/work/tnd/');
    await page.getByRole('link', { name: 'Back to the works' }).click();
    await expect(page).toHaveURL(/\/#tnd$/);
    await expect(page.locator('#tnd')).toBeInViewport();
  });
});

test('every study says its status in the margin, and numbers its sections', async ({ page }) => {
  for (const [path, status] of [
    ['/work/tnd/', /Not deployed/],
    ['/work/datasentry/', /Not deployed/],
    ['/work/flowcast/', /Public demo/],
    ['/work/campussignal/', /Not deployed/],
    ['/work/scamuraii/', /expired on 6 December 2026/],
  ] as const) {
    await open(page, path);
    await expect(page.locator('.wall-label')).toContainText(status);
    const marks = await page.locator('.case__section > h2').evaluateAll((hs) => hs.map((h) => getComputedStyle(h, '::before').content));
    expect(marks.length, path).toBeGreaterThan(5);
    for (const mark of marks) expect(mark).toContain('section');
    // The contents in the margin and the sections are the same list.
    expect(await page.locator('.case__toc a').count()).toBe(marks.length);
  }
});

test('each study ends with the next work, wrapping to the first', async ({ page }) => {
  for (const [from, name, to] of [
    ['tnd', 'DataSentry', 'datasentry'],
    ['datasentry', 'FlowCast', 'flowcast'],
    ['flowcast', 'CampusSignal', 'campussignal'],
    ['campussignal', 'Scamuraii', 'scamuraii'],
    ['scamuraii', 'Trustworthy News Detector', 'tnd'],
  ] as const) {
    await open(page, `/work/${from}/`);
    const next = page.getByRole('navigation', { name: 'Next work' }).getByRole('link');
    await expect(next).toContainText(name);
    await expect(page.locator('.next-work .straddle')).toHaveAttribute('data-morph', `title-${to}`);
    await next.click();
    await expect(page).toHaveURL(new RegExp(`/work/${to}/$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('view-transition-name', `title-${to}`);
  }
});

test('the principles are intact in TND', async ({ page }) => {
  await open(page, '/work/tnd/#principles');
  await expect(page.locator('table.principles tbody tr')).toHaveCount(5);
});

test.describe('screenshots', () => {
  test('every screenshot is dark for the dark theme and light for the light theme', async ({ page }) => {
    await open(page, '/');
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
      await open(page, path);
      const imgs = page.locator('.case__shot img');
      await expect(imgs).toHaveCount(3);
      const dark = await imgs.evaluateAll((els) => els.map((e) => e.getAttribute('src')));
      expect(dark.every((s) => s?.endsWith('-dark.png')), path).toBe(true);
      await page.getByRole('button', { name: 'Switch to day theme' }).click();
      await expect
        .poll(() => imgs.evaluateAll((els) => els.every((e) => e.getAttribute('src')?.endsWith('-light.png'))))
        .toBe(true);
      await page.evaluate(() => localStorage.clear());
    }
  });
});

test('phones get a link to the full-size screenshot, wider screens do not', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, '/work/tnd/');
  const links = page.locator('.figure__full');
  await expect(links).toHaveCount(3);
  await expect(links.first()).toBeVisible();
  await expect(links.first()).toHaveAttribute('href', '/tnd/tnd-results-light.png');
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(links.first()).toBeHidden();
});

test('an address with a #section opens there, on a cold load too', async ({ page }) => {
  for (const at of ['/work/campussignal/#testing', '/work/tnd/#principles', '/#materials-h', '/#inkshift']) {
    await open(page, at);
    await expect(page.locator(`#${at.split('#')[1]}`)).toBeInViewport();
  }
});
