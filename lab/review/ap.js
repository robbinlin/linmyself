const { chromium } = require('playwright');
const U = process.argv[2] || 'http://127.0.0.1:8811/linmyself/';
(async () => {
  const b = await chromium.launch();
  for (const dsf of [1, 2]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(4300);
    const geo = await p.evaluate(() => { const f = document.querySelector('.hero__photo .photo'); const r = f.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, vh: innerHeight, cv: !!document.querySelector('.ap__cv') }; });
    const rows = [];
    for (let i = 0; i <= 20; i++) {
      const pr = i / 20 * 0.9;
      await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), geo.top + pr * (geo.h - geo.vh));
      await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const c = document.querySelector('.ap__cv'); if (!c) return null; if (c.style.visibility === 'hidden') return 'hidden'; const t = document.createElement('canvas'); t.width = 96; t.height = 60; const x = t.getContext('2d'); x.drawImage(c, 0, 0, 96, 60); const a = x.getImageData(0, 0, 96, 60).data; let n = 0; for (let k = 3; k < a.length; k += 4) if (a[k] < 128) n++; return +(n / (96 * 60)).toFixed(3); });
      rows.push(pr.toFixed(3) + ':' + r);
    }
    console.log('DSF', dsf, JSON.stringify(geo), '\n  ' + rows.join('  '));
    await ctx.close();
  }
  await b.close();
})();
