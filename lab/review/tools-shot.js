const { chromium } = require('playwright');
const out = process.argv[2]; const U = process.argv[3] || 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const sizes = [[1440, 900, false], [1024, 768, false], [1920, 1080, false], [768, 1024, false], [390, 844, true], [320, 568, true]];
  for (const [w, h, mob] of sizes) {
    const ctx = await b.newContext(mob ? { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(w + ' ' + String(e).slice(0, 150))); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' ' + m.text().slice(0, 150)); });
    await p.goto(U + '?still=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/hero-${w}.png` });
    const m = await p.evaluate(() => {
      const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
      const o = { over: document.documentElement.scrollWidth - innerWidth, n: document.querySelectorAll('.tool').length };
      o.facets = [...document.querySelectorAll('.facet')].map(f => R(f).slice(2).concat([Math.round(f.querySelector('.facet__cap').getBoundingClientRect().height), Math.round(f.querySelector('.facet__go').getBoundingClientRect().height)]));
      const t = document.querySelector('.tool--radar'); const nm = t.querySelector('.tool__name'), cs = getComputedStyle(nm);
      o.radar = { box: R(t), plate: R(t.querySelector('.tool__plate')), text: R(t.querySelector('.tool__text')), name: R(nm), fs: cs.fontSize, lines: Math.round(nm.getBoundingClientRect().height / parseFloat(cs.lineHeight)), img: [t.querySelector('img').naturalWidth, t.querySelector('img').complete] };
      o.gen = { name: R(document.querySelector('.tool--gen .tool__name')) };
      o.toolsH = Math.round(document.querySelector('#tools').getBoundingClientRect().height);
      return o; });
    console.log(w, JSON.stringify(m));
    await p.addStyleTag({ content: '.skip,header.nav{visibility:hidden!important}' });
    const y = m.radar.box[1];
    await p.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), Math.max(0, y - (mob ? 60 : 110))); await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}/radar-${w}.png` });
    if (w === 1440 || w === 390) { const el = await p.$('#tools'); await el.screenshot({ path: `${out}/tools-${w}.png` }); }
    await ctx.close();
  }
  console.log('errs', JSON.stringify(errs)); await b.close();
})();
