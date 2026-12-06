// node tools/life.js [d|m|both] -> #life self-painting watercolour.
// desktop 1440x900: real mouse.wheel through the pin; one frame of the picture per progress step (shots/lf-d-sheet.jpg),
//   then wheel BACK to .39 and an instant jump to .39 (RMSE of both against the forward frame), the whole viewport at .39
//   (shots/lf-d-view.jpg), canvas hidden at the end, footer anchor lands on the finished picture.
// phone 390x844 touch: one-shot frames after scroll-in + the replay button (shots/lf-m-sheet.jpg).
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const which = process.argv[2] || 'both'; const URL = 'http://127.0.0.1:8801/';
const PS = [.04, .09, .15, .21, .27, .33, .39, .45, .51, .58, .66, .74, .8, .85, .92, 1];
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {};
  const page = async (opt) => { const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, opt)); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(URL + '?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(900); return { ctx, p }; };
  if (which !== 'm') {
    const { ctx, p } = await page({}); const files = [];
    const yAt = q => p.evaluate(q => window.__life() && window.__life().yAt(q), q);
    const clip = () => p.evaluate(() => { const r = document.querySelector('.life__main').getBoundingClientRect(); return { x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)), width: Math.ceil(r.width), height: Math.min(Math.ceil(r.height), innerHeight - Math.max(0, Math.floor(r.top))) }; });
    out.pinned = await p.evaluate(() => !!(window.__life() && window.__life().pinned));
    const wheelTo = async y => { for (let i = 0; i < 400; i++) { const cur = await p.evaluate(() => scrollY); const d = y - cur; if (Math.abs(d) < 3) break; await p.mouse.wheel(0, Math.sign(d) * Math.min(Math.abs(d), 120)); await p.waitForTimeout(16); } await p.waitForTimeout(350); };
    await p.evaluate(y => scrollTo(0, y), (await yAt(0)) - 500); await p.mouse.move(700, 450); await p.waitForTimeout(300);
    const t0 = Date.now(); let n = 0;
    for (const q of PS) { await wheelTo(Math.round(await yAt(q))); const f = `lf-d-f${q}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 80, clip: await clip() }); files.push(f); n++; }
    out.renderMs = await p.evaluate(() => { const L = window.__life(); const t = performance.now(); for (let i = 0; i < 40; i++) L.render(.36 + i * .006); return Math.round((performance.now() - t) / 40 * 10) / 10; });
    await wheelTo(Math.round(await yAt(.39))); await p.screenshot({ path: 'shots/lf-d-back.jpg', type: 'jpeg', quality: 80, clip: await clip() });
    out.backRMSE = execSync('compare -metric RMSE shots/lf-d-back.jpg shots/lf-d-f0.39.jpg null: 2>&1 || true').toString().trim();
    await p.screenshot({ path: 'shots/lf-d-view.jpg', type: 'jpeg', quality: 72 });
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(await yAt(.39))); await p.waitForTimeout(200);
    await p.screenshot({ path: 'shots/lf-d-jump.jpg', type: 'jpeg', quality: 80, clip: await clip() });
    out.jumpRMSE = execSync('compare -metric RMSE shots/lf-d-jump.jpg shots/lf-d-f0.39.jpg null: 2>&1 || true').toString().trim();
    out.cvEnd = await p.evaluate(() => { window.scrollTo(0, window.__life().yAt(1) + 5); return new Promise(r => setTimeout(() => r(getComputedStyle(document.querySelector('.life__cv')).visibility), 200)); });
    // footer anchor lands on the finished picture
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300); await p.click('.foot a[href="#life"]'); await p.waitForTimeout(500);
    out.anchorCv = await p.evaluate(() => getComputedStyle(document.querySelector('.life__cv')).visibility);
    await p.screenshot({ path: 'shots/lf-d-anchor.jpg', type: 'jpeg', quality: 70 });
    execSync(`cd shots && montage ${files.join(' ')} -tile 4x -geometry 392x+3+3 -background '#333' -quality 78 lf-d-sheet.jpg`);
    await ctx.close();
  }
  if (which !== 'd') {
    const { ctx, p } = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); const files = [];
    await p.evaluate(() => { const f = document.querySelector('.life__main'); scrollTo(0, f.getBoundingClientRect().top + scrollY - 200); }); const t0 = Date.now();
    for (const t of [80, 500, 900, 1300, 1700, 2100, 2500, 2900, 3300, 3900]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `lf-m-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 72, clip: { x: 0, y: 120, width: 390, height: 420 } }); files.push(f); }
    out.phone = await p.evaluate(() => ({ btn: !document.querySelector('.life__replay').hidden, cv: getComputedStyle(document.querySelector('.life__cv')).visibility, sw: document.documentElement.scrollWidth, cw: document.querySelector('.life__cv').width }));
    await p.screenshot({ path: 'shots/lf-m-view.jpg', type: 'jpeg', quality: 72 });
    await p.tap('.life__replay'); await p.waitForTimeout(1300); await p.screenshot({ path: 'shots/lf-m-replay.jpg', type: 'jpeg', quality: 72, clip: { x: 0, y: 120, width: 390, height: 420 } }); files.push('lf-m-replay.jpg');
    execSync(`cd shots && montage ${files.join(' ')} -tile 4x -geometry 390x+3+3 -background '#333' -quality 76 lf-m-sheet.jpg`);
    await ctx.close();
  }
  out.errs = errs.slice(0, 8); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
