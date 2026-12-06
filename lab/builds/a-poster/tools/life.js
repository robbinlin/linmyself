// node tools/life.js [d|m|both] -> #life self-painting watercolour.
// desktop: real mouse.wheel to progress 0 .12 .24 .36 .5 .65 .8 1 then back to .5, instant jump to .5 (RMSE vs wheel frame)
// phone 390x844 touch: one-shot frames 0..3800 ms after scroll-in + replay button. One contact sheet each.
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const which = process.argv[2] || 'both'; const URL = 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {};
  const page = async (opt) => { const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, opt)); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(URL + '?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(900); return { ctx, p }; };
  if (which !== 'm') {
    const { ctx, p } = await page({}); const files = [];
    const yAt = q => p.evaluate(q => window.__life() && window.__life().yAt(q), q);
    out.pinned = await p.evaluate(() => !!(window.__life() && window.__life().pinned));
    const wheelTo = async y => { for (let i = 0; i < 300; i++) { const cur = await p.evaluate(() => scrollY); const d = y - cur; if (Math.abs(d) < 3) break; await p.mouse.wheel(0, Math.sign(d) * Math.min(Math.abs(d), 120)); await p.waitForTimeout(16); } await p.waitForTimeout(400); };
    await p.evaluate(y => scrollTo(0, y), (await yAt(0)) - 500); await p.mouse.move(700, 450); await p.waitForTimeout(300);
    for (const q of [0, .12, .24, .36, .5, .65, .8, 1]) { await wheelTo(Math.round(await yAt(q))); const f = `lf-d-f${q}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    await wheelTo(Math.round(await yAt(.5))); await p.screenshot({ path: 'shots/lf-d-b0.5.jpg', type: 'jpeg', quality: 70 }); files.push('lf-d-b0.5.jpg');
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(await yAt(.5))); await p.waitForTimeout(150);
    await p.screenshot({ path: 'shots/lf-d-jump.jpg', type: 'jpeg', quality: 70 });
    out.jumpRMSE = execSync('compare -metric RMSE shots/lf-d-jump.jpg shots/lf-d-f0.5.jpg null: 2>&1 || true').toString().trim();
    out.cvEnd = await p.evaluate(() => { window.scrollTo(0, window.__life().yAt(1) + 5); return new Promise(r => setTimeout(() => r(getComputedStyle(document.querySelector('.life__cv')).visibility), 200)); });
    // footer anchor lands on the finished picture
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300); await p.click('.foot a[href="#life"]'); await p.waitForTimeout(500);
    out.anchorCv = await p.evaluate(() => getComputedStyle(document.querySelector('.life__cv')).visibility);
    await p.screenshot({ path: 'shots/lf-d-anchor.jpg', type: 'jpeg', quality: 70 }); files.push('lf-d-anchor.jpg');
    execSync(`cd shots && montage ${files.join(' ')} -tile 3x -geometry 520x325+3+3 -background '#333' -quality 72 lf-d-sheet.jpg`);
    await ctx.close();
  }
  if (which !== 'd') {
    const { ctx, p } = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const files = [];
    await p.evaluate(() => { const f = document.querySelector('.life__main'); scrollTo(0, f.getBoundingClientRect().top + scrollY - 200); }); const t0 = Date.now();
    for (const t of [80, 700, 1400, 2100, 2800, 3900]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `lf-m-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); }
    out.phone = await p.evaluate(() => ({ btn: !document.querySelector('.life__replay').hidden, cv: getComputedStyle(document.querySelector('.life__cv')).visibility, sw: document.documentElement.scrollWidth }));
    await p.tap('.life__replay'); await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/lf-m-replay.jpg', type: 'jpeg', quality: 70 }); files.push('lf-m-replay.jpg');
    execSync(`cd shots && montage ${files.join(' ')} -tile 7x -geometry 220x476+3+3 -background '#333' -quality 72 lf-m-sheet.jpg`);
    await ctx.close();
  }
  out.errs = errs.slice(0, 8); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
