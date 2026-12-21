const { chromium } = require('playwright');
const out = process.argv[2]; const U = process.argv[3] || 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, mob] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [320, 568, true]]) {
    const ctx = await b.newContext(mob ? { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: w === 1440 ? 2 : 1 });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(w + ' ' + String(e).slice(0, 150))); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' ' + m.text().slice(0, 150)); });
    await p.goto(U + (U.includes('github.io') ? '?still=1&cb=' + Date.now() : '?still=1'), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(1200);
    console.log(w, JSON.stringify(await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, facets: [...document.querySelectorAll('.facet')].map(f => f.innerText.replace(/\n/g, ' | ') + ' [' + Math.round(f.getBoundingClientRect().height) + ',' + Math.round(f.querySelector('.facet__cap').getBoundingClientRect().height) + ']') }))));
    if (w === 1440) await p.screenshot({ path: `${out}/hero4-1440.png` });
    await p.addStyleTag({ content: '.skip,header.nav{visibility:hidden!important}' });
    const el = await p.$('.facets'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await el.screenshot({ path: `${out}/facets4-${w}.png` });
    await ctx.close();
  }
  console.log('errs', JSON.stringify(errs)); await b.close();
})();
