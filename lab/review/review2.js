const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'http://127.0.0.1:8811/linmyself/';
const pad = n => String(n).padStart(2, '0');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const hook = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' pageerror ' + String(e).slice(0, 180))); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text().slice(0, 180)); }); p.on('requestfailed', r => errs.push(tag + ' reqfail ' + r.url().slice(-60))); };
  const shot = (p, name, q = 72) => p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: q });
  try {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); hook(p, 'D');
    await p.goto(U, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(4600); await p.mouse.move(720, 470);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (; i < 60; i++) {
      await shot(p, 'w-' + pad(i), 68);
      const end = await p.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2);
      if (end) { i++; break; }
      for (let k = 0; k < 8; k++) { await p.mouse.wheel(0, 85); await p.waitForTimeout(45); }
      await p.waitForTimeout(620);
    }
    console.log('desktop H', H, 'frames', i, 'ready', await p.evaluate(() => window.__ready));
    const top = sel => p.evaluate(s => { const el = document.querySelector(s); return el ? el.getBoundingClientRect().top + scrollY : null; }, sel);
    try {
      const lifeTop = await top('#life');
      if (lifeTop != null) { await p.evaluate(y => scrollTo({ top: y - 200, behavior: 'instant' }), lifeTop); await p.waitForTimeout(600);
        for (let j = 0; j < 6; j++) { await shot(p, 'l-' + j, 74); for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, 75); await p.waitForTimeout(40); } await p.waitForTimeout(450); } }
    } catch (e) { console.log('life err', String(e).slice(0, 160)); }
    try {
      const find = () => p.evaluate(() => { const root = document.querySelector('#contact'); if (!root) return null; const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT); let best = null; while (w.nextNode()) { const el = w.currentNode; if ((el.textContent || '').replace(/\s/g, '') === '髒兮兮') best = el; } if (!best) return null; const r = best.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, sy: scrollY }; });
      let r = await find();
      if (r) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), r.sy + r.y - 380); await p.waitForTimeout(1300); await shot(p, 'c-0', 76); r = await find();
        await p.mouse.move(r.x + 6, r.y + r.h * .3); await p.mouse.down();
        for (let s = 0; s <= 10; s++) await p.mouse.move(r.x + r.w * (s / 10) * .55, r.y + r.h * (.3 + .4 * (s % 2)), { steps: 3 });
        await p.mouse.up(); await p.waitForTimeout(300); await shot(p, 'c-1', 76);
        await p.mouse.move(r.x + 6, r.y + r.h * .5); await p.mouse.down();
        for (let s = 0; s <= 16; s++) await p.mouse.move(r.x + r.w * (s / 16), r.y + r.h * (.15 + .7 * (s % 2)), { steps: 3 });
        await p.mouse.up(); await p.waitForTimeout(1700); await shot(p, 'c-2', 76); } else console.log('rub target not found');
      const ok = await p.evaluate(() => { const root = document.querySelector('#contact') || document.body; const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT); let best = null; while (w.nextNode()) { const el = w.currentNode; if (!best && (el.textContent || '').includes('原來都在') && el.children.length <= 2) best = el; } if (!best) return false; scrollTo({ top: best.getBoundingClientRect().top + scrollY - 110, behavior: 'instant' }); return true; });
      await p.waitForTimeout(2700); await shot(p, 'c-3', 76); console.log('closing found', ok);
    } catch (e) { console.log('contact err', String(e).slice(0, 160)); }
    try {
      for (const [id, name, wait] of [['#talks', 'k-talks', 2600], ['#career', 'k-career', 2400]]) { const t = await top(id); if (t != null) { await p.evaluate(y => scrollTo({ top: y - 40, behavior: 'instant' }), t); await p.waitForTimeout(wait); await shot(p, name, 74); } }
      const labTop = await top('#lab'); if (labTop != null) { await p.evaluate(y => scrollTo({ top: y - 40, behavior: 'instant' }), labTop); await p.waitForTimeout(1500); for (let s = 0; s <= 12; s++) await p.mouse.move(300 + s * 70, 380 + 120 * Math.sin(s / 2), { steps: 4 }); await p.waitForTimeout(120); await shot(p, 'k-lab-follow', 74); await p.mouse.move(720, 10); await p.waitForTimeout(2300); await shot(p, 'k-lab-rest', 74); }
    } catch (e) { console.log('mid err', String(e).slice(0, 160)); }
    try {
      const q = await ctx.newPage(); hook(q, 'P');
      await q.goto(U + 'publications.html', { waitUntil: 'networkidle' }); await q.waitForTimeout(1500); await shot(q, 'p-0', 74);
      const inp = await q.$('input[type=search], input[type=text], input'); if (inp) { await inp.click(); await q.keyboard.type('sarcopenia', { delay: 30 }); await q.waitForTimeout(1300); await shot(q, 'p-1', 74); }
    } catch (e) { console.log('pubs err', String(e).slice(0, 160)); }
    await ctx.close();
  } catch (e) { console.log('desktop err', String(e).slice(0, 200)); }
  try {
    const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
    const m = await ctx2.newPage(); hook(m, 'M');
    await m.goto(U, { waitUntil: 'networkidle' }); await m.waitForTimeout(4200);
    const MH = await m.evaluate(() => document.documentElement.scrollHeight);
    let j = 0; for (; j < 40; j++) { await shot(m, 'm-' + pad(j), 66); const end = await m.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2); if (end) { j++; break; } await m.evaluate(() => scrollBy({ top: 760, behavior: 'instant' })); await m.waitForTimeout(900); }
    console.log('phone H', MH, 'frames', j, 'overflowX', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    const mp = await ctx2.newPage(); hook(mp, 'MP'); await mp.goto(U + 'publications.html', { waitUntil: 'networkidle' }); await mp.waitForTimeout(1200); await shot(mp, 'p-2', 72);
    await ctx2.close();
  } catch (e) { console.log('phone err', String(e).slice(0, 200)); }
  console.log('errors', JSON.stringify(errs.slice(0, 12)));
  await b.close();
})();
