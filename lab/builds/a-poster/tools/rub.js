// node tools/rub.js -> #contact: 髒兮兮 grime, mouse rub (desktop) + touch rub (phone, CDP touch drag), vertical swipe on the
// word still scrolls, auto-finish + gleam, the closing labels drawing in. Sheets: shots/rub-sheet.jpg, shots/src-sheet.jpg
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {}; const files = [], sfiles = [];
  const mk = async opt => { const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, opt)); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(1600); return { ctx, p }; };
  const clipOf = async (p, sel, pad) => { const r = await p.evaluate(s => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; }, sel); return { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.w + pad * 2, height: r.h + pad * 2 }; };
  { // desktop: closing labels first (scroll in), then rub
    const { ctx, p } = await mk({});
    out.dWait = await p.evaluate(() => document.querySelector('.source').className);
    await p.evaluate(() => { const s = document.querySelector('.source__photo'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 160); }); const t0 = Date.now();
    for (const t of [100, 500, 900, 1300, 1800, 2800]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `src-d-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); sfiles.push(f); }
    out.dSrcEnd = await p.evaluate(() => document.querySelector('.source').className);
    await p.evaluate(() => { const w = document.querySelector('.motto'); scrollTo(0, w.getBoundingClientRect().top + scrollY - 200); }); await p.waitForTimeout(300);
    const shot = async tag => { const f = `rub-d-${tag}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 75, clip: await clipOf(p, '.motto', 40) }); files.push(f); };
    await shot('0');
    const r = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    const pass = async (y0, y1) => { await p.mouse.move(r.x + 4, r.y + r.h * y0); await p.mouse.down(); for (let i = 0; i <= 24; i++) await p.mouse.move(r.x + r.w * i / 24, r.y + r.h * (y0 + (y1 - y0) * (i % 2))); await p.mouse.up(); };
    await pass(.3, .5); await shot('1');
    out.dHintAfterRub = await p.evaluate(() => { const h = document.querySelector('.grubby__hint'); return !h || h.hidden || h.classList.contains('is-gone'); });
    await pass(.55, .8); await pass(.2, .35); await pass(.7, .9); await p.waitForTimeout(150); await shot('2');
    await p.waitForTimeout(450); await shot('3'); await p.waitForTimeout(1000); await shot('4');
    out.dEnd = await p.evaluate(() => ({ cv: !!document.querySelector('.grubby__cv'), dirty: document.querySelector('.grubby').classList.contains('is-dirty') }));
    await ctx.close();
  }
  { // phone: touch rub with CDP, then a vertical swipe on the word must scroll the page
    const { ctx, p } = await mk({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await p.evaluate(() => { const w = document.querySelector('.motto'); scrollTo(0, w.getBoundingClientRect().top + scrollY - 300); }); await p.waitForTimeout(300);
    const cdp = await ctx.newCDPSession(p);
    const r = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    const touch = async (pts) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] }); for (const q of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [q] }); await p.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const y0 = await p.evaluate(() => scrollY);
    await touch(Array.from({ length: 12 }, (_, i) => ({ x: r.x + r.w * .5, y: r.y + r.h * .5 - i * 18 })));   // vertical swipe up
    await p.waitForTimeout(500); out.mScrolled = (await p.evaluate(() => scrollY)) - y0;
    const r2 = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    const shot = async tag => { const f = `rub-m-${tag}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 75, clip: await clipOf(p, '.motto', 20) }); files.push(f); };
    await shot('0');
    for (const yy of [.3, .55, .8]) await touch(Array.from({ length: 16 }, (_, i) => ({ x: r2.x + 2 + (r2.w - 4) * i / 15, y: r2.y + r2.h * yy + (i % 2) * 6 })));
    await p.waitForTimeout(100); await shot('1');
    for (const yy of [.2, .45, .7, .9, .4]) await touch(Array.from({ length: 16 }, (_, i) => ({ x: r2.x + 2 + (r2.w - 4) * i / 15, y: r2.y + r2.h * yy + (i % 2) * 6 })));
    await p.waitForTimeout(1600); await shot('2');
    out.mEnd = await p.evaluate(() => ({ cv: !!document.querySelector('.grubby__cv'), sw: document.documentElement.scrollWidth }));
    await ctx.close();
  }
  { const { ctx, p } = await mk({}); await p.evaluate(() => { const w = document.querySelector('.motto'); scrollTo(0, w.getBoundingClientRect().top + scrollY - 200); }); await p.waitForTimeout(200);
    await p.click('.grubby__hint'); await p.waitForTimeout(1400); out.hintClick = await p.evaluate(() => !!document.querySelector('.grubby__cv')); await ctx.close(); }
  { const { ctx, p } = await mk({}); await p.goto('http://127.0.0.1:8801/?still=1'); await p.waitForTimeout(800); await p.evaluate(() => { const w = document.querySelector('.motto'); scrollTo(0, w.getBoundingClientRect().top + scrollY - 200); }); await p.waitForTimeout(200);
    await p.screenshot({ path: 'shots/rub-still.jpg', type: 'jpeg', quality: 75, clip: await clipOf(p, '.motto', 40) }); files.push('rub-still.jpg'); await ctx.close(); }
  execSync(`cd shots && montage ${files.join(' ')} -tile 3x -geometry 520x+3+3 -background '#333' -quality 74 rub-sheet.jpg && montage ${sfiles.join(' ')} -tile 3x -geometry 520x325+3+3 -background '#333' -quality 72 src-sheet.jpg`);
  out.errs = errs.slice(0, 8); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
