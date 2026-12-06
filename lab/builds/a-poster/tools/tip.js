// node tools/tip.js -> #tools tip-up: frames 0..1000 ms after the first slab enters (desktop) + phone, one sheet shots/tip-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const files = []; const errs = [];
  for (const [n, vp, touch] of [['d', { width: 1440, height: 900 }, false], ['m', { width: 390, height: 844 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true');
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(600);
    const y = await p.evaluate(() => document.querySelector('.tool').getBoundingClientRect().top + scrollY - innerHeight * .35);
    await p.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), y); const t0 = Date.now();
    for (const t of (n === 'd' ? [60, 250, 420, 600, 1100] : [250, 1100])) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `tip-${n}-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    await ctx.close();
  }
  execSync(`cd shots && montage ${files.join(' ')} -tile 4x -geometry 400x250+3+3 -background '#333' -quality 72 tip-sheet.jpg`);
  console.log(errs.slice(0, 6)); await b.close();
})();
