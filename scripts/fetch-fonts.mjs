/**
 * Fetches verified self-hosted Google Fonts WOFF2 subsets (latin) into public/fonts/
 * and generates src/data/fontsCatalog.generated.json + assets/fonts/LIPI_FONT_LICENSES.json.
 *
 * Run: node scripts/fetch-fonts.mjs
 */

import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'public/fonts');
const CATALOG_OUT = resolve(ROOT, 'src/data/fontsCatalog.generated.json');
const LICENSES_OUT = resolve(ROOT, 'public/fonts/LICENSES.json');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Editorial & UI base fonts loaded eagerly
const UI_FONTS = [
  { family: 'Lora', weights: '400;500;600;700', category: 'serif', license: 'SIL OFL 1.1' },
  { family: 'Inter', weights: '400;500;600;700', category: 'sans', license: 'SIL OFL 1.1' },
  { family: 'JetBrains Mono', weights: '400;500;600', category: 'mono', license: 'SIL OFL 1.1' },
];

// 55 genuinely distinct open-license handwriting styles (SIL OFL 1.1 / Apache-2.0)
// Categories: neat, everyday, fast, messy, cursive, semi-cursive, compact, technical, rounded, slanted, upright, relaxed, notes, calligraphy
const HANDWRITING_FONTS = [
  { family: 'Caveat', weights: '400;600;700', category: 'everyday', label: 'Natural Flowing', cursive: true, scale: 1.15, license: 'SIL OFL 1.1', tags: ['natural', 'student', 'flowing', 'everyday'], eager: true },
  { family: 'Kalam', weights: '300;400;700', category: 'neat', label: 'Engineering Print', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['neat', 'student', 'technical', 'notes'], eager: true },
  { family: 'Patrick Hand', weights: '400', category: 'neat', label: 'Clean Marker Print', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['neat', 'upright', 'readable', 'notes'], eager: true },
  { family: 'Indie Flower', weights: '400', category: 'relaxed', label: 'Relaxed Journal', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['relaxed', 'rounded', 'friendly', 'journal'], eager: true },
  { family: 'Shadows Into Light', weights: '400', category: 'fast', label: 'Quick Sketch Notes', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['fast', 'slanted', 'light', 'notes'], eager: true },
  { family: 'Caveat Brush', weights: '400', category: 'everyday', label: 'Brush Tip Note', cursive: true, scale: 1.12, license: 'SIL OFL 1.1', tags: ['bold', 'expressive', 'headings'] },
  { family: 'Patrick Hand SC', weights: '400', category: 'technical', label: 'Small Caps Print', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['small-caps', 'technical', 'labels'] },
  { family: 'Handlee', weights: '400', category: 'neat', label: 'Neat Student Pen', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['neat', 'student', 'notebook', 'clear'] },
  { family: 'Bad Script', weights: '400', category: 'slanted', label: 'Slanted Ballpoint', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['slanted', 'ballpoint', 'everyday'] },
  { family: 'Homemade Apple', weights: '400', category: 'cursive', label: 'Classic Cursive', cursive: true, scale: 0.88, license: 'Apache-2.0', tags: ['cursive', 'vintage', 'letter'] },
  { family: 'Nothing You Could Do', weights: '400', category: 'fast', label: 'Breezy Lecture Note', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['fast', 'light', 'airy', 'classroom'] },
  { family: 'Covered By Your Grace', weights: '400', category: 'relaxed', label: 'Tall Casual Print', cursive: false, scale: 1.08, license: 'SIL OFL 1.1', tags: ['tall', 'relaxed', 'upright'] },
  { family: 'Architects Daughter', weights: '400', category: 'technical', label: 'Architect Draft', cursive: false, scale: 0.95, license: 'SIL OFL 1.1', tags: ['technical', 'engineering', 'architect', 'upright'] },
  { family: 'Gloria Hallelujah', weights: '400', category: 'messy', label: 'Energetic Notebook', cursive: false, scale: 0.95, license: 'SIL OFL 1.1', tags: ['messy', 'playful', 'bold', 'student'] },
  { family: 'Shadows Into Light Two', weights: '400', category: 'neat', label: 'Light Classroom Print', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['neat', 'light', 'upright', 'student'] },
  { family: 'Just Another Hand', weights: '400', category: 'compact', label: 'Compact Narrow', cursive: false, scale: 1.24, license: 'Apache-2.0', tags: ['compact', 'narrow', 'dense', 'fast'] },
  { family: 'Nanum Pen Script', weights: '400', category: 'everyday', label: 'Soft Gel Pen', cursive: false, scale: 1.18, license: 'SIL OFL 1.1', tags: ['soft', 'gel', 'everyday', 'rounded'] },
  { family: 'Gochi Hand', weights: '400', category: 'rounded', label: 'Rounded Everyday', cursive: false, scale: 1.05, license: 'SIL OFL 1.1', tags: ['rounded', 'student', 'warm', 'everyday'] },
  { family: 'Reenie Beanie', weights: '400', category: 'fast', label: 'Rapid Marginalia', cursive: true, scale: 1.25, license: 'SIL OFL 1.1', tags: ['fast', 'messy', 'thin', 'margins'] },
  { family: 'Rock Salt', weights: '400', category: 'messy', label: 'Rough Felt Marker', cursive: false, scale: 0.80, license: 'Apache-2.0', tags: ['rough', 'marker', 'messy', 'wide'] },
  { family: 'Coming Soon', weights: '400', category: 'upright', label: 'Tidy Upright Print', cursive: false, scale: 0.96, license: 'Apache-2.0', tags: ['upright', 'neat', 'readable'] },
  { family: 'Schoolbell', weights: '400', category: 'rounded', label: 'Friendly Classroom', cursive: false, scale: 1.02, license: 'Apache-2.0', tags: ['rounded', 'classroom', 'school'] },
  { family: 'Neucha', weights: '400', category: 'everyday', label: 'Calm Ink Print', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['calm', 'upright', 'everyday', 'notes'] },
  { family: 'Short Stack', weights: '400', category: 'rounded', label: 'Short Blocky Note', cursive: false, scale: 0.94, license: 'SIL OFL 1.1', tags: ['rounded', 'compact', 'clear'] },
  { family: 'Sue Ellen Francisco', weights: '400', category: 'compact', label: 'Tall Fine Liner', cursive: false, scale: 1.20, license: 'SIL OFL 1.1', tags: ['compact', 'tall', 'thin', 'fineliner'] },
  { family: 'Cedarville Cursive', weights: '400', category: 'cursive', label: 'Delicate Cursive', cursive: true, scale: 0.98, license: 'SIL OFL 1.1', tags: ['cursive', 'delicate', 'slanted', 'connected'] },
  { family: 'Dancing Script', weights: '400;600', category: 'calligraphy', label: 'Modern Brush Script', cursive: true, scale: 1.05, license: 'SIL OFL 1.1', tags: ['calligraphy', 'cursive', 'lively', 'headings'] },
  { family: 'Sacramento', weights: '400', category: 'cursive', label: 'Monoline Ribbon', cursive: true, scale: 1.15, license: 'SIL OFL 1.1', tags: ['cursive', 'monoline', 'elegant'] },
  { family: 'Allura', weights: '400', category: 'calligraphy', label: 'Copperplate Flourish', cursive: true, scale: 1.18, license: 'SIL OFL 1.1', tags: ['calligraphy', 'formal', 'connected'] },
  { family: 'Marck Script', weights: '400', category: 'semi-cursive', label: 'Flowing Ballpoint', cursive: true, scale: 1.04, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'slanted', 'smooth'] },
  { family: 'Satisfy', weights: '400', category: 'calligraphy', label: 'Smooth Fountain', cursive: true, scale: 1.02, license: 'Apache-2.0', tags: ['calligraphy', 'fountain', 'connected'] },
  { family: 'Parisienne', weights: '400', category: 'calligraphy', label: 'Fine Nib Script', cursive: true, scale: 1.08, license: 'SIL OFL 1.1', tags: ['calligraphy', 'vintage', 'letter'] },
  { family: 'Courgette', weights: '400', category: 'semi-cursive', label: 'Medium Brush Note', cursive: true, scale: 0.98, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'bold', 'warm'] },
  { family: 'Yellowtail', weights: '400', category: 'calligraphy', label: 'Vintage Sign Script', cursive: true, scale: 1.05, license: 'Apache-2.0', tags: ['calligraphy', 'retro', 'connected'] },
  { family: 'La Belle Aurore', weights: '400', category: 'cursive', label: 'Loose Diary Script', cursive: true, scale: 1.08, license: 'SIL OFL 1.1', tags: ['cursive', 'diary', 'relaxed', 'slanted'] },
  { family: 'Dawning of a New Day', weights: '400', category: 'cursive', label: 'Whisper Ink Script', cursive: true, scale: 1.24, license: 'SIL OFL 1.1', tags: ['cursive', 'thin', 'airy', 'letter'] },
  { family: 'Calligraffitti', weights: '400', category: 'messy', label: 'Expressive Nib', cursive: true, scale: 0.94, license: 'Apache-2.0', tags: ['expressive', 'slanted', 'calligraphy'] },
  { family: 'The Girl Next Door', weights: '400', category: 'relaxed', label: 'Casual Notebook', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['relaxed', 'student', 'friendly'] },
  { family: 'Give You Glory', weights: '400', category: 'messy', label: 'Unrushed Sketch', cursive: false, scale: 1.05, license: 'SIL OFL 1.1', tags: ['messy', 'organic', 'relaxed'] },
  { family: 'Waiting for the Sunrise', weights: '400', category: 'relaxed', label: 'Pencil Sketch Hand', cursive: false, scale: 1.08, license: 'SIL OFL 1.1', tags: ['relaxed', 'pencil', 'tall', 'thin'] },
  { family: 'Edu SA Beginner', weights: '400;600', category: 'neat', label: 'Neat School Cursive', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['neat', 'student', 'notes', 'clear'] },
  { family: 'Edu TAS Beginner', weights: '400;600', category: 'upright', label: 'Upright Study Note', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['upright', 'student', 'exam', 'clean'] },
  { family: 'Edu VIC WA NT Beginner', weights: '400;600', category: 'semi-cursive', label: 'Balanced Semi-Cursive', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'balanced', 'notes'] },
  { family: 'Edu NSW ACT Foundation', weights: '400;600', category: 'notes', label: 'Foundation Lecture', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['notes', 'neat', 'readable', 'professional'] },
  { family: 'Dekko', weights: '400', category: 'rounded', label: 'Marker Sketchbook', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['rounded', 'marker', 'clear', 'devanagari-sibling'] },
  { family: 'Mali', weights: '400;600', category: 'rounded', label: 'Smooth Rounded Note', cursive: false, scale: 0.96, license: 'SIL OFL 1.1', tags: ['rounded', 'neat', 'friendly', 'journal'] },
  { family: 'Itim', weights: '400', category: 'notes', label: 'Clean Diary Print', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['notes', 'clean', 'upright', 'readable'] },
  { family: 'Sriracha', weights: '400', category: 'everyday', label: 'Bold Notebook Ink', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['bold', 'everyday', 'readable', 'marker'] },
  { family: 'Pangolin', weights: '400', category: 'technical', label: 'Steady Gel Print', cursive: false, scale: 0.95, license: 'SIL OFL 1.1', tags: ['technical', 'upright', 'steady'] },
  { family: 'Annie Use Your Telescope', weights: '400', category: 'compact', label: 'Narrow Ballpoint', cursive: false, scale: 1.12, license: 'SIL OFL 1.1', tags: ['compact', 'narrow', 'student', 'fast'] },
  { family: 'Loved by the King', weights: '400', category: 'compact', label: 'Slim Pen Print', cursive: false, scale: 1.16, license: 'SIL OFL 1.1', tags: ['compact', 'tall', 'slim'] },
  { family: 'Zeyada', weights: '400', category: 'cursive', label: 'Quick Slanted Script', cursive: true, scale: 1.18, license: 'SIL OFL 1.1', tags: ['cursive', 'slanted', 'fast', 'messy'] },
  { family: 'Crafty Girls', weights: '400', category: 'rounded', label: 'Playful Print', cursive: false, scale: 0.98, license: 'Apache-2.0', tags: ['rounded', 'playful', 'upright'] },
  { family: 'Mansalva', weights: '400', category: 'messy', label: 'Urgent Margin Note', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['messy', 'fast', 'bold', 'notes'] },
  { family: 'Permanent Marker', weights: '400', category: 'notes', label: 'Chisel Marker Head', cursive: false, scale: 0.88, license: 'Apache-2.0', tags: ['marker', 'bold', 'headings'] },
  { family: 'Great Vibes', weights: '400', category: 'calligraphy', label: 'Formal Invitation', cursive: true, scale: 1.18, license: 'SIL OFL 1.1', tags: ['calligraphy', 'formal', 'connected'] },
];

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function fetchFontFamily(entry) {
  const familyParam = encodeURIComponent(entry.family).replace(/%20/g, '+');
  const weights = entry.weights || '400';
  const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@${weights}&display=swap`;
  const resp = await fetch(cssUrl, { headers: { 'User-Agent': UA } });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} for ${entry.family}`);
  }
  const css = await resp.text();
  const blocks = [];
  const blockRegex = /\/\*\s*([^*]+?)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
  let m;
  while ((m = blockRegex.exec(css)) !== null) {
    const subset = m[1].trim();
    if (subset !== 'latin') continue;
    const body = m[2];
    const weightMatch = body.match(/font-weight:\s*(\d+)/);
    const urlMatch = body.match(/src:\s*url\((https:\/\/[^)]+\.woff2)\)/);
    const urMatch = body.match(/unicode-range:\s*([^;]+)/);
    if (!weightMatch || !urlMatch) continue;
    blocks.push({
      subset,
      weight: weightMatch[1],
      url: urlMatch[1],
      unicodeRange: urMatch ? urMatch[1].trim() : '',
    });
  }

  // Deduplicate by weight
  const byWeight = new Map();
  for (const b of blocks) {
    if (!byWeight.has(b.weight)) byWeight.set(b.weight, b);
  }

  const files = [];
  for (const [weight, b] of byWeight.entries()) {
    const filename = `${slugify(entry.family)}-${weight}.woff2`;
    const filePath = resolve(OUT_DIR, filename);
    let needDownload = true;
    try {
      const s = await stat(filePath);
      if (s.size > 1000) needDownload = false;
    } catch { /* missing */ }

    if (needDownload) {
      const fResp = await fetch(b.url);
      if (!fResp.ok) throw new Error(`Font binary HTTP ${fResp.status}: ${entry.family} ${weight}`);
      const buf = Buffer.from(await fResp.arrayBuffer());
      await writeFile(filePath, buf);
    }
    const s = await stat(filePath);
    files.push({
      weight,
      file: `/fonts/${filename}`,
      bytes: s.size,
      unicodeRange: b.unicodeRange,
    });
  }

  if (files.length === 0) {
    throw new Error(`No latin woff2 found for ${entry.family}`);
  }
  return files;
}

