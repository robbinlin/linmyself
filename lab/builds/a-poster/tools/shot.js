// node tools/shot.js <name> <w> <h> <urlSuffix> [fullpage|y1,y2,...|#sel,.sel] [nojs] [touch]
const { chromium } = require('playwright');
(async () => {
  const [name, w, h, suffix = '', mode = '0', ...flags] = process.argv.slice(2);
  const b = await chromium.launch();
  const touch = flags.includes('touch');
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, javaScriptEnabled: !flags.includes('nojs'), hasTouch: touch, isMobile: touch, deviceScaleFactor: flags.includes('2x') ? 2 : 1, reducedMotion: flags.includes('rm') ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8801/' + suffix, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(+(process.env.WAIT || 900));
  if (mode === 'fullpage') {
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(1200);
    await p.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 70, fullPage: true });
  } else if (/^[#.]/.test(mode)) {
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await p.waitForTimeout(900);
    for (const sel of mode.split(',')) {
      await p.locator(sel).first().screenshot({ path: `shots/${name}-${sel.replace(/[^a-z0-9]/gi, '')}.jpg`, type: 'jpeg', quality: 80 });
    }
  } else {
    for (const y of mode.split(',')) {
      await p.evaluate(yy => window.scrollTo({ top: +yy, behavior: 'instant' }), y); await p.waitForTimeout(350);
      await p.screenshot({ path: `shots/${name}-${y}.jpg`, type: 'jpeg', quality: 82 });
    }
  }
  const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, H: document.documentElement.scrollHeight }));
  console.log(name, JSON.stringify(m), errs.slice(0, 5));
  await b.close();
})();
