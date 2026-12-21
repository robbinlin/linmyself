const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'https://scholar-signal-radar.lovable.app/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1256, height: 785 }, deviceScaleFactor: 2, locale: 'zh-TW' });
  const p = await ctx.newPage();
  await p.goto(U, { waitUntil: 'networkidle', timeout: 90000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  // close the "Edit with Lovable" badge the way a visitor would
  const d = p.getByRole('button', { name: 'Dismiss' });
  if (await d.count()) { await d.first().click().catch(() => {}); await p.waitForTimeout(600); }
  console.log('badge left:', await p.evaluate(() => [...document.querySelectorAll('a,div')].filter(e => /Edit with/.test(e.textContent || '') && e.children.length < 6 && e.getBoundingClientRect().width < 400 && e.getBoundingClientRect().width > 0).length));
  await p.screenshot({ path: out + '/plate@2x.png' });
  await b.close();
})();
