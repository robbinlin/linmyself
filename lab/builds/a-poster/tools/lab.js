// node tools/lab.js -> #lab: roll-in + news uncover after scroll-in, then a real mouse path inside the section (trail),
// rest 1.6 s (home, lined up), rAF count after settling; phone roll-in. One sheet shots/lab-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const files = []; const errs = []; const out = {};
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.addInitScript(() => { window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.__raf++; return r(f); }; });
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(600);
    await p.evaluate(() => { const r = document.querySelector('#lab'); scrollTo(0, r.getBoundingClientRect().top + scrollY + 40); }); const t0 = Date.now();
    for (const t of [120, 450, 900, 1600]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `lab-d-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    await p.mouse.move(300, 700); await p.mouse.move(700, 500, { steps: 20 }); await p.mouse.move(1100, 650, { steps: 25 }); await p.mouse.move(900, 780, { steps: 15 });
    await p.screenshot({ path: 'shots/lab-d-trail.jpg', type: 'jpeg', quality: 70 }); files.push('lab-d-trail.jpg');
    await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/lab-d-rest1.jpg', type: 'jpeg', quality: 70 }); files.push('lab-d-rest1.jpg');
    await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/lab-d-rest2.jpg', type: 'jpeg', quality: 70 }); files.push('lab-d-rest2.jpg');
    const a = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000); out.rafPerSecAtRest = (await p.evaluate(() => window.__raf)) - a;
    out.transforms = await p.evaluate(() => [...document.querySelectorAll('.crew__dots i')].map(i => i.style.transform).join('|'));
    out.dots = await p.evaluate(() => [...document.querySelectorAll('.crew__dots')].map(d => d.children.length));
    await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(600);
    await p.evaluate(() => { const r = document.querySelector('#lab'); scrollTo(0, r.getBoundingClientRect().top + scrollY + 20); }); const t0 = Date.now();
    for (const t of [300, 700, 1700]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `lab-m-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    await ctx.close(); }
  execSync(`cd shots && montage ${files.join(' ')} -tile 5x -geometry 320x220+3+3 -background '#333' -quality 72 lab-sheet.jpg`);
  out.errs = errs.slice(0, 6); console.log(JSON.stringify(out)); await b.close();
})();
