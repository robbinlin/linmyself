// node tools/talks.js -> #talks: spotlight frames after the photos scroll in, then the venue swell; desktop + phone. shots/talks-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const files = []; const errs = []; const out = {};
  for (const [n, vp, touch] of [['d', { width: 1440, height: 900 }, false], ['m', { width: 390, height: 844 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true');
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(700);
    await p.evaluate(() => { const r = document.querySelector('.stagepics'); scrollTo(0, r.getBoundingClientRect().top + scrollY - innerHeight * .25); }); let t0 = Date.now();
    for (const t of (n === 'd' ? [150, 450, 800, 1500, 2150, 2600] : [450, 1100, 2600])) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `tk-${n}-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    out[n + 'spotGone'] = await p.evaluate(() => !document.querySelector('.spot'));
    await p.evaluate(() => { const r = document.querySelector('.venues'); scrollTo(0, r.getBoundingClientRect().top + scrollY - innerHeight * .35); }); t0 = Date.now();
    for (const t of (n === 'd' ? [300, 700, 1200, 2400] : [700, 2400])) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `tk-${n}-v${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    out[n + 'venueW'] = await p.evaluate(() => [...document.querySelectorAll('.venues li')].map(l => getComputedStyle(l).fontVariationSettings).join('|'));
    await ctx.close();
  }
  execSync(`cd shots && montage ${files.join(' ')} -tile 5x -geometry 320x200+3+3 -background '#333' -quality 72 talks-sheet.jpg`);
  out.errs = errs.slice(0, 6); console.log(JSON.stringify(out)); await b.close();
})();
