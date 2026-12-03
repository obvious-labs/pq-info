// Renders scripts/og/og.html to public/og.png (1200x630), the social preview image.
// Needs Playwright with Chromium, which is not a project dependency:
//   npx playwright install chromium && node scripts/make-og.cjs
const { chromium } = require('playwright');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const src = pathToFileURL(path.join(__dirname, 'og', 'og.html')).href;
const out = path.join(__dirname, '..', 'public', 'og.png');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#d').screenshot({ path: out });
  await browser.close();
  console.log(out);
})();
