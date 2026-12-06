// node tools/intro.js [d|m|both] [t1,t2,...]  -> shots/in-<v>-<t>.jpg + shots/in-<v>-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const which = process.argv[2] || 'both', ts = (process.argv[3] || '0,300,800,1300,2000,3000').split(',');
  const b = await chromium.launch();
  for (const [n, w, h, touch] of [['d', 1440, 900, false], ['m', 390, 844, true]]) {
    if (which !== 'both' && which !== n) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    for (const t of ts) {
      await p.goto('http://127.0.0.1:8801/?t=' + t, { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true', null, { timeout: 8000 }).catch(() => errs.push('not ready ' + t));
      await p.waitForTimeout(250); await p.screenshot({ path: `shots/in-${n}-${t}.jpg`, type: 'jpeg', quality: 80 });
    }
    const tile = n === 'd' ? '3x' : '6x', geo = n === 'd' ? '720x450+4+4' : '300x650+4+4';
    execSync(`cd shots && montage ${ts.map(t => `in-${n}-${t}.jpg`).join(' ')} -tile ${tile} -geometry ${geo} -background '#333' in-${n}-sheet.jpg`);
    console.log(n, errs.slice(0, 6)); await ctx.close();
  }
  await b.close();
})();
