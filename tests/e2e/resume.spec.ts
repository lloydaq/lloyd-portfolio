import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('the page holds the whole résumé, says what he is looking for, and shows no phone or score', async ({ page }) => {
  await open(page, '/resume/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lloyd Dsouza');
  for (const heading of ['Education', 'Projects', 'Hackathons', 'Skills', 'Certification', 'Volunteering'])
    await expect(page.getByRole('heading', { name: heading, level: 2 })).toBeVisible();
  const sheet = page.locator('.cv-sheet');
  await expect(sheet).toContainText('Open to ML and software engineering internships');
  await expect(sheet).toContainText('8.43');
  await expect(sheet).not.toContainText('67%');
  await expect(sheet).toContainText('Top 10 of 25 shortlisted teams of two');
  expect(await page.locator('main').innerText()).not.toMatch(/\+91|\d{10}/);
});

test('prints only the sheet, black on white', async ({ page }) => {
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  for (const path of ['/resume/', '/resume/full/']) {
    await open(page, path);
    for (const gone of ['.site-header', '.resume-page__bar', '.site-footer']) await expect(page.locator(gone)).toBeHidden();
    await expect(page.locator('.cv-sheet')).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.cv-sheet')).toHaveCSS('color', 'rgb(0, 0, 0)');
  }
});

test('the two versions link to each other and to their own PDF', async ({ page }) => {
  await open(page, '/resume/');
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', '/lloyd-dsouza-resume.pdf');
  await page.getByRole('link', { name: 'Detailed version' }).click();
  await expect(page).toHaveURL(/\/resume\/full\/$/);
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', '/lloyd-dsouza-resume-detailed.pdf');
});

test('both say when availability was confirmed, and carry every caveat', async ({ page }) => {
  for (const path of ['/resume/', '/resume/full/']) {
    await open(page, path);
    const sheet = page.locator('.cv-sheet');
    await expect(sheet).toContainText(/Last confirmed \d+ \w+ 2026/);
    expect((await sheet.innerText()).match(/not deployed/g), path).toHaveLength(3);
    await expect(sheet).toContainText('Om Patkar');
    await expect(sheet).toContainText(/key expired on 6 Dec/);
    await expect(sheet).toContainText('ready-made English calls');
    await expect(sheet).toContainText('live voice calls are offline');
  }
});

test('the one-page résumé prints on one page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium writes PDFs.');
  await page.emulateMedia({ media: 'print', colorScheme: 'light', reducedMotion: 'reduce' });
  await open(page, '/resume/');
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
});
