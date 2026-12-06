const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h, touch] of [['d', 1440, 900, false], ['m', 390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:8801/publications.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    await p.screenshot({ path: `shots/pb-${n}-0.jpg`, type: 'jpeg', quality: 80 });
    await p.evaluate(h => scrollTo(0, h * 1.05), h); await p.waitForTimeout(300); await p.screenshot({ path: `shots/pb-${n}-1.jpg`, type: 'jpeg', quality: 80 });
    await p.evaluate(() => scrollTo(0, 0)); await p.click('.year[data-year="2022"]'); await p.waitForTimeout(700); await p.screenshot({ path: `shots/pb-${n}-y.jpg`, type: 'jpeg', quality: 80, fullPage: n === 'm' });
    const st = await p.evaluate(() => ({ url: location.search, count: document.querySelector('[data-count]').textContent, vis: [...document.querySelectorAll('.pub')].filter(e => !e.hidden).length, status: document.querySelector('.finder__count').textContent }));
    await p.fill('#q', 'zzzz'); await p.waitForTimeout(600); await p.screenshot({ path: `shots/pb-${n}-e.jpg`, type: 'jpeg', quality: 80, fullPage: true });
    console.log(n, JSON.stringify(st), errs, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    await ctx.close();
  }
  await b.close();
})();
