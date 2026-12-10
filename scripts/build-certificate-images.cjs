#!/usr/bin/env node
/**
 * M10: builds the six link-preview images for /certificate/<id> (one per level, 1200 × 630), once.
 * It runs the same drawing code the certificate page uses, in a headless browser with the bundled fonts.
 * Usage: PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/build-certificate-images.cjs
 */
const fs = require('node:fs'), path = require('node:path'), ts = require('typescript');
const root = path.join(__dirname, '..'), out = path.join(root, 'public/media/certificates');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const LEVELS = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Proficient' };
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(root, file)).toString('base64')}`;
const code = ts.transpileModule(fs.readFileSync(path.join(root, 'src/lib/certificateImage.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.setContent(`<style>@font-face{font-family:Nunito;src:url(${data('src/assets/fonts/nunito.woff2', 'font/woff2')});font-weight:200 1000}@font-face{font-family:'DM Sans';src:url(${data('src/assets/fonts/dmsans.woff2', 'font/woff2')});font-weight:100 1000}</style><canvas></canvas>`);
  await page.addScriptTag({ content: `var exports={};${code};window.drawCertificate=exports.drawCertificate;` });
  fs.mkdirSync(out, { recursive: true });
  for (const [level, levelName] of Object.entries(LEVELS)) {
    const png = await page.evaluate(async ({ level, levelName, logo }) => {
      await Promise.all(['800 40px Nunito', '600 30px "DM Sans"', '700 30px "DM Sans"'].map(f => document.fonts.load(f)));
      const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = logo; });
      const c = window.drawCertificate(document.querySelector('canvas'), { id: 'LEVEL', kind: 'achievement', level, levelName, issuedAt: 0 }, 'Check it with its certificate ID', 'social', { logo: img, display: 'Nunito, sans-serif', body: '"DM Sans", sans-serif', brand: '#7e22ce' });
      return c.toDataURL('image/png');
    }, { level, levelName, logo: data('public/media/brand/englishcamp-mascot-256.png', 'image/png') });
    fs.writeFileSync(path.join(out, `level-${level}.png`), Buffer.from(png.split(',')[1], 'base64'));
    console.log('level-' + level + '.png');
  }
  await browser.close();
})();
