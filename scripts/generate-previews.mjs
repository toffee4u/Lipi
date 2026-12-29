import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const URL = 'http://127.0.0.1:5173/';
const DIAG_DIR = resolve(process.cwd(), 'public/textures/diagrams');
const TPL_DIR = resolve(process.cwd(), 'public/textures/templates');
mkdirSync(DIAG_DIR, { recursive: true });
mkdirSync(TPL_DIR, { recursive: true });

const saveDataUrl = (dataUrl, filePath) => {
  const b64 = dataUrl.split(',')[1];
  writeFileSync(filePath, Buffer.from(b64, 'base64'));
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (e) => console.error('PAGEERROR:', e.message));

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

console.log('Generating REAL rendered B.Tech diagram & sketch previews...');
const diagResults = await page.evaluate(async () => {
  const { BTECH_DIAGRAMS } = await import('/src/data/btechDiagrams.ts?v=' + Date.now());
  const { renderDiagramToCanvas } = await import('/src/engines/diagram-engine/jsonRenderer.ts');
  const { renderLipiDocument } = await import('/src/engines/rendering-engine/bridge.ts');
  const { createInitialDocument } = await import('/src/store/useLipiStore.ts');
  const { ensureFontLoaded } = await import('/src/engines/handwriting-engine/provider.ts');

  await ensureFontLoaded('Caveat');
  await ensureFontLoaded('GFS Neohellenic Math');
  await document.fonts.ready;

  const cropInkToThumb = (srcCanvas, tw = 480, th = 300) => {
    const sw = srcCanvas.width;
    const sh = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const data = ctx.getImageData(0, 0, sw, sh).data;
    let minX = sw, minY = sh, maxX = 0, maxY = 0, inkCount = 0;
    for (let y = 0; y < sh; y += 2) {
      for (let x = 0; x < sw; x += 2) {
        const i = (y * sw + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // Non-white ink check (ignores pure white background)
        if (r < 238 || g < 238 || b < 238) {
          inkCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const octx = out.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, tw, th);

    if (inkCount < 15 || maxX <= minX || maxY <= minY) {
      return { dataUrl: out.toDataURL('image/png'), inkCount: 0 };
    }
    const pad = 18;
    const bx = Math.max(0, minX - pad);
    const by = Math.max(0, minY - pad);
    const bw = Math.min(sw - bx, (maxX - minX) + pad * 2);
    const bh = Math.min(sh - by, (maxY - minY) + pad * 2);

    const safePad = 16;
    const scale = Math.min((tw - safePad * 2) / bw, (th - safePad * 2) / bh);
    const dw = bw * scale;
    const dh = bh * scale;
    const dx = (tw - dw) / 2;
    const dy = (th - dh) / 2;
    octx.drawImage(srcCanvas, bx, by, bw, bh, dx, dy, dw, dh);
    return { dataUrl: out.toDataURL('image/png'), inkCount };
  };

  const results = [];
  for (const entry of BTECH_DIAGRAMS) {
    try {
      let rawCanvas;
      if (entry.kind === 'json' && entry.diagram) {
        rawCanvas = document.createElement('canvas');
        rawCanvas.width = Math.max(400, entry.diagram.width + 40);
        rawCanvas.height = Math.max(260, entry.diagram.height + 40);
        const rctx = rawCanvas.getContext('2d');
        rctx.fillStyle = '#ffffff';
        rctx.fillRect(0, 0, rawCanvas.width, rawCanvas.height);
        renderDiagramToCanvas(rctx, entry.diagram, 20, 20, entry.diagram.width, entry.diagram.height, {
          fontFamily: 'Caveat',
          strokeColor: '#193C91',
          forceDocumentStyle: true,
        });
      } else {
        const doc = createInitialDocument();
        doc.source = entry.snippet || '';
        doc.paper.presetId = 'blank_a4';
        doc.paper.sizeId = 'a4';
        doc.paperEffects = {
          ...doc.paperEffects,
          bgFrameEnabled: false,
          grainOn: false,
          grain: 0,
          minorFoldOn: false,
          minorFold: 0,
          cornerFoldOn: false,
          wrinklesOn: false,
          edgeCurlOn: false,
          bindingCurvatureOn: false,
          pageCurvature: 0,
          paperThicknessOn: false,
          paperBendingOn: false,
          penPressureImpressionsOn: false,
          contactShadow: 0,
          shadowIntensity: 0,
          nightLight: 0,
          cameraEnabled: false,
        };
        const out = renderLipiDocument(doc, { performanceMode: true, cleanPrintable: true, renderObjects: false });
        rawCanvas = out.pages[0]?.canvas;
      }
      if (!rawCanvas) {
        results.push({ id: entry.id, ok: false, error: 'no canvas' });
        continue;
      }
      const { dataUrl, inkCount } = cropInkToThumb(rawCanvas, 480, 300);
      results.push({ id: entry.id, ok: inkCount > 0, inkCount, dataUrl });
    } catch (err) {
      results.push({ id: entry.id, ok: false, error: String(err) });
    }
  }
  return results;
});

let blankDiag = 0;
for (const r of diagResults) {
  if (r.dataUrl) saveDataUrl(r.dataUrl, resolve(DIAG_DIR, `${r.id}.png`));
  if (!r.ok) {
    blankDiag++;
    console.log(`  [WARN] ${r.id}: ink=${r.inkCount ?? 0} err=${r.error ?? ''}`);
  } else {
    console.log(`  [OK] ${r.id}: ink=${r.inkCount}`);
  }
}
console.log(`Diagrams done: ${diagResults.length} total, ${blankDiag} warnings.`);

console.log('Generating REAL rendered Template previews...');
const tplResults = await page.evaluate(async () => {
  const { LIPI_TEMPLATES } = await import('/src/data/templates.ts');
  const { renderLipiDocument } = await import('/src/engines/rendering-engine/bridge.ts');
  const { createInitialDocument } = await import('/src/store/useLipiStore.ts');
  const { ensureFontLoaded } = await import('/src/engines/handwriting-engine/provider.ts');

  const results = [];
  for (const tpl of LIPI_TEMPLATES) {
    try {
      await ensureFontLoaded(tpl.fontFamily);
      await document.fonts.ready;
      const doc = createInitialDocument();
      doc.title = tpl.title;
      doc.source = tpl.content;
      doc.handwriting.fontFamily = tpl.fontFamily;
      doc.paper.presetId = tpl.paperId;
      doc.paper.sizeId = tpl.pageSize || 'a4';
      doc.ink.profileKey = tpl.inkKey;
      doc.paperEffects = {
        ...doc.paperEffects,
        bgFrameEnabled: false,
        cameraEnabled: false,
        nightLight: 0,
      };
      const out = renderLipiDocument(doc, { performanceMode: true, cleanPrintable: true, renderObjects: false });
      const cv = out.pages[0]?.canvas;
      if (!cv) {
        results.push({ id: tpl.id, ok: false, error: 'no canvas' });
        continue;
      }
      const thumb = document.createElement('canvas');
      thumb.width = 270;
      thumb.height = Math.round((270 * cv.height) / Math.max(1, cv.width));
      const tctx = thumb.getContext('2d');
      tctx.fillStyle = '#ffffff';
      tctx.fillRect(0, 0, thumb.width, thumb.height);
      tctx.drawImage(cv, 0, 0, thumb.width, thumb.height);
      results.push({ id: tpl.id, ok: true, dataUrl: thumb.toDataURL('image/png') });
    } catch (err) {
      results.push({ id: tpl.id, ok: false, error: String(err) });
    }
  }
  return results;
});

for (const r of tplResults) {
  if (r.dataUrl) saveDataUrl(r.dataUrl, resolve(TPL_DIR, `${r.id}.png`));
  console.log(`  [${r.ok ? 'OK' : 'ERR'}] tpl ${r.id} ${r.error ?? ''}`);
}

await browser.close();
console.log('ALL DONE!');
