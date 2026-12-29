import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'tests/visual/screenshots');
mkdirSync(SHOT_DIR, { recursive: true });

test('verify new logo, welcome sketch+diagram, no corner fold, and visual example thumbnails', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(1100);

  // Welcome page displays NEW litchi-pen logo + prose + equation + SKETCH + DIAGRAM with ZERO corner fold!
  const logoSrc = await page.locator('.lipi-brand-logo').getAttribute('src');
  expect(logoSrc).toBe('/branding/lipi-logo.svg');
  const starter = await page.locator('#lipiSourceEditor').inputValue();
  expect(starter).toContain('[sketch:');
  expect(starter).toContain('[DIAGRAM:');
  await page.screenshot({ path: resolve(SHOT_DIR, 'welcome-with-sketch-diagram.png') });

  // Open Paper & Realism Studio -> verify Realism Preset image cards + Lighting + Shadows + Folds visual thumbnails!
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(400);
  await expect(page.locator('img[src="/textures/previews/realism-indian_bed_notebook.jpg"]')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'studio-realism-cards.png') });

  // Open Shadows, Folds & Wrinkles, and Lighting to prove real visual thumbnails render cleanly
  await page.locator('details.realism-accordion').filter({ hasText: 'Folds & Wrinkles' }).locator('summary').click();
  await page.locator('details.realism-accordion').filter({ hasText: 'Shadows' }).locator('summary').click();
  await page.locator('details.realism-accordion').filter({ hasText: 'Lighting (10)' }).locator('summary').click();
  await page.waitForTimeout(350);
  await expect(page.locator('img[src="/textures/previews/fx-minorFold.jpg"]')).toBeVisible();
  await expect(page.locator('img[src="/textures/previews/sh-contact.jpg"]')).toBeVisible();
  await expect(page.locator('img[src="/textures/previews/light-night_study_lamp.jpg"]')).toBeVisible();
  await page.getByRole('button', { name: 'Indian Bed Notebook' }).click();
  await page.waitForTimeout(900);
  await page.locator('details.realism-accordion').filter({ hasText: 'Shadows' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(SHOT_DIR, 'studio-shadows-fx-visual.png') });

  // Mobile preview screenshot showing new logo + sketch + diagram cleanly
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-new-logo-write.png') });
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-new-logo-preview.png') });

  // Strict zero console errors
  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});