async function runPool(items, concurrency, fn) {
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const cur = idx++;
      try {
        results[cur] = { ok: true, entry: items[cur], files: await fn(items[cur]) };
      } catch (err) {
        results[cur] = { ok: false, entry: items[cur], error: err.message };
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(resolve(ROOT, 'src/data'), { recursive: true });

  console.log(`Fetching ${UI_FONTS.length} UI fonts + ${HANDWRITING_FONTS.length} handwriting fonts...`);
  const uiRes = await runPool(UI_FONTS, 4, fetchFontFamily);
  const hwRes = await runPool(HANDWRITING_FONTS, 8, fetchFontFamily);

  const okUi = [];
  for (const r of uiRes) {
    if (r.ok) {
      okUi.push({
        id: slugify(r.entry.family),
        family: r.entry.family,
        category: r.entry.category,
        license: r.entry.license,
        files: r.files,
      });
    } else {
      console.warn(`  [WARN] UI font skipped: ${r.entry.family} — ${r.error}`);
    }
  }

  const okHw = [];
  for (const r of hwRes) {
    if (r.ok) {
      okHw.push({
        id: slugify(r.entry.family),
        family: r.entry.family,
        label: r.entry.label,
        category: r.entry.category,
        cursive: Boolean(r.entry.cursive),
        scale: r.entry.scale || 1.0,
        license: r.entry.license,
        tags: r.entry.tags || [],
        eager: Boolean(r.entry.eager),
        files: r.files,
      });
    } else {
      console.warn(`  [WARN] HW font skipped: ${r.entry.family} — ${r.error}`);
    }
  }

  const totalBytes = [...okUi, ...okHw]
    .flatMap(f => f.files)
    .reduce((sum, x) => sum + x.bytes, 0);

  const catalog = {
    generatedAt: new Date().toISOString(),
    uiFonts: okUi,
    handwritingFonts: okHw,
    totalHandwritingCount: okHw.length,
    totalBytes,
  };

  await writeFile(CATALOG_OUT, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  await writeFile(LICENSES_OUT, JSON.stringify({
    note: 'All self-hosted fonts are downloaded from Google Fonts under open licenses (SIL Open Font License 1.1 or Apache License 2.0).',
    fonts: [...okUi, ...okHw].map(f => ({
      family: f.family,
      license: f.license,
      weights: f.files.map(x => x.weight),
    })),
  }, null, 2) + '\n', 'utf8');

  console.log(`Done: ${okUi.length} UI fonts, ${okHw.length} handwriting fonts (${(totalBytes / 1024 / 1024).toFixed(2)} MB total)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
