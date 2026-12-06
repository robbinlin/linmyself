// node tools/phone.js [page]   page = '' (home) or 'publications.html'
// Phone pass 390x844 touch: scrolls the page like a thumb (small steps, waits so one-shots play), then audits the
// resting page: overflow, tap targets < 44 px, hero name lines, pins, leftover motion classes/canvases, things that
// cover text, and writes a contact sheet of the whole page at rest (shots/ph-<name>-sheet.jpg).
const { chromium } = require('playwright'); const { execSync } = require('child_process');
const page = process.argv[2] || '', name = page ? 'pub' : 'home';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  await p.goto('http://127.0.0.1:8801/' + page, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  let H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 300) { await p.evaluate(yy => scrollTo(0, yy), y); await p.waitForTimeout(260); H = await p.evaluate(() => document.documentElement.scrollHeight); }
  await p.waitForTimeout(4200);                               // let the last one-shots finish
  const r = await p.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
    const small = [...document.querySelectorAll('a[href],button,input,select,summary,[role=button],[tabindex="0"]')].filter(vis).map(e => { const r = e.getBoundingClientRect(); return { t: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height), cls: e.className && e.className.baseVal === undefined ? String(e.className).slice(0, 30) : '' }; }).filter(o => o.h < 44 || o.w < 44);
    const nm = document.querySelector('.hero__name'); let nameLines = null;
    if (nm) { const tops = [...nm.querySelectorAll('.ch')].map(c => Math.round(c.getBoundingClientRect().top)); nameLines = new Set(tops).size; }
    const left = ['is-wait', 'is-go', 'is-dry', 'is-quiet', 'is-out', 'is-covered', 'is-flat', 'is-pin', 'is-wc', 'is-ap'].filter(c => document.querySelector('.' + c));
    const extra = ['.spot', '.flood', '.tool__blade', '.grubby__cv', '.life__pin', '.ap__stage'].filter(s => document.querySelector(s));
    const canv = [...document.querySelectorAll('canvas')].filter(vis).map(c => c.className);
    const stick = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'sticky' || getComputedStyle(e).position === 'fixed').filter(vis).map(e => e.className.toString().slice(0, 30));
    const tr = [...document.querySelectorAll('body *')].filter(e => e.style && e.style.transform && e.style.transform !== 'none').map(e => e.className.toString().slice(0, 30)).slice(0, 8);
    const anims = document.getAnimations().filter(a => a.playState === 'running').length;
    // things wider than the viewport
    const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).filter(e => { let a = e.parentElement; while (a) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return false; a = a.parentElement; } return true; }).map(e => e.className.toString().slice(0, 30) || e.tagName).slice(0, 10);
    return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, H: document.documentElement.scrollHeight, small, nameLines, left, extra, canv, stick, tr, anims, wide };
  });
  // count rAF callbacks for 1 s at rest
  r.rafPerSec = await p.evaluate(() => new Promise(res => { let n = 0; const o = window.requestAnimationFrame; window.requestAnimationFrame = f => o(t => { n++; f(t); }); setTimeout(() => { window.requestAnimationFrame = o; res(n); }, 1000); }));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  await p.screenshot({ path: `shots/ph-${name}-full.jpg`, type: 'jpeg', quality: 70, fullPage: true });
  const HH = r.H, cols = Math.ceil(HH / 1700);
  execSync(`cd shots && rm -f ph-${name}-c-*.jpg && convert ph-${name}-full.jpg -crop 390x1700 +repage ph-${name}-c-%02d.jpg && montage ph-${name}-c-*.jpg -tile ${Math.min(cols, 8)}x -geometry 195x850+2+2 -background "#333" ph-${name}-sheet.jpg`);
  r.errs = errs; console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
