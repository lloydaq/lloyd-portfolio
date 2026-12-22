import { expect, type Page } from '@playwright/test';

export const pages = [
  { name: 'home', path: '/' },
  { name: 'TND case study', path: '/work/tnd/' },
  { name: 'DataSentry case study', path: '/work/datasentry/' },
  { name: 'FlowCast case study', path: '/work/flowcast/' },
  { name: 'CampusSignal case study', path: '/work/campussignal/' },
  { name: 'Scamuraii case study', path: '/work/scamuraii/' },
  { name: 'résumé', path: '/resume/' },
  { name: 'detailed résumé', path: '/resume/full/' },
];

/** Opens a page and waits until the app has taken over from its prerendered first screen. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('#root')).toHaveAttribute('data-live', 'true');
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
  return errors;
}
