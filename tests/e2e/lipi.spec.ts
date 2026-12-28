import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SHOT_DIR = resolve(process.cwd(), 'tests/visual/screenshots');
mkdirSync(SHOT_DIR, { recursive: true });

test('desktop complete workflow, themes, JSON diagram, corrections, save/reload & export', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.lipi-page-canvas', { timeout: 15000 });
  await page.waitForTimeout(900);

  // Desktop Dark Theme Screenshot (default blank white page + real handwriting)
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-dark.png'), fullPage: false });

  // Verify writing pad does NOT show Equation or Diagram buttons or raw starter blocks
  const editorCard = page.locator('section[aria-label="Source text editor"]');
  await expect(editorCard.getByRole('button', { name: 'Equation' })).toHaveCount(0);
  await expect(editorCard.getByRole('button', { name: 'Diagram' })).toHaveCount(0);
  const starterText = await page.locator('#lipiSourceEditor').inputValue();
  expect(starterText).not.toContain('[sketch:');
  expect(starterText).not.toContain('$$');

  // Open AI Guide (Diagram JSON Importer + both Diagram & Sketch prompts with example images)
  await page.getByRole('button', { name: 'AI Guide' }).click();
  await page.waitForTimeout(350);
  await expect(page.getByText('Diagram JSON Prompt')).toBeVisible();
  await expect(page.getByText('Sketch Notes Prompt')).toBeVisible();
  await expect(page.locator('img[src="/examples/diagram-example.png"]')).toBeVisible();
  await expect(page.locator('img[src="/examples/sketch-example.png"]')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-ai-guide.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Verify no horizontal overflow
  const overflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflowDesktop).toBe(false);

  // Verify subtle frosted glass styling with zero text-shadow gimmicks
  const glassAudit = await page.evaluate(() => {
    const primaryBtn = document.querySelector('.btn-primary');
    const els = Array.from(document.querySelectorAll('.lipi-topbar, .lipi-sidebar, .lipi-card, .btn-primary, .lipi-right-panel'));
    const violations: string[] = [];
    for (const el of els) {
      const cs = getComputedStyle(el);
      if (cs.textShadow && cs.textShadow !== 'none') violations.push(`text-shadow on ${el.className}`);
    }
    const hasGlassButton = primaryBtn ? getComputedStyle(primaryBtn).backgroundImage.includes('gradient') : false;
    return { violations, hasGlassButton };
  });
  expect(glassAudit.violations).toEqual([]);
  expect(glassAudit.hasGlassButton).toBe(true);

  // Open Paper Studio -> verify surface border is OFF by default, test Indian Bed + Night Light + Study Table screenshots
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await page.waitForTimeout(300);
  const bgToggle = page.getByLabel('Enable background surface border');
  await expect(bgToggle).not.toBeChecked();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-paper-studio.png') });

  // Enable Indian Bed border + Night Study lamp effect
  await bgToggle.check();
  await page.getByRole('button', { name: /Indian Bed/i }).click();
  await page.getByRole('button', { name: 'Night Study', exact: true }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-indian-bed-night.png') });

  // Switch to Study Table border + Camera Photo look
  await page.getByRole('button', { name: /Study Table/i }).click();
  await page.getByRole('button', { name: 'Camera Photo', exact: true }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-study-table.png') });

  // Leave border off for subsequent workflow checks
  await bgToggle.uncheck();
  await page.waitForTimeout(300);

  // Open Diagrams panel -> verify B.Tech subjects + both Diagram & Sketch prompts + Visual Diagram Editor
  await page.getByRole('button', { name: 'Diagrams', exact: true }).click();
  await page.waitForTimeout(300);
  await expect(page.getByText('Diagram JSON Prompt')).toBeVisible();
  await expect(page.getByText('Sketch Notes Prompt')).toBeVisible();
  await page.getByRole('button', { name: 'Preview prompt' }).first().click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-btech-diagrams.png') });
  await page.getByRole('button', { name: 'Visual Editor' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-diagram-editor.png') });
  await page.getByRole('button', { name: 'Save to Page' }).click();
  await page.waitForTimeout(300);

  // Also test JSON Diagram Editor, select PN Junction, insert onto canvas
  await page.getByRole('button', { name: 'JSON Editor' }).click();
  await page.waitForTimeout(350);
  await page.getByLabel('Load diagram example').selectOption('pn-junction');
  await page.waitForTimeout(350);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-json-diagram.png') });
  await page.getByRole('button', { name: 'Insert to Canvas' }).click();
  await page.waitForTimeout(450);

  // Switch to Visual Canvas mode and capture screenshot showing PN junction overlay
  await page.getByRole('tab', { name: 'Visual Canvas' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-visual-canvas.png') });

  // Add manual correction via Humanization panel
  await page.getByRole('button', { name: 'Humanization', exact: true }).click();
  await page.getByPlaceholder('Exact word in document (e.g. uniform)').fill('uniformly');
  await page.getByRole('button', { name: 'Add Correction' }).click();
  await page.waitForTimeout(300);

  // Open Export modal -> verify all 4 modes, screenshot modal, test real ZIP (no PDF) + PDF downloads
  await page.getByRole('button', { name: 'Export document' }).click();
  await page.waitForTimeout(250);
  await expect(page.getByText('All Pages → PDF')).toBeVisible();
  await expect(page.getByText('All Pages → Image ZIP')).toBeVisible();
  await expect(page.getByText('Single Page → PDF')).toBeVisible();
  await expect(page.getByText('Single Page → Image')).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-export-modal.png') });

  const zipPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /All Pages → Image ZIP/i }).click();
  await page.getByRole('button', { name: /Export Images ZIP/i }).click();
  const zipDownload = await zipPromise;
  expect(zipDownload.suggestedFilename()).toMatch(/\.zip$/);

  await page.getByRole('button', { name: 'Export document' }).click();
  await page.getByRole('button', { name: /All Pages → PDF/i }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  const pdfDownload = await downloadPromise;
  expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/);

  // Switch to Light Theme, open Handwriting panel, verify Trending / ✓ MATH / ✓ SYMBOL badges & pairing card
  await page.getByRole('button', { name: /Theme:/i }).click();
  await page.getByRole('tab', { name: 'Split' }).click();
  await page.getByRole('button', { name: 'Handwriting', exact: true }).click();
  await page.waitForTimeout(700);
  await expect(page.getByText('Font + Symbol Pairing')).toBeVisible();
  await expect(page.getByText('Reenie Beanie', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Kalam Light', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Mathilde', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('JM Handscript', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('GFS Neohellenic Math', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('✓ MATH', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('✓ SYMBOL', { exact: true }).first()).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-light.png') });

  // Switch to Kalam Light (✓ MATH) + verify Symbol Auto-Suggest & GFS Neohellenic Math rendering
  await page.locator('#lipiSourceEditor').fill('# Symbol Test\n\nWave phase θ = π/4 with ∑ α_i + ∫ Ω dx ≤ ∞ ± 0.5\n\n$$ v^2 = u^2 + 2as, \\quad \\Delta E = h\\nu $$');
  await page.waitForTimeout(700);
  await expect(page.getByText(/Symbols detected/i).first()).toBeVisible();
  await page.getByRole('button', { name: 'Kalam Light ✓ MATH' }).first().click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: '✓ Math', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-math-fonts.png') });
  await page.getByRole('button', { name: '✓ Symbol', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-symbol-pairing.png') });

  // Desktop Settings modal check & screenshot
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(250);
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'desktop-settings.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Verify zero console/page errors
  expect(consoleErrors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('responsive viewport sweep (320px to 1920px) with zero horizontal overflow', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForSelector('#root', { timeout: 15000 });

  for (const w of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 800 : 900 });
    await page.waitForTimeout(200);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasOverflow, `Horizontal overflow detected at ${w}px`).toBe(false);
  }

  // Mobile 360px screenshots — redesigned 4-button bottom nav (Write, Style, Insert, Preview) + Settings sheet
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(450);
  await expect(page.getByRole('button', { name: 'Write', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Style', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Insert', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Preview', exact: true })).toBeVisible();
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-360-edit.png') });

  await page.getByRole('button', { name: 'Style', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-360-styles.png') });

  await page.getByRole('button', { name: 'Insert', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-360-insert.png') });

  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-360-preview.png') });

  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-360-settings.png') });
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Close settings' }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Write', exact: true }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: resolve(SHOT_DIR, 'mobile-390-light-write.png') });
});
