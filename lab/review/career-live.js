const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'https://robbinlin.github.io/linmyself/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const hook = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' pageerror ' + String(e).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text().slice(0, 160)); }); p.on('response', r => { if (r.status() >= 400) errs.push(tag + ' ' + r.status() + ' ' + r.url().slice(0, 90)); }); };
  const sizes = [['desktop', 1440, 900, false], ['phone', 390, 844, true]];
  for (const [name, w, h, mob] of sizes) {
    const ctx = await b.newContext(mob ? { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); hook(p, name);
    await p.goto(U + '?still=1&cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(1500);
    const info = await p.evaluate(() => {
      const c = document.querySelector('#career'); const t = c.innerText;
      const R = r => [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      const q = s => R(document.querySelector(s).getBoundingClientRect());
      return { v: [...document.styleSheets].map(s => s.href).filter(Boolean).map(h => h.slice(-28)), over: document.documentElement.scrollWidth - innerWidth,
        has2007: t.includes('2007 至今'), has2025: t.includes('2025 至今'), ijerphInCareer: t.includes('IJERPH'), ijerphInPage: document.body.innerText.includes('IJERPH'),
        nowBar: q('.glaze--now .glaze__bar'), nowLab: q('.glaze--now .glaze__label'),
        review: (t.match(/擔任[^。]*。/) || [''])[0] };
    });
    console.log(name, JSON.stringify(info));
    const el = await p.$('#career'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    const box = await p.evaluate(() => { const r = document.querySelector('#career').getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), box.top); await p.waitForTimeout(600);
    await el.screenshot({ path: `${out}/live-career-${name}.png` });
    console.log(name, 'section h', Math.round(box.h));
    await ctx.close();
  }
  console.log('errors', JSON.stringify(errs.slice(0, 10)));
  await b.close();
})();
