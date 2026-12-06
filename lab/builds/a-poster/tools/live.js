// live (un-frozen) hero run on desktop + phone: end state, facet lean, pointer blade, tap push, rAF settling, pill
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch();
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.addInitScript(() => { window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.__raf++; return r(f); }; });
    await p.goto('http://127.0.0.1:8801/', { waitUntil: 'load' }); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/lv-d-a.jpg', type: 'jpeg', quality: 78 });
    await p.waitForTimeout(3300); await p.screenshot({ path: 'shots/lv-d-b.jpg', type: 'jpeg', quality: 78 });
    const idle0 = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000); const idle1 = await p.evaluate(() => window.__raf);
    await p.hover('.facet[data-facet="teaching"]'); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/lv-d-c.jpg', type: 'jpeg', quality: 78 });
    await p.mouse.move(1150, 640, { steps: 6 }); await p.mouse.move(1330, 700, { steps: 14 }); await p.waitForTimeout(60); await p.mouse.move(1400, 760, { steps: 10 }); await p.waitForTimeout(120);
    await p.screenshot({ path: 'shots/lv-d-d.jpg', type: 'jpeg', quality: 78 });
    await p.mouse.move(700, 300, { steps: 10 }); await p.waitForTimeout(2500); await p.screenshot({ path: 'shots/lv-d-e.jpg', type: 'jpeg', quality: 78 });
    const s0 = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000); const s1 = await p.evaluate(() => window.__raf);
    const cls = await p.evaluate(() => document.documentElement.className);
    await p.click('.motion'); await p.waitForTimeout(300); const cls2 = await p.evaluate(() => [document.documentElement.className, document.querySelectorAll('canvas').length, document.querySelector('.motion').textContent]);
    await p.screenshot({ path: 'shots/lv-d-f.jpg', type: 'jpeg', quality: 78 });
    await p.click('.motion'); await p.waitForTimeout(1200); const cls3 = await p.evaluate(() => document.documentElement.className);
    console.log('desktop', { errs, rafIdlePerSec: idle1 - idle0, rafAfterPointer: s1 - s0, cls, cls2, cls3 }); await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:8801/', { waitUntil: 'load' }); await p.waitForTimeout(3600); await p.screenshot({ path: 'shots/lv-m-a.jpg', type: 'jpeg', quality: 78 });
    await p.touchscreen.tap(330, 700); await p.waitForTimeout(140); await p.screenshot({ path: 'shots/lv-m-b.jpg', type: 'jpeg', quality: 78 });
    await p.waitForTimeout(2200); await p.screenshot({ path: 'shots/lv-m-c.jpg', type: 'jpeg', quality: 78 });
    console.log('phone', errs); await ctx.close(); }
  // failsafe: app.js blocked -> nothing may stay hidden
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); await p.route('**/app.js*', r => r.abort());
    await p.goto('http://127.0.0.1:8801/', { waitUntil: 'load' }); await p.waitForTimeout(3000); await p.screenshot({ path: 'shots/lv-failsafe.jpg', type: 'jpeg', quality: 70 });
    console.log('failsafe', await p.evaluate(() => document.documentElement.className)); await ctx.close(); }
  await b.close();
  execSync("cd shots && montage lv-d-a.jpg lv-d-b.jpg lv-d-c.jpg lv-d-d.jpg lv-d-e.jpg lv-d-f.jpg -tile 3x -geometry 700x+4+4 -background '#333' lv-d-sheet.jpg && montage lv-m-a.jpg lv-m-b.jpg lv-m-c.jpg -tile 3x -geometry +4+4 -background '#333' lv-m-sheet.jpg");
})();
