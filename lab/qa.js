// Shared QA harness.  Usage: node /home/user/lab/qa.js <port> <outDir> [quick]
// Serves nothing itself: start `python3 -m http.server <port>` in your build folder first.
// Writes screenshots to <outDir> and prints a JSON report. Look at the screenshots with the Read tool.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const port = process.argv[2], out = process.argv[3] || 'shots', quick = process.argv[4] === 'quick';
const base = `http://127.0.0.1:${port}/`;
const MUST_TEXT = ['林彥光', '資料科學家', '體育測驗與統計', '高等體育統計', '多變量統計', '真實世界運動大數據分析', '高等體育研究法', 'SPSScraft', '學術研究者雷達', 'DataFlow AI', '運動統計資料生成器', '精準大健康', '人工智慧與預測模型', '心理計量學', '運動與身心健康', '衛生福利部', '署立台北醫院', '台安醫院', '雙和醫院', '萬芳醫院', '台北醫學大學附設醫院', '37,822', '200+', '2007', 'jamovi', '髒兮兮'];
const MUST_HREF = ['https://robbinlin.github.io/teaching/measurement-and-statistics/', 'https://robbinlin.github.io/teaching/advanced-sports-statistics/', 'https://robbinlin.github.io/teaching/multivariate-data-analysis/', 'https://robbinlin.github.io/teaching/real-world-sports-data/', 'https://robbinlin.github.io/teaching/research-methods/', 'https://analyze-deck-tool.lovable.app/', 'https://stats-to-spss.lovable.app/', 'https://scholar-signal-radar.lovable.app/', 'https://www.dropbox.com/scl/fi/b02k1qimmzzrkmqa58fdm/SPSScraft_0.12.2.jmo?rlkey=iy55cad7i10c0p7crdxczb4k4&dl=1', 'mailto:robbinlin@ntsu.edu.tw', 'publications.html'];
const BANNED_TEXT = ['國立體育大學', '教授兼所長', 'Lorem', 'lorem'];
const VIEWS = [['d', 1440, 900], ['l', 1024, 768], ['t', 768, 1024], ['m', 390, 844]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const report = { base, views: {}, content: {}, publications: {}, fallbacks: {}, weight: {} };
  for (const [n, w, h] of VIEWS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: n === 'm' || n === 't', isMobile: n === 'm' });
    const p = await ctx.newPage(); const errs = []; const failed = []; let bytes = { js: 0, css: 0, img: 0, font: 0, other: 0 };
    p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    p.on('requestfailed', r => failed.push(r.url().slice(0, 120)));
    p.on('response', async r => { try { const u = r.url(); const len = +(r.headers()['content-length'] || 0); const k = /\.m?js(\?|$)/.test(u) ? 'js' : /\.css(\?|$)/.test(u) ? 'css' : /\.(jpe?g|png|webp|svg|gif|avif)(\?|$)/.test(u) ? 'img' : /font|\.woff2?/.test(u) ? 'font' : 'other'; bytes[k] += len; } catch {} });
    const t0 = Date.now();
    await p.goto(base, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errs.push('goto: ' + String(e).slice(0, 120)));
    await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, `${n}-00-load-early.jpg`), type: 'jpeg', quality: 72 });
    await p.waitForTimeout(3800); await p.screenshot({ path: path.join(out, `${n}-01-fold.jpg`), type: 'jpeg', quality: 78 });
    if (n === 'd') { // exercise pointer effects on the first screen
      for (const [x, y] of [[200, 200], [1250, 220], [1250, 700], [300, 720], [720, 450]]) { await p.mouse.move(x, y, { steps: 12 }); await p.waitForTimeout(500); }
      await p.screenshot({ path: path.join(out, `d-02-fold-after-pointer.jpg`), type: 'jpeg', quality: 78 });
    }
    const H = await p.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
    const shots = []; let i = 3; const stepPx = Math.round(h * 0.9); const maxShots = quick ? 8 : (n === 'd' || n === 'm' ? 40 : 10);
    for (let y = stepPx; y < H && shots.length < maxShots; y += stepPx) {
      // wheel-scroll so scroll-driven libraries see real scrolling, then settle
      await p.evaluate(yy => window.scrollTo({ top: yy, behavior: 'instant' }), y); await p.waitForTimeout(n === 'd' || n === 'm' ? 900 : 600);
      const f = `${n}-${String(i++).padStart(2, '0')}-y${y}.jpg`; await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 72 }); shots.push(f);
    }
    const m = await p.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, height: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight), brokenImgs: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute('src')), fonts: document.fonts ? [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')).filter((v, k, a) => a.indexOf(v) === k) : [], h1: document.querySelectorAll('h1').length, canvases: document.querySelectorAll('canvas').length }));
    report.views[n] = { viewport: `${w}x${h}`, loadMs: Date.now() - t0, pageHeight: m.height, horizontalOverflowPx: m.scrollWidth - m.clientWidth, brokenImgs: m.brokenImgs, fontsLoaded: m.fonts, h1Count: m.h1, canvases: m.canvases, consoleErrors: errs.slice(0, 8), failedRequests: failed.slice(0, 8), shots: shots.length + 2 };
    if (n === 'd') {
      report.weight = Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k + 'KB(content-length, uncompressed on this server)', Math.round(v / 1024)]));
      const c = await p.evaluate(({ MUST_TEXT, MUST_HREF, BANNED_TEXT }) => { const t = document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[alt],[title]')].map(e => (e.getAttribute('aria-label') || '') + (e.getAttribute('alt') || '')).join(' '); const hrefs = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')); return { missingText: MUST_TEXT.filter(s => !t.includes(s)), missingHref: MUST_HREF.filter(u => !hrefs.some(h => h === u || (u === 'publications.html' && h.startsWith('publications.html')))), bannedFound: BANNED_TEXT.filter(s => t.includes(s)), absoluteRootUrls: [...document.querySelectorAll('[src],[href]')].map(e => e.getAttribute('src') || e.getAttribute('href')).filter(u => /^\/[^/]/.test(u)).slice(0, 5), imgsWithoutAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length, lang: document.documentElement.lang, title: document.title }; }, { MUST_TEXT, MUST_HREF, BANNED_TEXT });
      report.content = c;
    }
    await ctx.close();
  }
  // publications page
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto(base + 'publications.html', { waitUntil: 'networkidle' }).catch(e => errs.push(String(e).slice(0, 120))); await p.waitForTimeout(3000);
    await p.screenshot({ path: path.join(out, 'pub-01-fold.jpg'), type: 'jpeg', quality: 78 });
    const count = async () => p.evaluate(() => { const t = document.body.innerText; return ['Loneliness and sarcopenia', 'Visual hallucinations in 246-km', 'Social support and factors associated', 'Robustness of autoencoders', 'Cardiac autonomic regulation'].filter(s => { const el = [...document.querySelectorAll('body *')].filter(e => e.textContent.includes(s)).sort((x, y) => x.textContent.length - y.textContent.length)[0]; if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; }).length; });
    const before = await count(); let afterSearch = null, searchWorked = false;
    const input = await p.$('input[type="search"], input[type="text"], input:not([type])');
    if (input) { await input.fill('sarcopenia'); await p.waitForTimeout(1500); afterSearch = await count(); searchWorked = afterSearch === 1; await p.screenshot({ path: path.join(out, 'pub-02-search.jpg'), type: 'jpeg', quality: 78 }); await input.fill(''); await p.waitForTimeout(800); }
    report.publications = { sampleTitlesVisibleOf5: before, hasSearchInput: !!input, sampleTitlesVisibleAfterSearch_sarcopenia_expect1: afterSearch, searchWorked, bodyHasAll27Hint: await p.evaluate(() => (document.body.innerText.match(/20(1[89]|2[0-6])/g) || []).length), errors: errs.slice(0, 5) };
    const mctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const mp = await mctx.newPage(); await mp.goto(base + 'publications.html', { waitUntil: 'networkidle' }).catch(() => {}); await mp.waitForTimeout(2500); await mp.screenshot({ path: path.join(out, 'pub-03-mobile.jpg'), type: 'jpeg', quality: 78 }); report.publications.mobileOverflowPx = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); await mctx.close(); await ctx.close(); }
  // fallbacks: reduced motion, and JavaScript off
  for (const [n, opts] of [['reduced', { reducedMotion: 'reduce' }], ['nojs', { javaScriptEnabled: false }]]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts }); const p = await ctx.newPage();
    await p.goto(base, { waitUntil: 'load' }).catch(() => {}); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(out, `${n}-fold.jpg`), type: 'jpeg', quality: 76 });
    await p.screenshot({ path: path.join(out, `${n}-full.jpg`), type: 'jpeg', quality: 60, fullPage: true }).catch(() => {});
    report.fallbacks[n] = await p.evaluate(MUST => { const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; }; const all = [...document.querySelectorAll('h1,h2,h3,p,li,a,span')]; return { missingVisibleText: MUST.filter(s => !all.some(e => e.textContent.includes(s) && vis(e) && (() => { let x = e; while (x && x !== document.body) { const cs = getComputedStyle(x); if (+cs.opacity < 0.05 || cs.visibility === 'hidden' || cs.display === 'none') return false; x = x.parentElement; } return true; })())), pageHeight: document.documentElement.scrollHeight }; }, MUST_TEXT);
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
})().catch(e => { console.error('QA FAILED', e); process.exit(1); });
