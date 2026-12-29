import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'tests/visual/screenshots');
mkdirSync(SHOT_DIR, { recursive: true });

test('verify 4 real uploaded white papers, 1 clean blank white, and simplified Lighting (3)', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(1100);

  // Default welcome renders on Real White Sheet 1 with prose + equation + sketch + diagram
  await page.screenshot({ path: resolve(SHOT_DIR, 'real-sheet-1-welcome.png') });

  // Open Paper & Realism Studio -> verify Paper & Notebook shows 4 real white + 3 ruled/register/graph & Plain shows only 1
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(350);
  await page.locator('details.realism-accordion').filter({ hasText: 'Paper & Notebook' }).locator(':scope > summary').click();
  await page.waitForTimeout(250);
  await expect(page.getByText('Real White Sheet 1 (Soft Fold)')).toBeVisible();
  await expect(page.getByText('Real White Sheet 4 (Wrinkled)')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'paper-panel-new-4.png') });

  // Test Plain filter -> EXACTLY 1 blank white page!
  await page.getByRole('button', { name: 'Plain', exact: true }).click();
  await page.waitForTimeout(150);
  await expect(page.getByText('Clean Blank White', { exact: true })).toBeVisible();
  const plainCards = await page.locator('details.realism-accordion').filter({ hasText: 'Paper & Notebook' }).locator('.paper-thumb-card').count();
  expect(plainCards).toBe(1);

  // Switch back to A4 Photo (7) and preview Real White Sheet 2 & Sheet 4
  await page.getByRole('button', { name: 'A4 Photo (7)', exact: true }).click();
  await page.getByRole('button', { name: /Real White Sheet 2/i }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: resolve(SHOT_DIR, 'real-sheet-2-preview.png') });

  // Expand Lighting (3) and confirm only 3 minimal lighting cards appear
  await page.locator('details.realism-accordion').filter({ hasText: 'Lighting (3)' }).locator(':scope > summary').click();
  await page.waitForTimeout(250);
  const lightCards = await page.locator('details.realism-accordion').filter({ hasText: 'Lighting (3)' }).locator('.paper-thumb-card').count();
  expect(lightCards).toBe(3);
  await page.locator('details.realism-accordion').filter({ hasText: 'Lighting (3)' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(SHOT_DIR, 'lighting-simplified-3.png') });

  // Zero console errors
  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});
