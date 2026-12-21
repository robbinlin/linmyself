const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  // 1) 320: cap on one line?
  let ctx = await b.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  let p = await ctx.newPage(); await p.goto(U + '?still=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(700);
  console.log('320 caps', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.facet')].map(f => [Math.round(f.getBoundingClientRect().height), Math.round(f.querySelector('.facet__cap').getBoundingClientRect().height)]))), 'over', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await ctx.close();
  // 2) motion on, desktop: wheel down to the fourth tool, watch it tip up, then at rest
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 150))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 150)); });
  await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(4200);
  const y = await p.evaluate(() => document.querySelector('.tool--gen').getBoundingClientRect().top + scrollY);
  await p.evaluate(yy => scrollTo({ top: yy - 200, behavior: 'instant' }), y); await p.waitForTimeout(1600);
  const st0 = await p.evaluate(() => [...document.querySelectorAll('.tool')].map(t => t.classList.contains('is-flat')));
  console.log('flat before', JSON.stringify(st0));
  for (let k = 0; k < 8; k++) { await p.mouse.wheel(0, 90); await p.waitForTimeout(40); }
  const frames = [];
  for (const t of [120, 320, 520, 760, 1400]) { await p.waitForTimeout(t === 120 ? 120 : 200 + (t === 1400 ? 440 : 0)); await p.screenshot({ path: `${out}/tip-${t}.png` }); frames.push(t); }
  const st1 = await p.evaluate(() => ({ flat: [...document.querySelectorAll('.tool')].map(t => t.classList.contains('is-flat')), blades: document.querySelectorAll('.tool__blade').length, tr: getComputedStyle(document.querySelector('.tool--radar .tool__plate')).transform }));
  console.log('after', JSON.stringify(st1));
  await ctx.close();
  // 3) JavaScript off: everything visible
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  p = await ctx.newPage(); await p.goto(U, { waitUntil: 'load' }); await p.waitForTimeout(600);
  const el = await p.$('.tool--radar'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/nojs-radar.png` });
  await ctx.close();
  // 4) reduced motion
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  p = await ctx.newPage(); await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  console.log('reduced: flat', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.tool')].map(t => t.classList.contains('is-flat')))), 'cls', await p.evaluate(() => document.documentElement.className));
  await ctx.close();
  console.log('errs', JSON.stringify(errs)); await b.close();
})();
