const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'https://robbinlin.github.io/linmyself/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(U + '?still=1&cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(1500);
  const top = await p.evaluate(() => document.querySelector('#career').getBoundingClientRect().top + scrollY);
  let i = 0;
  for (const dy of [0, 560]) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top + dy); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/live-phone-${i++}.png` }); }
  // desktop, real viewport, the chart and the road
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const d = await c2.newPage();
  await d.goto(U + '?still=1&cb=' + Date.now(), { waitUntil: 'networkidle', timeout: 90000 }); await d.waitForTimeout(1500);
  const t2 = await d.evaluate(() => document.querySelector('#career').getBoundingClientRect().top + scrollY);
  await d.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), t2 + 250); await d.waitForTimeout(1200);
  await d.screenshot({ path: `${out}/live-desktop-view.png` });
  await b.close();
})();
