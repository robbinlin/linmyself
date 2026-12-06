const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const sizes = [[1440, 900, 1, false], [1024, 768, 1, false], [1920, 1080, 1, false], [768, 1024, 1, false], [390, 844, 2, true], [320, 568, 2, true]];
  for (const [w, h, dsf, mob] of sizes) {
    const ctx = await b.newContext(mob ? { viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: dsf });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 150))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 150)); });
    await p.goto(U + '?still=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
    const el = await p.$('#career'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await el.screenshot({ path: `${out}/car-${w}.png` });
    const m = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(); const R = r => [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; const o = { vw: innerWidth, over: document.documentElement.scrollWidth - innerWidth };
      for (const k of ['now', 'consult', 'fellow', 'visit']) { o[k + 'Bar'] = R(q('.glaze--' + k + ' .glaze__bar')); o[k + 'Lab'] = R(q('.glaze--' + k + ' .glaze__label')); } o.years = R(q('.road__years')); return o; });
    console.log(w, JSON.stringify(m));
    await ctx.close();
  }
  // the pour, mid-way and at rest (desktop, motion on)
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(4200);
  const y = await p.evaluate(() => document.querySelector('#career').getBoundingClientRect().top + scrollY);
  await p.evaluate(yy => scrollTo({ top: yy - 700, behavior: 'instant' }), y); await p.waitForTimeout(300);
  for (let k = 0; k < 9; k++) { await p.mouse.wheel(0, 85); await p.waitForTimeout(40); }
  for (const t of [500, 1000, 1500, 2600]) { await p.waitForTimeout(t === 500 ? 500 : (t === 2600 ? 1100 : 500)); await p.screenshot({ path: `${out}/pour-${t}.png` }); }
  console.log('errs', JSON.stringify(errs));
  await b.close();
})();
