const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8801/', { waitUntil: 'networkidle' }); await p.waitForTimeout(4300);
  const geo = await p.evaluate(() => { const f = document.querySelector('.hero__photo .photo'); const r = f.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight }; });
  for (const pr of [0, 0.3, 0.45, 0.585, 0.65]) {
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), geo.top + pr * (geo.h - geo.vh)); await p.waitForTimeout(250);
    await p.screenshot({ path: `${out}/ap-${String(pr).replace('.', '_')}.png` });
  }
  await b.close();
})();
