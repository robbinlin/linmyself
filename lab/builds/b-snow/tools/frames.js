// node tools/frames.js <w> <h> <prefix> [t list]  → shots/<prefix>-t<ms>.jpg for the hero intro frozen at each time
const { chromium } = require('playwright');
(async () => {
  const [w, h, prefix, list = '0,300,800,1300,2000,3000', extra = ''] = process.argv.slice(2);
  const b = await chromium.launch();
  const touch = +w < 900;
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: touch, isMobile: +w < 600 });
  for (const t of list.split(',')) {
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 300))); p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text().slice(0, 300)));
    await p.goto('http://127.0.0.1:8802/?t=' + t + extra, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForFunction(() => window.__ready === true, null, { timeout: 8000 }).catch(() => errs.push('never ready'));
    await p.waitForTimeout(350);
    await p.screenshot({ path: `shots/${prefix}-t${String(t).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 80 });
    console.log(prefix, t, await p.evaluate(() => document.documentElement.className), errs.join(' | '));
    await p.close();
  }
  await b.close();
})();
