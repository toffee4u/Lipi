/**
 * Fetches ONLY genuine human-like pen-on-paper handwriting fonts (SIL OFL 1.1 / Apache-2.0)
 * into public/fonts/, removes computer-like/comic/display/marker fonts, and generates
 * src/data/fontsCatalog.generated.json + public/fonts/LICENSES.json.
 *
 * Run: node scripts/fetch-fonts.mjs
 */

import { mkdir, writeFile, readdir, unlink, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'public/fonts');
const CATALOG_OUT = resolve(ROOT, 'src/data/fontsCatalog.generated.json');
const LICENSES_OUT = resolve(ROOT, 'public/fonts/LICENSES.json');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// UI chrome fonts only (never exposed in the handwriting selector)
const UI_FONTS = [
  { family: 'Lora', weights: '400;500;600;700', category: 'serif', license: 'SIL OFL 1.1' },
  { family: 'Inter', weights: '400;500;600;700', category: 'sans', license: 'SIL OFL 1.1' },
  { family: 'JetBrains Mono', weights: '400;500;600', category: 'mono', license: 'SIL OFL 1.1' },
];

// Curated REAL human-like pen/pencil/ballpoint/gel handwriting fonts ONLY.
// Explicitly excluded computer-like, comic, poster-marker, stencil, and wedding-display fonts:
// (No Permanent Marker, Rock Salt, Patrick Hand SC, Short Stack, Crafty Girls, Pangolin,
//  Gloria Hallelujah, Schoolbell, Coming Soon, Itim, Sriracha, Dekko, Mali, Mansalva,
//  Yellowtail, Satisfy, Courgette, Allura, Great Vibes, Parisienne, Dancing Script,
//  Sacramento, Calligraffitti, Architects Daughter, Caveat Brush.)
const HANDWRITING_FONTS = [
  // Eager core natural hands
  { family: 'Caveat', weights: '400;500;600;700', category: 'everyday', label: 'Natural Ballpoint', cursive: true, scale: 1.14, license: 'SIL OFL 1.1', tags: ['natural', 'student', 'everyday', 'pen'], eager: true },
  { family: 'Kalam', weights: '300;400;700', category: 'neat', label: 'Neat Student Pen', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['neat', 'student', 'notebook', 'clear'], eager: true },
  { family: 'Edu AU VIC WA NT Hand', weights: '400;500;600', category: 'neat', label: 'Real Notebook Hand', cursive: true, scale: 0.98, license: 'SIL OFL 1.1', tags: ['natural', 'student', 'neat', 'cursive'], eager: true },
  { family: 'Handlee', weights: '400', category: 'neat', label: 'Clean Everyday Pen', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['neat', 'everyday', 'readable'], eager: true },
  { family: 'Indie Flower', weights: '400', category: 'relaxed', label: 'Relaxed Journal', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['relaxed', 'journal', 'warm'], eager: true },

  // Authentic everyday & student handwriting
  { family: 'Patrick Hand', weights: '400', category: 'neat', label: 'Tidy Upright Pen', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['neat', 'upright', 'notes'] },
  { family: 'Edu SA Beginner', weights: '400;500;600', category: 'neat', label: 'School Exercise Book', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['student', 'school', 'neat', 'natural'] },
  { family: 'Edu TAS Beginner', weights: '400;500;600', category: 'upright', label: 'Exam Sheet Hand', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['upright', 'exam', 'student', 'neat'] },
  { family: 'Edu VIC WA NT Beginner', weights: '400;500;600', category: 'semi-cursive', label: 'Balanced Semi-Cursive', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'balanced', 'student'] },
  { family: 'Edu NSW ACT Foundation', weights: '400;500;600', category: 'notes', label: 'Study Notes Hand', cursive: false, scale: 1.00, license: 'SIL OFL 1.1', tags: ['notes', 'neat', 'readable'] },
  { family: 'Edu QLD Beginner', weights: '400;500;600', category: 'semi-cursive', label: 'Classroom Print-Cursive', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['student', 'semi-cursive', 'natural'] },
  { family: 'Bad Script', weights: '400', category: 'slanted', label: 'Slanted Blue Ballpoint', cursive: true, scale: 1.00, license: 'SIL OFL 1.1', tags: ['slanted', 'ballpoint', 'everyday'] },
  { family: 'Shadows Into Light', weights: '400', category: 'fast', label: 'Quick Lecture Print', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['fast', 'slanted', 'lecture'] },
  { family: 'Shadows Into Light Two', weights: '400', category: 'neat', label: 'Light Notebook Print', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['neat', 'light', 'upright'] },
  { family: 'Nanum Pen Script', weights: '400', category: 'everyday', label: 'Soft Gel Pen', cursive: false, scale: 1.18, license: 'SIL OFL 1.1', tags: ['gel', 'soft', 'everyday', 'natural'] },
  { family: 'Gochi Hand', weights: '400', category: 'everyday', label: 'Warm Everyday Pen', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['warm', 'everyday', 'student'] },
  { family: 'Neucha', weights: '400', category: 'everyday', label: 'Calm Ink Print', cursive: false, scale: 1.04, license: 'SIL OFL 1.1', tags: ['calm', 'upright', 'everyday'] },
  { family: 'Yomogi', weights: '400', category: 'everyday', label: 'Thin Fine-Liner Hand', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['thin', 'ballpoint', 'natural', 'diary'] },
  { family: 'Klee One', weights: '400;600', category: 'neat', label: 'Pencil Textbook Hand', cursive: false, scale: 0.96, license: 'SIL OFL 1.1', tags: ['neat', 'pencil', 'calm', 'readable'] },
  { family: 'Gaegu', weights: '300;400;700', category: 'relaxed', label: 'Loose Thin Ballpoint', cursive: false, scale: 1.06, license: 'SIL OFL 1.1', tags: ['thin', 'relaxed', 'natural', 'student'] },
  { family: 'Delicious Handrawn', weights: '400', category: 'everyday', label: 'Natural Marker-Pen', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['natural', 'handrawn', 'everyday'] },
  { family: 'Mynerve', weights: '400', category: 'messy', label: 'Raw Hurried Ballpoint', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['messy', 'fast', 'ballpoint', 'real'] },
  { family: 'Grape Nuts', weights: '400', category: 'relaxed', label: 'Casual Pocket Note', cursive: false, scale: 1.08, license: 'SIL OFL 1.1', tags: ['casual', 'relaxed', 'light'] },
  { family: 'Vibur', weights: '400', category: 'fast', label: 'Organic Fine Pen', cursive: true, scale: 1.06, license: 'SIL OFL 1.1', tags: ['fast', 'thin', 'organic'] },

  // Authentic real human cursive & diary hands
  { family: 'Cedarville Cursive', weights: '400', category: 'cursive', label: 'Real Everyday Cursive', cursive: true, scale: 0.98, license: 'SIL OFL 1.1', tags: ['cursive', 'real', 'messy', 'letter'] },
  { family: 'La Belle Aurore', weights: '400', category: 'cursive', label: 'Personal Diary Cursive', cursive: true, scale: 1.08, license: 'SIL OFL 1.1', tags: ['cursive', 'diary', 'relaxed', 'natural'] },
  { family: 'Homemade Apple', weights: '400', category: 'cursive', label: 'Classic Pen Cursive', cursive: true, scale: 0.88, license: 'Apache-2.0', tags: ['cursive', 'classic', 'letter'] },
  { family: 'Beth Ellen', weights: '400', category: 'cursive', label: 'Authentic Letter Hand', cursive: true, scale: 0.96, license: 'SIL OFL 1.1', tags: ['cursive', 'authentic', 'diary', 'letter'] },
  { family: 'Dawning of a New Day', weights: '400', category: 'cursive', label: 'Whisper Ink Cursive', cursive: true, scale: 1.24, license: 'SIL OFL 1.1', tags: ['cursive', 'thin', 'airy', 'letter'] },
  { family: 'Marck Script', weights: '400', category: 'semi-cursive', label: 'Flowing Ballpoint', cursive: true, scale: 1.04, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'slanted', 'smooth'] },
  { family: 'Square Peg', weights: '400', category: 'cursive', label: 'Slim Joined Cursive', cursive: true, scale: 1.18, license: 'SIL OFL 1.1', tags: ['cursive', 'slim', 'fast', 'natural'] },
  { family: 'Zeyada', weights: '400', category: 'cursive', label: 'Hurried Slanted Script', cursive: true, scale: 1.16, license: 'SIL OFL 1.1', tags: ['cursive', 'fast', 'slanted', 'messy'] },
  { family: 'Kristi', weights: '400', category: 'cursive', label: 'Sharp Quick Cursive', cursive: true, scale: 1.22, license: 'SIL OFL 1.1', tags: ['cursive', 'fast', 'sharp', 'slanted'] },
  { family: 'Whisper', weights: '400', category: 'cursive', label: 'Feather Fine Cursive', cursive: true, scale: 1.20, license: 'SIL OFL 1.1', tags: ['cursive', 'thin', 'delicate'] },
  { family: 'Qwigley', weights: '400', category: 'cursive', label: 'Sweeping Fountain Ink', cursive: true, scale: 1.20, license: 'SIL OFL 1.1', tags: ['cursive', 'fountain', 'slanted'] },
  { family: 'Meddon', weights: '400', category: 'cursive', label: 'Old Notebook Fountain', cursive: true, scale: 0.86, license: 'SIL OFL 1.1', tags: ['cursive', 'vintage', 'fountain'] },
  { family: 'Moon Dance', weights: '400', category: 'semi-cursive', label: 'Light Flowing Hand', cursive: true, scale: 1.14, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'light', 'diary'] },
  { family: 'Send Flowers', weights: '400', category: 'semi-cursive', label: 'Loopy Journal Script', cursive: true, scale: 1.08, license: 'SIL OFL 1.1', tags: ['semi-cursive', 'journal', 'natural'] },
  { family: 'Mr De Haviland', weights: '400', category: 'cursive', label: 'Fine Slanted Fountain', cursive: true, scale: 1.24, license: 'SIL OFL 1.1', tags: ['cursive', 'fountain', 'fine'] },
  { family: 'Mrs Saint Delafield', weights: '400', category: 'cursive', label: 'Vintage Letter Ink', cursive: true, scale: 1.22, license: 'SIL OFL 1.1', tags: ['cursive', 'vintage', 'slanted'] },

  // Messy, rapid & tall everyday notebook hands
  { family: 'Reenie Beanie', weights: '400', category: 'messy', label: 'Rapid Margin Scrawl', cursive: true, scale: 1.24, license: 'SIL OFL 1.1', tags: ['messy', 'fast', 'thin', 'margins'] },
  { family: 'Over the Rainbow', weights: '400', category: 'messy', label: 'Uneven Student Hand', cursive: false, scale: 0.94, license: 'SIL OFL 1.1', tags: ['messy', 'student', 'real', 'uneven'] },
  { family: 'Nothing You Could Do', weights: '400', category: 'fast', label: 'Breezy Lecture Hand', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['fast', 'light', 'airy', 'classroom'] },
  { family: 'Covered By Your Grace', weights: '400', category: 'relaxed', label: 'Tall Everyday Print', cursive: false, scale: 1.08, license: 'SIL OFL 1.1', tags: ['tall', 'relaxed', 'upright'] },
  { family: 'Just Another Hand', weights: '400', category: 'compact', label: 'Compact Narrow Pen', cursive: false, scale: 1.24, license: 'Apache-2.0', tags: ['compact', 'narrow', 'dense', 'fast'] },
  { family: 'Sue Ellen Francisco', weights: '400', category: 'compact', label: 'Tall Fine Liner', cursive: false, scale: 1.20, license: 'SIL OFL 1.1', tags: ['compact', 'tall', 'thin'] },
  { family: 'Annie Use Your Telescope', weights: '400', category: 'compact', label: 'Slim Student Ballpoint', cursive: false, scale: 1.12, license: 'SIL OFL 1.1', tags: ['compact', 'narrow', 'student'] },
  { family: 'Loved by the King', weights: '400', category: 'compact', label: 'Lean Upright Pen', cursive: false, scale: 1.16, license: 'SIL OFL 1.1', tags: ['compact', 'tall', 'lean'] },
  { family: 'The Girl Next Door', weights: '400', category: 'relaxed', label: 'Casual Notebook Hand', cursive: false, scale: 1.02, license: 'SIL OFL 1.1', tags: ['relaxed', 'student', 'friendly'] },
  { family: 'Give You Glory', weights: '400', category: 'messy', label: 'Organic Sketch Hand', cursive: false, scale: 1.05, license: 'SIL OFL 1.1', tags: ['messy', 'organic', 'relaxed'] },
  { family: 'Waiting for the Sunrise', weights: '400', category: 'relaxed', label: 'Pencil Draft Hand', cursive: false, scale: 1.08, license: 'SIL OFL 1.1', tags: ['relaxed', 'pencil', 'tall', 'thin'] },
  { family: 'Swanky and Moo Moo', weights: '400', category: 'messy', label: 'Quick Sloppy Note', cursive: false, scale: 1.06, license: 'SIL OFL 1.1', tags: ['messy', 'quick', 'real'] },
  { family: 'Edu AU VIC WA NT Pre', weights: '400;500', category: 'neat', label: 'Rounded Study Pen', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['neat', 'student', 'natural'] },
  { family: 'Edu AU VIC WA NT Dots', weights: '400', category: 'neat', label: 'Practice Guide Hand', cursive: false, scale: 0.98, license: 'SIL OFL 1.1', tags: ['practice', 'neat'] },
  { family: 'Twinkle Star', weights: '400', category: 'relaxed', label: 'Gentle Diary Hand', cursive: true, scale: 1.06, license: 'SIL OFL 1.1', tags: ['diary', 'gentle', 'relaxed'] },
  { family: 'Fuzzy Bubbles', weights: '400', category: 'everyday', label: 'Soft Rounded Pen', cursive: false, scale: 0.96, license: 'SIL OFL 1.1', tags: ['rounded', 'soft', 'student'] },
  { family: 'Gloria Hallelujah', weights: '400', category: 'messy', label: 'Bold Notebook Print', cursive: false, scale: 0.92, license: 'SIL OFL 1.1', tags: ['bold', 'messy'] },
].filter((f) => f.family !== 'Edu AU VIC WA NT Dots' && f.family !== 'Fuzzy Bubbles' && f.family !== 'Gloria Hallelujah');

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function fetchFontFamily(entry) {
  const familyParam = encodeURIComponent(entry.family).replace(/%20/g, '+');
  const weights = entry.weights || '400';
  const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@${weights}&display=swap`;
  const resp = await fetch(cssUrl, { headers: { 'User-Agent': UA } });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${entry.family}`);
  const css = await resp.text();
  const blocks = [];
  const blockRegex = /\/\*\s*([^*]+?)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
  let m;
  while ((m = blockRegex.exec(css)) !== null) {
    if (m[1].trim() !== 'latin') continue;
    const body = m[2];
    const weightMatch = body.match(/font-weight:\s*(\d+)/);
    const urlMatch = body.match(/src:\s*url\((https:\/\/[^)]+\.woff2)\)/);
    const urMatch = body.match(/unicode-range:\s*([^;]+)/);
    if (!weightMatch || !urlMatch) continue;
    blocks.push({ weight: weightMatch[1], url: urlMatch[1], unicodeRange: urMatch ? urMatch[1].trim() : '' });
  }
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
      await writeFile(filePath, Buffer.from(await fResp.arrayBuffer()));
    }
    const s = await stat(filePath);
    files.push({ weight, file: `/fonts/${filename}`, bytes: s.size, unicodeRange: b.unicodeRange });
  }
  if (!files.length) throw new Error(`No latin woff2 found for ${entry.family}`);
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

  console.log(`Fetching ${UI_FONTS.length} UI fonts + ${HANDWRITING_FONTS.length} authentic handwriting fonts...`);
  const uiRes = await runPool(UI_FONTS, 4, fetchFontFamily);
  const hwRes = await runPool(HANDWRITING_FONTS, 8, fetchFontFamily);

  const okUi = uiRes.filter((r) => r.ok).map((r) => ({
    id: slugify(r.entry.family),
    family: r.entry.family,
    category: r.entry.category,
    license: r.entry.license,
    files: r.files,
  }));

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
      console.warn(`  [WARN] Skipped ${r.entry.family}: ${r.error}`);
    }
  }

  // Delete obsolete removed computer/comic/marker/display font files from public/fonts/
  const keepFiles = new Set([
    'LICENSES.json',
    ...[...okUi, ...okHw].flatMap((f) => f.files.map((x) => x.file.replace('/fonts/', ''))),
  ]);
  const existing = await readdir(OUT_DIR);
  let removed = 0;
  for (const name of existing) {
    if (name.endsWith('.woff2') && !keepFiles.has(name)) {
      await unlink(resolve(OUT_DIR, name));
      removed++;
    }
  }

  const totalBytes = [...okUi, ...okHw].flatMap((f) => f.files).reduce((sum, x) => sum + x.bytes, 0);
  await writeFile(CATALOG_OUT, JSON.stringify({
    generatedAt: new Date().toISOString(),
    uiFonts: okUi,
    handwritingFonts: okHw,
    totalHandwritingCount: okHw.length,
    totalBytes,
  }, null, 2) + '\n', 'utf8');
  await writeFile(LICENSES_OUT, JSON.stringify({
    note: 'Curated real human-like handwriting fonts (SIL OFL 1.1 / Apache-2.0).',
    fonts: [...okUi, ...okHw].map((f) => ({ family: f.family, license: f.license, weights: f.files.map((x) => x.weight) })),
  }, null, 2) + '\n', 'utf8');

  console.log(`Done: ${okUi.length} UI fonts, ${okHw.length} authentic handwriting fonts, removed ${removed} computer/display fonts (${(totalBytes / 1024 / 1024).toFixed(2)} MB total)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
