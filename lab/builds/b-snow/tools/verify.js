// extra states the harness cannot see: no-WebGL intro, still on phone, resize after intro, thumb swipe over a seam
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }); const p = await c.newPage(); p.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 200))); p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text().slice(0, 200))); return p; };
  const U = 'http://127.0.0.1:8802/';
  let p = await mk(1440, 900);
  await p.goto(U + '?t=800&nogl=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/v-nogl-t800.jpg', type: 'jpeg', quality: 78 });
  await p.goto(U + '?t=3000&nogl=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/v-nogl-t3000.jpg', type: 'jpeg', quality: 78 });
  await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(3800); await p.setViewportSize({ width: 1024, height: 768 }); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/v-resize-1024.jpg', type: 'jpeg', quality: 78 });
  p = await mk(390, 844, { hasTouch: true, isMobile: true });
  await p.goto(U + '?still=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/v-still-m.jpg', type: 'jpeg', quality: 78 });
  await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(3800);
  const cdp = await p.context().newCDPSession(p);
  const sw = async (pts) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] }); for (const q of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: q[0], y: q[1] }] }); await p.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const line = (x0, y0, x1, y1, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
  await sw(line(330, 700, 300, 380, 24)); await p.waitForTimeout(700);   // a scroll swipe that starts on the bank
  const y1 = await p.evaluate(() => scrollY);
  await sw(line(60, 640, 330, 560, 20)); await p.waitForTimeout(500);
  await p.screenshot({ path: 'shots/v-touch-m.jpg', type: 'jpeg', quality: 78 });
  console.log(JSON.stringify(await p.evaluate(() => ({ y: scrollY, tally: Snow.tally, cls: document.documentElement.className }))), 'scrolled', y1, errs.join(' | '));
  await b.close();
})();
