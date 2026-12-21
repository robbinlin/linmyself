const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'https://robbinlin.github.io/linmyself/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const hook = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' pageerror ' + String(e).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text().slice(0, 160)); }); p.on('response', r => { if (r.status() >= 400) errs.push(tag + ' ' + r.status() + ' ' + r.url().slice(0, 90)); }); };
  for (const [name, w, h, mob] of [['desktop', 1440, 900, false], ['phone', 390, 844, true]]) {
    const ctx = await b.newContext(mob ? { viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); hook(p, name);
    await p.goto(U + '?still=1&cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(1500);
    if (name === 'desktop') await p.screenshot({ path: `${out}/live-hero.png` });
    const y = await p.evaluate(() => document.querySelector('.tool--radar').getBoundingClientRect().top + scrollY);
    await p.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), y - (mob ? 90 : 200)); await p.waitForTimeout(1800);
    const info = await p.evaluate(() => { const t = document.querySelector('.tool--radar'), im = t.querySelector('img'), a = t.querySelector('a.tool__go');
      return { v: [...document.styleSheets].map(s => s.href).filter(Boolean).map(h => h.slice(-22)).pop(), tools: document.querySelectorAll('.tool').length, title: document.querySelector('#tools-h').innerText.replace(/\n/g, '/'), img: [im.complete, im.naturalWidth, im.naturalHeight], href: a.href, target: a.target || '(same tab)', facet: document.querySelector('.facet[data-facet=tools]').innerText.replace(/\n/g, ' | '), over: document.documentElement.scrollWidth - innerWidth, ready: window.__ready }; });
    console.log(name, JSON.stringify(info));
    await p.screenshot({ path: `${out}/live-radar-${name}.png` });
    if (mob) { await p.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), y + 150); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/live-radar-phone-2.png` }); }
    await ctx.close();
  }
  // the linked tool answers
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const q = await ctx.newPage();
  const r = await q.goto('https://scholar-signal-radar.lovable.app/', { waitUntil: 'domcontentloaded', timeout: 60000 }); console.log('tool link', r.status(), await q.title());
  await ctx.close();
  console.log('errors', JSON.stringify(errs.slice(0, 10))); await b.close();
})();
