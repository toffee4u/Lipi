/**
 * Generates rasterized PNG PWA icons from public/icons/lipi-mark.svg
 * using Playwright Chromium so icons match the exact botanical litchi SVG.
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const svg = readFileSync(resolve(ROOT, 'public/icons/lipi-mark.svg'), 'utf8');

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const size of [32, 192, 512]) {
    await page.setViewportSize({ width: size, height: size });
    const bg = size === 32 ? 'transparent' : '#242329';
    const pad = size === 32 ? '0' : `${Math.round(size * 0.12)}px`;
    await page.setContent(`
      <!doctype html>
      <html>
        <body style="margin:0;padding:${pad};width:${size}px;height:${size}px;box-sizing:border-box;background:${bg};display:flex;align-items:center;justify-content:center;overflow:hidden;">
          <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">${svg.replace(/width="64"\s+height="64"/, 'style="width:100%;height:100%;display:block;"')}</div>
        </body>
      </html>
    `);
    const outPath = size === 32
      ? resolve(ROOT, 'public/icons/favicon-32.png')
      : resolve(ROOT, `public/icons/lipi-icon-${size}.png`);
    await page.screenshot({ path: outPath, omitBackground: size === 32 });
    console.log(`Generated ${outPath}`);
  }
} finally {
  await browser.close();
}
