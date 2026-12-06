// node tools/pinlive.js <#sectionId> [name]
// For one pinned section: real mouse.wheel pass forwards then backwards (frames at progress 0/.25/.5/.75/1 each way,
// ONE contact sheet shots/pl-<name>-sheet.jpg), instant scrollTo into the middle (render must match the wheel frame),
// a nav-anchor jump, ?still=1, reduced motion, and 390x844 touch (no pin, no horizontal overflow). Prints a JSON report.
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const sel = process.argv[2] || '#teaching', name = process.argv[3] || sel.replace(/\W/g, '');
const URL = 'http://127.0.0.1:8801/';
(async () => {
  const b = await chromium.launch(); const out = {}; const errs = [];
  const mk = async (opt, q) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, opt));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(URL + q, { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true', null, { timeout: 8000 }).catch(() => errs.push('no ready ' + q));
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(700);
    return { ctx, p };
  };
  const geo = p => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { top: r.top + scrollY, H: r.height, vh: innerHeight, pin: e.classList.contains('is-pin'), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; }, sel);
  { // desktop wheel pass
    const { ctx, p } = await mk({}, '?t=4000');
    const g = await geo(p); out.desktop = g; const S = g.H - g.vh;
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), g.top - g.vh * .5); await p.waitForTimeout(300);
    await p.mouse.move(700, 450);
    const files = []; const snap = async tag => { const f = `pl-${name}-${tag}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); };
    const wheelTo = async y => { for (let i = 0; i < 200; i++) { const cur = await p.evaluate(() => scrollY); const d = y - cur; if (Math.abs(d) < 3) break; await p.mouse.wheel(0, Math.sign(d) * Math.min(Math.abs(d), 120)); await p.waitForTimeout(16); } await p.waitForTimeout(450); };
    for (const q of [0, .25, .5, .75, 1]) { await wheelTo(g.top + q * S); await snap('f' + q); }
    for (const q of [.75, .5, .25, 0]) { await wheelTo(g.top + q * S); await snap('b' + q); }
    execSync(`cd shots && montage ${files.join(' ')} -tile 3x -geometry 520x325+3+3 -background '#333' -quality 72 pl-${name}-sheet.jpg`);
    // instant jump into the middle must equal the wheel state
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), g.top + .5 * S); await p.waitForTimeout(120);
    await p.screenshot({ path: `shots/pl-${name}-jump.jpg`, type: 'jpeg', quality: 70 });
    out.jumpDiff = execSync(`compare -metric RMSE shots/pl-${name}-jump.jpg shots/pl-${name}-f0.5.jpg null: 2>&1 || true`).toString().trim();
    // nav anchor
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(200);
    const nav = await p.$(`.nav__links a[href="${sel}"]`) || await p.$(`a[href="${sel}"]`);
    if (nav) { await nav.click(); await p.waitForTimeout(1500); out.anchor = await p.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top), sel); await p.screenshot({ path: `shots/pl-${name}-anchor.jpg`, type: 'jpeg', quality: 70 }); }
    await ctx.close();
  }
  { const { ctx, p } = await mk({}, '?still=1'); out.still = await geo(p); await ctx.close(); }
  { const { ctx, p } = await mk({ reducedMotion: 'reduce' }, ''); out.reduced = await geo(p); await ctx.close(); }
  { const { ctx, p } = await mk({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, ''); out.phone = await geo(p);
    await p.evaluate(s => document.querySelector(s).scrollIntoView(), sel); await p.waitForTimeout(500);
    await p.screenshot({ path: `shots/pl-${name}-phone.jpg`, type: 'jpeg', quality: 70 }); await ctx.close(); }
  { const { ctx, p } = await mk({ viewport: { width: 1024, height: 768 } }, '?t=4000'); out.w1024 = await geo(p); await ctx.close(); }
  out.errs = errs.slice(0, 8); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
