// node tools/modes.js [w h]
// Hardening: the finished page must be the same in every mode. Loads home + publications at w×h in
//   still (?still=1) · reduced (prefers-reduced-motion) · pilloff (motion on, then the pill clicked off) · nojs · failsafe (app.js blocked)
//   · played (motion on, scrolled through slowly so every one-shot/pin plays, then waits)
// and compares each section (element screenshot, images eager; plus the #life picture itself) against `still` (RMSE via
// ImageMagick). In `played` the 擦擦看 pill is pressed as well, so 髒兮兮 must end on the same gold. Also counts rAF/s
// at rest in `played`, leftover motion classes, canvases and console errors. Contact sheet: shots/modes-<w>.jpg.
// Pin spacers leave everything below them on a fractional page offset (a different fraction than in `still`), so before
// each shot in `played` the body is padded by < 1 px to put the element on the sub-pixel phase it has in `still`:
// what is left in the diff is then a real difference, not resampling.
const { chromium } = require('playwright'); const { execSync } = require('child_process'); const fs = require('fs');
const W = +(process.argv[2] || 1440), Hh = +(process.argv[3] || 900), touch = W < 700;
const base = 'http://127.0.0.1:8801/';
const SECS = ['#research', '#tools', '#talks', '#lab', '#career', '#contact'];
const phase = (p, sel, want) => p.evaluate(([sel, want]) => {      // want == null: report the element's sub-pixel phase; else pad the body so it gets that phase
  const b = document.body, e = document.querySelector(sel); if (b.dataset.pt == null) b.dataset.pt = parseFloat(getComputedStyle(b).paddingTop) || 0; b.style.paddingTop = b.dataset.pt + 'px';
  const t = e.getBoundingClientRect().top + scrollY, f = t - Math.floor(t); if (want == null) return f;
  const d = ((want - f) % 1 + 1) % 1; if (d > .02 && d < .98) b.style.paddingTop = (+b.dataset.pt + d) + 'px'; return d; }, [sel, want]);
(async () => {
  const b = await chromium.launch(); const out = {}; const ph = {};
  const modes = ['still', 'reduced', 'pilloff', 'nojs', 'failsafe', 'played'];
  for (const m of modes) {
    const ctx = await b.newContext({ viewport: { width: W, height: Hh }, hasTouch: touch, isMobile: touch, javaScriptEnabled: m !== 'nojs', reducedMotion: m === 'reduced' ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 160))); p.on('console', x => x.type() === 'error' && errs.push(x.text().slice(0, 160)));
    if (m === 'failsafe') await p.route('**/app.js*', r => r.abort());
    await p.goto(base + (m === 'still' ? '?still=1' : ''), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(m === 'failsafe' ? 3000 : 1200);
    if (m === 'pilloff') { await p.click('.motion'); await p.waitForTimeout(400); }
    if (m === 'played') { let H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 220) { await p.mouse.wheel(0, 220); await p.waitForTimeout(110); H = await p.evaluate(() => document.documentElement.scrollHeight); } await p.waitForTimeout(4500);
      if (await p.$('.grubby__hint')) { await p.click('.grubby__hint'); await p.waitForTimeout(1900); } }       // 髒兮兮 is rubbed clean too: the finish + sweep must end on the static gold
    const info = m === 'nojs' ? {} : await p.evaluate(() => ({ cls: document.documentElement.className, left: ['is-wait', 'is-go', 'is-dry', 'is-quiet', 'is-out', 'is-covered', 'is-flat'].filter(c => document.querySelector('.' + c)), extra: ['.spot', '.flood', '.tool__blade', '.life__cv:not([hidden])'].filter(s => { const e = document.querySelector(s); return e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; }), canv: [...document.querySelectorAll('canvas')].map(c => c.className), anims: document.getAnimations().filter(a => a.playState === 'running').map(a => a.effect && a.effect.target && a.effect.target.className).slice(0, 5) }));
    if (m === 'played' || m === 'still') info.raf = await p.evaluate(() => new Promise(res => { let n = 0; const o = window.requestAnimationFrame; window.requestAnimationFrame = f => o(t => { n++; f(t); }); setTimeout(() => { window.requestAnimationFrame = o; res(n); }, 1000); }));
    if (m !== 'nojs') await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'));
    for (const s of SECS) { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded();
      if (m === 'still') ph[s] = await phase(p, s, null); else if (m === 'played') await phase(p, s, ph[s]);
      await p.waitForTimeout(500); await l.screenshot({ path: `shots/md-${m}-${s.slice(1)}.png`, animations: 'disabled' }); }
    // #life: the picture itself (its section is taller while pinned, so the figure is compared; a pinned page is first put at the end of the pin)
    if (m !== 'nojs') await p.evaluate(() => { const L = window.__life && window.__life(); if (L && L.pinned) scrollTo(0, L.endY() + 4); });
    { const l = p.locator('.life__main').first(); await l.scrollIntoViewIfNeeded();
      if (m === 'still') ph.life = await phase(p, '.life__main', null); else if (m === 'played') await phase(p, '.life__main', ph.life);
      await p.waitForTimeout(600); await l.screenshot({ path: `shots/md-${m}-life.png`, animations: 'disabled' }); }
    // publications
    await p.goto(base + 'publications.html' + (m === 'still' ? '?still=1' : ''), { waitUntil: 'load' }); await p.waitForTimeout(m === 'failsafe' ? 3000 : 1500);
    if (m === 'pilloff') { await p.click('.motion'); await p.waitForTimeout(400); }
    await p.screenshot({ path: `shots/md-${m}-pub.png` });
    out[m] = { ...info, errs }; await ctx.close();
  }
  await b.close();
  const diff = {};
  for (const m of modes.slice(1)) {
    diff[m] = {};
    for (const s of [...SECS.map(x => x.slice(1)), 'life', 'pub']) {
      const a = `shots/md-still-${s}.png`, c = `shots/md-${m}-${s}.png`;
      let r; try { r = execSync(`compare -metric RMSE ${a} ${c} null: 2>&1 || true`).toString().trim(); } catch (e) { r = String(e.stdout || e); }
      const sa = execSync(`identify -format %wx%h ${a}`).toString(), sc = execSync(`identify -format %wx%h ${c}`).toString();
      diff[m][s] = sa === sc ? (r.match(/\(([\d.e-]+)\)/) || [, r])[1] : `size ${sa} vs ${sc}`;
    }
  }
  console.log(JSON.stringify({ out, diff }, null, 1));
})();
