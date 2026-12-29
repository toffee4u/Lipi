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

test('verify botanical leaf backdrop, seamless curved bottom nav, and mobile writing pad in dark and light themes', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Mobile 390x844 Dark
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.lipi-botanical-backdrop', { timeout: 15000 });
  await page.waitForTimeout(700);

  // Confirm 12 drifting leaves + 2 sprigs (top-left logo zone kept clear!) and liquid glass floating bottom nav dock
  expect(await page.locator('.lipi-drift-leaf').count()).toBe(12);
  expect(await page.locator('.lipi-sprig').count()).toBe(2);
  const navStyle = await page.locator('.lipi-mobile-nav').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { radius: cs.borderRadius, blur: cs.backdropFilter };
  });
  expect(navStyle.radius).toBe('9999px');
  expect(navStyle.blur).toContain('blur');

  // Verify clean mobile Write pad: Customize icon opens tools, AI Guide & Generate Preview icon buttons live inside the pad
  await expect(page.getByRole('button', { name: 'Customize writing tools' })).toBeVisible();
  await expect(page.locator('.lipi-editor-well').getByRole('button', { name: 'AI Guide' })).toBeVisible();
  await expect(page.locator('.lipi-editor-well').getByRole('button', { name: 'Generate preview' })).toBeVisible();
  await expect(page.locator('.lipi-mobile-tools-drawer')).toHaveCount(0);

  // Confirm no horizontal overflow at 390px
  const overflow390 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow390).toBeLessThanOrEqual(1);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-tripo-write-dark.png') });

  // Open Customize tools drawer & verify tools appear cleanly
  await page.getByRole('button', { name: 'Customize writing tools' }).click();
  await page.waitForTimeout(200);
  await expect(page.locator('.lipi-mobile-tools-drawer')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Import document' })).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-write-tools-open.png') });
  await page.getByRole('button', { name: 'Customize writing tools' }).click();
  await page.waitForTimeout(150);

  // Switch to Light theme via Settings sheet
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(250);
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-tripo-write-light.png') });

  // Switch to Preview tab (dark again)
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('radio', { name: 'Dark' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-tripo-preview-dark.png') });

  // Check 320px width for zero horizontal overflow
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(300);
  const overflow320 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow320).toBeLessThanOrEqual(1);

  // Desktop 1440x900 Dark & Light
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-tripo-dark.png') });

  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-tripo-light.png') });

  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('verify real B.Tech diagram gallery, mobile settings margins, and clean logo area', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Mobile 390x844 — clean logo zone + obsidian dark + settings left/right margin check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-final-dark.png') });

  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(300);
  const sheetRect = await page.locator('.lipi-settings-sheet').boundingBox();
  expect(sheetRect).not.toBeNull();
  expect(sheetRect!.x).toBeGreaterThanOrEqual(12);
  expect(390 - (sheetRect!.x + sheetRect!.width)).toBeGreaterThanOrEqual(12);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-settings-final.png') });

  // Switch to light mode & inspect clean alabaster palette
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-final-light.png') });

  // Desktop 1440x900 — confirm Templates/Packages/Projects removed & B.Tech Diagrams gallery has 54 previews
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('radio', { name: 'Dark' }).click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  expect(await page.getByRole('button', { name: 'Templates', exact: true }).count()).toBe(0);
  expect(await page.getByRole('button', { name: 'Packages', exact: true }).count()).toBe(0);
  expect(await page.getByRole('button', { name: 'Projects', exact: true }).count()).toBe(0);

  await page.getByRole('button', { name: 'Diagrams', exact: true }).click();
  await page.waitForTimeout(500);
  const diagImgs = await page.locator('.diagram-preview-thumb').count();
  expect(diagImgs).toBe(54);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-final-diagrams.png') });

  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('verify Soft Shaded default, ruled line alignment, bed/table scenes, and pending element confirm flow', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(1000);

  // 1. Default paper is Soft Shaded Sheet (real_sheet_3)
  await expect(page.locator('.lipi-statusbar')).toContainText(/real sheet 3/i);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-soft-shaded.png') });

  // 2. Bed scene (white_ruled_photo + indian_bed)
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Indian Bed Notebook' }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-bed.png') });

  // 3. Table scene (real_sheet_1 + indian_study_desk)
  await page.getByRole('button', { name: 'Wooden Study Table' }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-table.png') });

  // 4. Indian College Register (notebook_register_photo)
  await page.getByRole('button', { name: 'Indian College Register' }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-register.png') });

  // 5. Indian Ruled Notebook full-page check
  await page.locator('details.realism-accordion').filter({ hasText: 'Paper & Notebook' }).locator(':scope > summary').click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /Indian Ruled Notebook/i }).click();
  await page.getByRole('button', { name: 'Indian Bed Notebook' }).click();
  await page.locator('details.realism-accordion').filter({ hasText: 'Environmental Background' }).locator(':scope > summary').click();
  await page.waitForTimeout(150);
  await page.getByLabel('Enable background surface border').uncheck();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-ruled.png') });

  // 6. Elements confirmation flow — does NOT commit until user confirms!
  await page.getByRole('button', { name: 'Elements', exact: true }).click();
  await page.waitForTimeout(250);
  await expect(page.getByText('Layers (Page 1 · 0)')).toBeVisible();

  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.waitForTimeout(450);

  // Pending preview ghost auto-targets empty New Page 2 (zero overlap with Page 1 content) while STILL 0 committed!
  await expect(page.locator('.lipi-pending-obj')).toBeVisible();
  await expect(page.locator('.lipi-pending-bar')).toBeVisible();
  await expect(page.locator('.lipi-pending-bar')).toContainText('New Page 2');
  await expect(page.getByText('Layers (Page 2 · 0)')).toBeVisible();

  // Drag the pending ghost smoothly to a custom spot before confirming
  const ghostBox = await page.locator('.lipi-pending-obj').boundingBox();
  expect(ghostBox).not.toBeNull();
  await page.mouse.move(ghostBox!.x + ghostBox!.width / 2, ghostBox!.y + ghostBox!.height / 2);
  await page.mouse.down();
  await page.mouse.move(ghostBox!.x + ghostBox!.width / 2 + 80, ghostBox!.y + ghostBox!.height / 2 + 120, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-element-pending.png') });

  // Cancel discards pending item & temporary page — returns cleanly to Page 1 with 0 committed objects!
  await page.locator('.lipi-pending-bar').getByRole('button', { name: 'Cancel' }).click();
  await page.waitForTimeout(300);
  await expect(page.locator('.lipi-pending-obj')).toHaveCount(0);
  await expect(page.getByText('Layers (Page 1 · 0)')).toBeVisible();

  // Stage again and Confirm Add -> commits Heading on Page 2!
  await page.getByRole('complementary', { name: 'Elements & Layers' }).getByRole('button', { name: 'Heading', exact: true }).click();
  await page.waitForTimeout(400);
  await page.locator('.lipi-pending-bar').getByRole('button', { name: 'Confirm Add' }).click();
  await page.waitForTimeout(500);
  await expect(page.locator('.lipi-pending-obj')).toHaveCount(0);
  await expect(page.getByText('Layers (Page 2 · 1)')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'after-element-confirmed.png') });

  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});
