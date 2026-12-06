// real-time run: intro plays, then pointer strokes + facet hover. node tools/live.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 300))); p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text().slice(0, 300)));
  await p.goto('http://127.0.0.1:8802/', { waitUntil: 'load' });
  await p.waitForTimeout(900); await p.screenshot({ path: 'shots/live-0-mid.jpg', type: 'jpeg', quality: 80 });
  await p.mouse.move(700, 400); await p.waitForTimeout(3600);
  await p.screenshot({ path: 'shots/live-1-after.jpg', type: 'jpeg', quality: 80 });
  // strokes on the right bank and along the ridge
  await p.mouse.move(1250, 700, { steps: 8 }); await p.mouse.move(1420, 760, { steps: 14 }); await p.mouse.move(1260, 840, { steps: 14 }); await p.mouse.move(1400, 860, { steps: 10 });
  await p.mouse.move(900, 640, { steps: 10 }); await p.mouse.move(300, 646, { steps: 30 }); await p.waitForTimeout(500);
  await p.screenshot({ path: 'shots/live-2-ploughed.jpg', type: 'jpeg', quality: 80 });
  await p.mouse.move(160, 800, { steps: 12 }); await p.waitForTimeout(1200);
  await p.screenshot({ path: 'shots/live-3-lean.jpg', type: 'jpeg', quality: 80 });
  console.log(await p.evaluate(() => ({ cls: document.documentElement.className, tally: Snow.tally, fig: document.querySelector('.hero__fig').style.transform, canv: document.querySelectorAll('canvas').length })), errs.join(' | '));
  await b.close();
})();
