// node tools/shot.js <name> <w> <h> <urlSuffix> [flags: nojs,full,touch,reduced] [scrollY] [waitMs]
const { chromium } = require('playwright');
(async () => {
  const [name, w, h, suffix = '', flags = '', sy = '0', wait = '1200'] = process.argv.slice(2);
  const f = flags.split(',');
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, javaScriptEnabled: !f.includes('nojs'), hasTouch: f.includes('touch'), isMobile: f.includes('touch') && +w < 600, reducedMotion: f.includes('reduced') ? 'reduce' : 'no-preference', deviceScaleFactor: f.includes('2x') ? 2 : 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 300))); p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text().slice(0, 300)));
  p.on('requestfailed', r => errs.push('REQFAIL ' + r.url().slice(0, 140)));
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(0, 140)); });
  await p.goto('http://127.0.0.1:8802/' + suffix, { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await p.waitForTimeout(+wait);
  if (+sy) { await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), +sy); await p.waitForTimeout(700); }
  await p.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 82, fullPage: f.includes('full') });
  const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, H: document.documentElement.scrollHeight, ready: window.__ready, cls: document.documentElement.className }));
  console.log(name, JSON.stringify(m), errs.slice(0, 6).join(' | '));
  await b.close();
})();
