// node tools/door.js -> #research: field hover/focus states + the 27 door (flood on index, landing on publications, back).
// Frames: shots/door-*.jpg + ONE sheet shots/door-sheet.jpg. Prints overlay/flag state after back navigation.
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8801/?t=4000#research', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(800);
  const files = []; const snap = async f => { await p.screenshot({ path: 'shots/' + f, type: 'jpeg', quality: 70 }); files.push(f); };
  await p.evaluate(() => document.querySelector('.fields').scrollIntoView()); await p.waitForTimeout(300);
  await p.hover('.field:nth-child(2) .field__zh'); await p.waitForTimeout(700); await snap('door-hover.jpg');
  await p.mouse.move(5, 450); await p.waitForTimeout(700); await snap('door-leave.jpg');
  await p.focus('.field:nth-child(4)'); await p.waitForTimeout(700); await snap('door-focus.jpg');
  await p.evaluate(() => document.activeElement.blur());
  await p.evaluate(() => document.querySelector('.door').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  await snap('door-0.jpg');
  await p.click('.door__num', { noWaitAfter: true });
  await p.waitForTimeout(150); await snap('door-150.jpg');
  await p.waitForTimeout(160); await snap('door-310.jpg');
  await p.waitForURL(/publications/);
  for (const t of [0, 200, 520]) { if (t) await p.waitForTimeout(t === 200 ? 200 : 320); await snap('door-pub-' + t + '.jpg'); }
  const pub = await p.evaluate(() => ({ cls: document.documentElement.className, tr: document.querySelector('[data-count]').style.transform }));
  await p.goBack(); await p.waitForTimeout(900);
  const back = await p.evaluate(() => ({ url: location.href, cls: document.documentElement.className, overlays: document.querySelectorAll('.pt,.flood,.flood__n').length }));
  await snap('door-back.jpg');
  execSync(`cd shots && montage ${files.join(' ')} -tile 3x -geometry 520x325+3+3 -background '#333' -quality 72 door-sheet.jpg`);
  console.log(JSON.stringify({ pub, back, errs: errs.slice(0, 6) }, null, 1)); await b.close();
})();
