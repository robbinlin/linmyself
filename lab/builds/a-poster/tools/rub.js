// node tools/rub.js -> #contact.
//  shots/rub-sheet.jpg  desktop: grime, a real mouse rub in progress (streaks), the cloth finishing, the sweep of light
//                       + sparkles (frames 60 ms apart), the end, then ?still=1; phone: grime, touch rub, end.
//  shots/src-sheet.jpg  the closing photo: labels drawing in (desktop), at rest (desktop, still), phone at rest.
// JSON: hint hidden after the first rub, canvas gone at the end, a vertical swipe on the word still scrolls (phone)
//       and neither wipes anything nor hides the pill (mSwipe),
//       the hint pill alone finishes it, label boxes (phone: all inside the viewport, none overlapping).
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {}; const files = [], sfiles = [];
  const mk = async (opt, q) => { const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, opt)); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://127.0.0.1:8801/' + (q || '?t=4000'), { waitUntil: 'load' }); if (!q) await p.waitForFunction('window.__ready===true'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1600); return { ctx, p }; };
  const toMotto = async (p, off) => { await p.evaluate(off => { const w = document.querySelector('.motto'); scrollTo(0, w.getBoundingClientRect().top + scrollY - off); }, off); await p.waitForTimeout(300); };
  const wordClip = async (p, px, py) => { const r = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; }); const x = Math.max(0, r.x - px); return { x, y: r.y - py, width: Math.min(r.w + px * 2, (await p.evaluate(() => innerWidth)) - x), height: r.h + py * 2 }; };
  const labels = p => p.evaluate(() => { const vw = document.documentElement.clientWidth; const bs = [...document.querySelectorAll('.swatch b')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent, l: Math.round(r.left), r: Math.round(r.right), top: Math.round(r.top), bot: Math.round(r.bottom) }; });
    const ph = document.querySelector('.source__photo img').getBoundingClientRect(); let overlap = 0, clipped = 0;
    bs.forEach((a, i) => { if (a.l < 0 || a.r > vw) clipped++; bs.forEach((c, j) => { if (j > i && a.l < c.r && c.l < a.r && a.top < c.bot && c.top < a.bot) overlap++; }); });
    return { photo: [Math.round(ph.width), Math.round(ph.height)], vh: Math.round(ph.height / innerHeight * 100), overlap, clipped, sw: document.documentElement.scrollWidth, bs }; });
  { // desktop: the closing labels first (scroll in), then the rub
    const { ctx, p } = await mk({});
    out.dWait = await p.evaluate(() => document.querySelector('.source').className);
    await p.evaluate(() => { const s = document.querySelector('.source__photo').getBoundingClientRect(); scrollTo(0, s.top + scrollY - (innerHeight - s.height) / 2); }); const t0 = Date.now();
    for (const t of [120, 700, 1300, 2900]) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); const f = `src-d-${t}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 74 }); sfiles.push(f); }
    out.dSrcEnd = await p.evaluate(() => document.querySelector('.source').className); out.dLabels = await labels(p);
    await toMotto(p, 260);
    const shot = async tag => { const f = `rub-d-${tag}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 82, clip: await wordClip(p, 70, 46) }); files.push(f); };
    await shot('0');
    const r = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    // a hand: one drag, a slanted back-and-forth with a little wobble
    const drag = async (pts) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(q[0], q[1], { steps: 4 }); } await p.mouse.up(); };
    await drag([[r.x + 8, r.y + r.h * .34], [r.x + r.w * .42, r.y + r.h * .28], [r.x + r.w * .1, r.y + r.h * .5], [r.x + r.w * .5, r.y + r.h * .46]]); await shot('1');
    out.dHintAfterRub = await p.evaluate(() => { const h = document.querySelector('.grubby__hint'); return !h || h.hidden || h.classList.contains('is-gone'); });
    await drag([[r.x + r.w * .52, r.y + r.h * .7], [r.x + r.w * .96, r.y + r.h * .6], [r.x + r.w * .6, r.y + r.h * .42]]); await shot('2');
    // keep rubbing until it finishes itself; then frames across the finish + sweep
    let fin = false; const rows = [.25, .8, .5, .65, .35, .9, .15];
    for (let i = 0; i < rows.length && !fin; i++) { const y = r.y + r.h * rows[i]; await p.mouse.move(r.x + 4, y); await p.mouse.down(); for (let k = 1; k <= 20 && !fin; k++) { await p.mouse.move(r.x + r.w * k / 20, y + (k % 2) * 7); fin = await p.evaluate(() => { const c = document.querySelector('.grubby__cv'); return !c || !!c.dataset.s; }); } await p.mouse.up(); }
    out.dAuto = fin;
    for (let i = 0; i < 12; i++) { await shot('f' + i); await p.waitForTimeout(40); }
    await p.waitForTimeout(700); await shot('end');
    out.dEnd = await p.evaluate(() => ({ cv: !!document.querySelector('.grubby__cv'), dirty: document.querySelector('.grubby').classList.contains('is-dirty') }));
    await ctx.close();
  }
  { const { ctx, p } = await mk({}, '?still=1'); await toMotto(p, 260); const f = 'rub-d-still.jpg'; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 82, clip: await wordClip(p, 70, 46) }); files.push(f);
    await p.evaluate(() => { const s = document.querySelector('.source__photo').getBoundingClientRect(); scrollTo(0, s.top + scrollY - (innerHeight - s.height) / 2); }); await p.waitForTimeout(400);
    await p.screenshot({ path: 'shots/src-d-still.jpg', type: 'jpeg', quality: 74 }); sfiles.push('src-d-still.jpg'); out.dStillLabels = await labels(p); await ctx.close(); }
  { // phone: a vertical swipe on the word must scroll the page; then a touch rub (CDP)
    const { ctx, p } = await mk({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await toMotto(p, 300);
    const cdp = await ctx.newCDPSession(p);
    const r = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    const touch = async (pts) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] }); for (const q of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [q] }); await p.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const y0 = await p.evaluate(() => scrollY);
    const grime = () => p.evaluate(() => { const c = document.querySelector('.grubby__cv'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n; });
    const g0 = await grime();
    await touch(Array.from({ length: 12 }, (_, i) => ({ x: r.x + r.w * .5, y: r.y + r.h * .5 - i * 18 })));   // vertical swipe up
    await p.waitForTimeout(500); out.mScrolled = (await p.evaluate(() => scrollY)) - y0;
    out.mSwipe = { grimeKept: +((await grime()) / g0).toFixed(3), hintStays: await p.evaluate(() => { const h = document.querySelector('.grubby__hint'); return !!h && !h.hidden && !h.classList.contains('is-gone'); }) };   // a scroll that starts on the word wipes nothing and keeps the pill
    const r2 = await p.evaluate(() => { const e = document.querySelector('.grubby').getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
    const shot = async tag => { const f = `rub-m-${tag}.jpg`; const m = await p.evaluate(() => { const e = document.querySelector('.motto').getBoundingClientRect(); return { x: 0, y: e.top - 46, width: innerWidth, height: e.height + 70 }; }); await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 80, clip: m }); files.push(f); };
    await shot('0');
    await touch(Array.from({ length: 14 }, (_, i) => ({ x: r2.x + 2 + (r2.w * .7) * i / 13, y: r2.y + r2.h * .38 + (i % 2) * 5 })));
    await p.waitForTimeout(100); await shot('1');
    for (const yy of [.2, .45, .7, .9, .4, .6]) await touch(Array.from({ length: 16 }, (_, i) => ({ x: r2.x + 2 + (r2.w - 4) * i / 15, y: r2.y + r2.h * yy + (i % 2) * 6 })));
    await p.waitForTimeout(1700); await shot('end');
    out.mEnd = await p.evaluate(() => ({ cv: !!document.querySelector('.grubby__cv'), sw: document.documentElement.scrollWidth }));
    await p.evaluate(() => { const s = document.querySelector('.source').getBoundingClientRect(); scrollTo(0, s.top + scrollY - 70); }); await p.waitForTimeout(2600);
    await p.screenshot({ path: 'shots/src-m.jpg', type: 'jpeg', quality: 78 }); out.mLabels = await labels(p);
    await ctx.close();
  }
  { const { ctx, p } = await mk({}); await toMotto(p, 260);
    await p.click('.grubby__hint'); await p.waitForTimeout(1700); out.hintClick = await p.evaluate(() => !!document.querySelector('.grubby__cv')); await ctx.close(); }
  execSync(`cd shots && montage ${files.filter(f => /rub-d/.test(f)).join(' ')} -tile 4x -geometry 392x+3+3 -background '#333' -quality 82 rub-d-sheet.jpg && montage ${files.filter(f => /rub-m/.test(f)).join(' ')} -tile 3x -geometry 520x+3+3 -background '#333' -quality 82 rub-m-sheet.jpg && convert rub-d-sheet.jpg rub-m-sheet.jpg -background '#333' -gravity center -append -quality 84 rub-sheet.jpg`);
  execSync(`cd shots && montage ${sfiles.join(' ')} -tile 5x -geometry 264x165+3+3 -background '#333' -quality 78 src-d-row.jpg && convert src-m.jpg -resize x520 src-m-s.jpg && convert src-d-still.jpg -resize x520 src-d-s.jpg && convert src-d-s.jpg src-m-s.jpg -background '#333' -gravity center +append src-big.jpg && convert src-big.jpg src-d-row.jpg -background '#333' -gravity center -append -quality 80 src-sheet.jpg`);
  out.errs = errs.slice(0, 8); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
