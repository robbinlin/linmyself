// node tools/tracklive.js -> keyboard focus, index click, anchor, pill off, resize kill switch, rAF idle for the #teaching pin
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { let n = 0; const o = window.requestAnimationFrame; window.requestAnimationFrame = f => { n++; return o(f); }; window.__raf = () => { const v = n; n = 0; return v; }; });
  await p.goto('http://127.0.0.1:8801/?t=4000#teaching', { waitUntil: 'load' }); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => { const s = document.querySelector('#teaching'), r = s.getBoundingClientRect(); const cur = document.querySelector('.teach__idx [aria-current=true]'); const a = document.activeElement; const ar = a && a.getBoundingClientRect ? a.getBoundingClientRect() : null;
    return { pin: s.classList.contains('is-pin'), secTop: Math.round(r.top), H: Math.round(r.height), cur: cur ? cur.textContent : null, focus: a && a.className, fx: ar ? [Math.round(ar.left), Math.round(ar.right)] : null, y: Math.round(scrollY), sw: document.documentElement.scrollWidth }; });
  console.log('anchor #teaching', JSON.stringify(await st()));
  await p.screenshot({ path: 'shots/tl-anchor.jpg', type: 'jpeg', quality: 75 });
  // index click
  await p.click('.teach__idx button:nth-child(3)'); await p.waitForTimeout(1600); console.log('idx 3', JSON.stringify(await st()));
  await p.screenshot({ path: 'shots/tl-idx3.jpg', type: 'jpeg', quality: 75 });
  await p.evaluate(() => window.__raf()); await p.waitForTimeout(1000); console.log('raf idle/s', await p.evaluate(() => window.__raf()));
  // keyboard: focus each course link
  await p.evaluate(() => document.querySelector('.teach__idx button:last-child').focus());
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab');
  await p.waitForTimeout(700); console.log('shift-tabbed', JSON.stringify(await st()));
  await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(700); console.log('prev', JSON.stringify(await st()));
  await p.screenshot({ path: 'shots/tl-focus.jpg', type: 'jpeg', quality: 75 });
  // resize → kill → back
  await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(500); console.log('900w', JSON.stringify(await st()));
  const left = await p.evaluate(() => [...document.querySelectorAll('#teaching [style]')].filter(e => e.getAttribute('style').trim()).map(e => e.className + ':' + e.getAttribute('style')).slice(0, 5));
  console.log('leftover inline', JSON.stringify(left), await p.evaluate(() => document.querySelector('#teaching .sec__title').innerHTML));
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(500); console.log('1440 again', JSON.stringify(await st()));
  // pill off
  await p.click('.motion'); await p.waitForTimeout(400); console.log('pill off', JSON.stringify(await st()), await p.evaluate(() => document.documentElement.className));
  await p.evaluate(() => document.querySelector('#teaching').scrollIntoView()); await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/tl-off.jpg', type: 'jpeg', quality: 75 });
  console.log('errs', errs.slice(0, 6));
  await p.evaluate(() => { try { localStorage.removeItem('lyk-motion') } catch (e) {} });
  await b.close();
})();
