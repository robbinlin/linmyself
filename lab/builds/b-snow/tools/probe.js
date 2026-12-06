const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })).newPage();
  await p.goto('http://127.0.0.1:8802/', { waitUntil: 'load' }); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => { const h = document.querySelector('#h-talks'); const r = h.getBoundingClientRect(); const pr = h.parentElement.getBoundingClientRect(); const g = h.parentElement.parentElement.getBoundingClientRect(); return JSON.stringify({ h: [r.left, r.width], head: [pr.left, pr.width], top: [g.left, g.width], fs: getComputedStyle(h).fontSize, ws: getComputedStyle(h).whiteSpace }); }));
  await b.close(); })();
