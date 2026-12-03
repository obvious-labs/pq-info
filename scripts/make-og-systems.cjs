// Renders a social preview image for each system page to public/og/systems/<id>.png
// (1200x630), from the same design as public/og.png (scripts/og/og.html).
// Run it after adding a system or changing a system's label, kicker or sample.
// Needs Playwright with Chromium, which is not a project dependency:
//   npx playwright install chromium && node scripts/make-og-systems.cjs
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const src = pathToFileURL(path.join(__dirname, 'og', 'og.html')).href;
const outDir = path.join(root, 'public', 'og', 'systems');
const dir = path.join(root, 'src', 'content', 'systems');

function read(file) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const front = text.match(/^---\n([\s\S]*?)\n---/)[1];
  const field = (k) => JSON.parse(front.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))[1]);
  // the line of the sample that names a post-quantum setting, else its first line
  const code = text.slice(text.indexOf('\n---', 4)).match(/```[^\n]*\n([\s\S]*?)```/)[1];
  const lines = code.split('\n').map((l) => l.trim()).filter((l) => l && !/^(#|\/\/|--|;)/.test(l));
  const line = lines.find((l) => /mlkem|ml-kem|ml_kem|ml-dsa|ml_dsa|mldsa|pq|preshared|age1pq/i.test(l)) || lines[0] || '';
  return {
    id: path.basename(file, '.md'),
    order: Number(front.match(/^order:\s*(\d+)/m)[1]),
    label: field('label'),
    pri: field('pri'),
    kicker: field('kicker'),
    seoTitle: field('seoTitle'),
    line: line.length > 40 ? line.slice(0, 39) + '…' : line,
  };
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const systems = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map(read);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: `
      #d .r .label { margin-bottom: 26px; }
      #d .sys { font-family: 'Inter Tight', sans-serif; font-weight: 700; font-size: 60px; letter-spacing: -0.03em; line-height: 1.02; }
      #d .what { margin-top: 18px; font-size: 26px; line-height: 1.3; font-weight: 500; color: var(--mute); }
      #d .code { margin-top: 30px; padding: 18px 20px; border-radius: 10px; background: #f3f3f3; font-family: 'IBM Plex Mono', monospace; font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; min-width: 0; }
    `,
  });
  for (const s of systems) {
    await page.evaluate((s) => {
      const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
      document.querySelector('#d .r').innerHTML =
        `<span class="label">Systems · ${String(s.order).padStart(2, '0')} · ${esc(s.pri)}</span>` +
        `<div class="sys">${esc(s.label)}</div>` +
        `<div class="what">${esc(s.seoTitle)}</div>` +
        (s.line ? `<div class="code">${esc(s.line)}</div>` : '') +
        `<img class="strip" src="../../public/badges/pq-ready-strip.svg">`;
    }, s);
    await page.waitForTimeout(100);
    const out = path.join(outDir, `${s.id}.png`);
    await page.locator('#d').screenshot({ path: out });
    console.log(out);
  }
  await browser.close();
})();
