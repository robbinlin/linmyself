// node tools/mark.js -> publications search highlight: types queries (incl. HTML-looking input), checks marks are text-only
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8801/publications.html', { waitUntil: 'load' }); await p.waitForTimeout(800);
  const out = {};
  for (const q of ['sarcopenia', 'older adults', '<img src=x onerror=alert(1)>', 'exercise', '']) {
    await p.fill('#q', q); await p.waitForTimeout(500);
    out[q || '(empty)'] = await p.evaluate(() => ({ marks: [...document.querySelectorAll('.pub:not([hidden]) .pub__title mark')].map(m => m.textContent).slice(0, 6), imgs: document.querySelectorAll('.pub__title img').length, vis: [...document.querySelectorAll('.pub')].filter(e => !e.hidden).length }));
    if (q === 'older adults') { await p.evaluate(() => { const m = document.querySelector('.pub:not([hidden]) mark'); m && m.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/mark.jpg', type: 'jpeg', quality: 75, clip: { x: 300, y: 250, width: 1100, height: 400 } }); }
  }
  out.errs = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
