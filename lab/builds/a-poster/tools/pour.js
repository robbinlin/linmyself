// node tools/pour.js -> #career pour-in: desktop frames 0..2400 ms after scroll-in + 1024 end + phone end; one sheet shots/pour-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const files = []; const errs = [];
  for (const [n, vp, touch, ts] of [['d', { width: 1440, height: 900 }, false, [100, 500, 900, 1300, 1800, 2600]], ['t', { width: 1024, height: 768 }, false, [2600]], ['m', { width: 390, height: 844 }, true, [700, 2600]]]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(500);
    await p.evaluate(() => { const r = document.querySelector('.road'); scrollTo(0, r.getBoundingClientRect().top + scrollY - innerHeight * .12); }); const t0 = Date.now();
    for (const t of ts) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `pour-${n}-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    await ctx.close();
  }
  execSync(`cd shots && montage ${files.join(' ')} -tile 5x -geometry 300x+3+3 -background '#333' -quality 72 pour-sheet.jpg`);
  console.log(errs.slice(0, 6)); await b.close();
})();
