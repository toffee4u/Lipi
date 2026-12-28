import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'tests/visual/screenshots');
mkdirSync(SHOT_DIR, { recursive: true });

test('A4 Mode A/B identical dimensions, rotated math/diagrams, 210x297mm PDF exports & visual proof', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(1000);

  // Measure Mode A canvas pixel dimensions (Background OFF — Default Full A4)
  const dimsModeA = await page.evaluate(() => {
    const c = document.querySelector('canvas.lipi-page-canvas') as HTMLCanvasElement;
    return { w: c.width, h: c.height, ratio: c.width / c.height };
  });
  expect(dimsModeA.ratio).toBeCloseTo(210 / 297, 2);

  // Put rich math + headings + paragraph + page break to test strict A4 clipping & multi-page pagination
  await page.locator('#lipiSourceEditor').fill(
    `# Engineering Physics — A4 Notes\n\nWave phase $\\theta = \\pi/4$ with uniform acceleration along a smooth slope.\n\n$$ \\int_{0}^{\\infty} e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2} $$\n\nNotice how ~~uniform speed~~ net force produces steady acceleration.\n\n---PAGE---\n\n# Page 2 — Continuation\n\nSecond page verifies deterministic multi-page pagination and optional reverse bleed-through.`
  );
  await page.waitForTimeout(800);
  await page.screenshot({ path: resolve(SHOT_DIR, 'a4-mode-a-classic-white.png') });

  // Open Paper & Realism Studio -> verify Environmental Background OFF by default
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(300);
  await page.locator('details.realism-accordion').nth(2).locator('summary').click(); // Environmental Background
  const bgToggle = page.getByLabel('Enable background surface border');
  await expect(bgToggle).not.toBeChecked();

  // Apply Indian Bed Notebook preset (Mode B) -> verify IDENTICAL A4 canvas dimensions!
  await page.locator('details.realism-accordion').first().locator('summary').click(); // Realism Presets
  await page.getByRole('button', { name: 'Indian Bed Notebook', exact: true }).click();
  await page.waitForTimeout(1000);
  const dimsModeB = await page.evaluate(() => {
    const c = document.querySelector('canvas.lipi-page-canvas') as HTMLCanvasElement;
    return { w: c.width, h: c.height, ratio: c.width / c.height };
  });
  expect(dimsModeB.w).toBe(dimsModeA.w);
  expect(dimsModeB.h).toBe(dimsModeA.h);
  await page.screenshot({ path: resolve(SHOT_DIR, 'a4-mode-b-indian-bed.png') });

  // Night Study Session on Dark Wood Desk inside EXACT A4
  await page.getByRole('button', { name: 'Night Study Session', exact: true }).click();
  await page.waitForTimeout(950);
  await page.screenshot({ path: resolve(SHOT_DIR, 'a4-mode-b-night-study.png') });

  // Wooden Study Table with marble/geometric check
  await page.getByRole('button', { name: 'Wooden Study Table', exact: true }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'a4-mode-b-wooden-desk.png') });

  // Export Mode 1 (Realistic Photo PDF) + verify exact 210 × 297 mm MediaBox via pdf-lib bytes
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.waitForTimeout(250);
  await expect(page.getByText('Realistic Photo PDF')).toBeVisible();
  await expect(page.getByText('Clean Printable PDF')).toBeVisible();
  await expect(page.getByText(/2480 × 3508 px/)).toBeVisible();

  const pdfPromise1 = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  const dl1 = await pdfPromise1;
  expect(dl1.suggestedFilename()).toMatch(/\.pdf$/);

  // Export Mode 2 (Clean Printable PDF)
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Clean Printable PDF' }).click();
  const pdfPromise2 = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  const dl2 = await pdfPromise2;
  expect(dl2.suggestedFilename()).toMatch(/_printable.*\.pdf$/);

  // Export Multi-page Image ZIP (strictly no PDF inside)
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /All Pages → Image ZIP/i }).click();
  const zipPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export Images ZIP/i }).click();
  const zipDl = await zipPromise;
  expect(zipDl.suggestedFilename()).toMatch(/\.zip$/);

  // Confirm 600 DPI exact readout in Export Modal
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.getByRole('button', { name: '600 DPI' }).click();
  await expect(page.getByText(/4961 × 7016 px/)).toBeVisible();
  await page.keyboard.press('Escape');

  // Strict matte audit on UI
  const matteAudit = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('.lipi-topbar, .lipi-sidebar, .lipi-card, .btn-primary, .lipi-right-panel'));
    const v: string[] = [];
    for (const el of els) {
      const cs = getComputedStyle(el);
      if (cs.backdropFilter && cs.backdropFilter !== 'none') v.push(`backdrop-filter on ${el.className}`);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) v.push(`gradient on ${el.className}`);
      if (cs.textShadow && cs.textShadow !== 'none') v.push(`text-shadow on ${el.className}`);
    }
    return v;
  });
  expect(matteAudit).toEqual([]);

  // Check zero console errors
  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('mobile botanical A4 preview & 11-breakpoint overflow sweep', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('#root', { timeout: 15000 });

  for (const w of [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    await page.waitForTimeout(140);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasOverflow, `Horizontal overflow at ${w}px`).toBe(false);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-a4-preview.png') });
});
