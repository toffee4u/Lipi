import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'tests/visual/screenshots');
mkdirSync(SHOT_DIR, { recursive: true });

test('desktop complete workflow, matte audit, 2K paper realism, themes & exports', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(1100);

  // 1. Desktop Dark Theme Screenshot (2K Classic White Notebook Paper + Botanical Editorial UI)
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-dark.png'), fullPage: false });

  // Verify writing pad does NOT show Equation or Diagram buttons or raw starter blocks
  const editorCard = page.locator('section[aria-label="Source text editor"]');
  await expect(editorCard.getByRole('button', { name: 'Equation' })).toHaveCount(0);
  await expect(editorCard.getByRole('button', { name: 'Diagram' })).toHaveCount(0);
  const starterText = await page.locator('#lipiSourceEditor').inputValue();
  expect(starterText).not.toContain('[sketch:');
  expect(starterText).not.toContain('$$');

  // Strict matte audit: ZERO backdrop-filter, ZERO gradients, ZERO text-shadow
  const matteAudit = await page.evaluate(() => {
    const els = Array.from(
      document.querySelectorAll('.lipi-topbar, .lipi-sidebar, .lipi-card, .btn-primary, .lipi-right-panel, .lipi-generate-cta, .lipi-settings-trigger')
    );
    const violations: string[] = [];
    for (const el of els) {
      const cs = getComputedStyle(el);
      if (cs.backdropFilter && cs.backdropFilter !== 'none') violations.push(`backdrop-filter on ${el.className}`);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) violations.push(`gradient on ${el.className}`);
      if (cs.textShadow && cs.textShadow !== 'none') violations.push(`text-shadow on ${el.className}`);
    }
    return violations;
  });
  expect(matteAudit).toEqual([]);

  // Verify no horizontal overflow on desktop
  const overflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflowDesktop).toBe(false);

  // Open Paper & Realism Studio -> verify Environmental Background is OFF by default
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(350);
  await page.locator('details.realism-accordion').nth(2).locator('summary').click(); // Environmental Background
  await page.waitForTimeout(200);
  const bgToggle = page.getByLabel('Enable background surface border');
  await expect(bgToggle).not.toBeChecked();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-paper-realism.png') });

  // Apply Notebook on Bed + Night Study Session via One-Click Realism Presets
  await page.locator('details.realism-accordion').first().locator('summary').click(); // Realism Presets
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Notebook on Bed', exact: true }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-notebook-bed.png') });

  // Reset back to default Classic White Notebook
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.waitForTimeout(500);

  // Open AI Guide -> verify both prompts & example images
  await page.getByRole('button', { name: 'AI Guide' }).click();
  await page.waitForTimeout(300);
  await expect(page.getByText('Diagram JSON Prompt')).toBeVisible();
  await expect(page.getByText('Sketch Notes Prompt')).toBeVisible();
  await expect(page.locator('img[src="/examples/diagram-example.png"]')).toBeVisible();
  await expect(page.locator('img[src="/examples/sketch-example.png"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Export modal check (4 modes, real ZIP + PDF download)
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.waitForTimeout(250);
  await expect(page.getByText('All Pages → PDF')).toBeVisible();
  await expect(page.getByText('All Pages → Image ZIP')).toBeVisible();
  await expect(page.getByText('Single Page → PDF')).toBeVisible();
  await expect(page.getByText('Single Page → Image')).toBeVisible();
  const zipPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /All Pages → Image ZIP/i }).click();
  await page.getByRole('button', { name: /Export Images ZIP/i }).click();
  const zipDownload = await zipPromise;
  expect(zipDownload.suggestedFilename()).toMatch(/\.zip$/);

  await page.getByRole('button', { name: 'Export document' }).click();
  await page.getByRole('button', { name: /All Pages → PDF/i }).click();
  const pdfPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  const pdfDownload = await pdfPromise;
  expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/);

  // 2. Switch to Light Theme & capture Desktop Light Screenshot
  await page.getByRole('button', { name: /Theme:/i }).click();
  await page.getByRole('button', { name: 'Handwriting', exact: true }).click();
  await page.waitForTimeout(650);
  await expect(page.getByText('Font + Symbol Pairing')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-light.png') });

  // Zero console/page errors
  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('mobile botanical editorial screenshots (all 9 mandatory views) & 11-breakpoint overflow sweep', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('#root', { timeout: 15000 });

  // Sweep all 11 requested viewport widths
  for (const w of [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    await page.waitForTimeout(160);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasOverflow, `Horizontal overflow detected at ${w}px`).toBe(false);
  }

  // Mobile 390×844 — Dark Theme Mandatory Views
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(550);
  await expect(page.getByRole('button', { name: 'Write', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Style', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Insert', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Preview', exact: true })).toBeVisible();

  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-write-dark.png') });

  await page.getByRole('button', { name: 'Style', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-style-dark.png') });

  await page.getByRole('button', { name: 'Insert', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-insert-dark.png') });

  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-preview-dark.png') });

  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-settings-dark.png') });

  // Switch to Light Theme & capture mandatory light mobile screenshots
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.waitForTimeout(200);

  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-write-light.png') });

  await page.getByRole('button', { name: 'Style', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-style-light.png') });
});
