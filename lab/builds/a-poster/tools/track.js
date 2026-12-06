// node tools/track.js [w] [h] [p1,p2,...]  -> shots/tr-<w>-<p>.jpg + sheet. p = scroll progress through the #teaching pin (0..1), -1 = just before, 2 = just after
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const w = +(process.argv[2] || 1440), h = +(process.argv[3] || 900), ps = (process.argv[4] || '0,0.08,0.16,0.26,0.4,0.55,0.7,0.85,1').split(',');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8801/?t=4000', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(900);
  const info = await p.evaluate(() => { const s = document.querySelector('#teaching'); const r = s.getBoundingClientRect(); return { pin: s.classList.contains('is-pin'), top: r.top + scrollY, H: r.height, vh: innerHeight, sw: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight }; });
  console.log(JSON.stringify(info));
  const S = info.H - info.vh; const files = [];
  for (const q of ps) {
    const y = info.top + (+q) * S; await p.evaluate(yy => window.scrollTo({ top: yy, behavior: 'instant' }), y); await p.waitForTimeout(700);
    const f = `tr-${w}-${q}.jpg`; await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 80 }); files.push(f);
  }
  execSync(`cd shots && montage ${files.join(' ')} -tile 3x -geometry ${Math.round(w / 2)}x${Math.round(h / 2)}+4+4 -background '#333' tr-${w}-sheet.jpg`);
  console.log(errs.slice(0, 6)); await b.close();
})();
