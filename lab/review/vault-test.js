// node vault-test.js <outDir> <baseUrl>   with KEY in the environment
const { chromium } = require('playwright');
const out = process.argv[2]; const U = process.argv[3] || 'http://127.0.0.1:8801/'; const KEY = process.env.KEY;
const live = /github\.io/.test(U); const cb = () => live ? '?cb=' + Date.now() : '';
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const hook = (p, tag, reqs) => { p.on('pageerror', e => errs.push(tag + ' pageerror ' + String(e).slice(0, 140))); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text().slice(0, 140)); }); p.on('request', r => { if (reqs && /vault\.bin/.test(r.url())) reqs.push(r.url().slice(-30)); }); };
  const state = p => p.evaluate(() => ({ tools: document.querySelectorAll('.tool').length, mine: !!document.querySelector('#mine'), hash: location.hash.slice(0, 8), stored: (() => { try { return !!localStorage.getItem('lyk-vault'); } catch (e) { return 'n/a'; } })(), y: Math.round(scrollY), cardTop: (() => { const c = document.querySelector('#mine'); return c ? Math.round(c.getBoundingClientRect().top) : null; })(), over: document.documentElement.scrollWidth - innerWidth, heroNum: document.querySelector('.facet[data-facet=tools] .facet__num').textContent, title: document.querySelector('#tools-h').innerText.replace(/\n/g, '') }));
  // 1) public visitor: nothing fetched, nothing shown
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await ctx.newPage(); let reqs = []; hook(p, 'public', reqs);
  await p.goto(U + cb(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(3500);
  R.public = Object.assign(await state(p), { vaultRequests: reqs.length }); await ctx.close();
  // 2) the private link, motion on
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); p = await ctx.newPage(); reqs = []; hook(p, 'unlock', reqs);
  await p.goto(U + cb() + '#k=' + KEY, { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(5200);
  R.unlock = Object.assign(await state(p), { vaultRequests: reqs.length, url: p.url().replace(KEY, 'KEY').slice(-40) });
  await p.screenshot({ path: out + '/unlock-desktop.png' });
  // 3) come back later without the link
  await p.goto(U + cb(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(4200);
  R.later = await state(p);
  const y = await p.evaluate(() => document.querySelector('.tool--radar').getBoundingClientRect().top + scrollY);
  await p.evaluate(yy => scrollTo({ top: yy - 300, behavior: 'instant' }), y); await p.waitForTimeout(1500);
  R.flatBefore = await p.evaluate(() => [...document.querySelectorAll('.tool')].map(t => t.classList.contains('is-flat')));
  for (let k = 0; k < 10; k++) { await p.mouse.wheel(0, 90); await p.waitForTimeout(40); }
  await p.waitForTimeout(1900);
  R.flatAfter = await p.evaluate(() => ({ flat: [...document.querySelectorAll('.tool')].map(t => t.classList.contains('is-flat')), blades: document.querySelectorAll('.tool__blade').length, tr: getComputedStyle(document.querySelector('#mine .tool__plate')).transform.slice(0, 40), img: [document.querySelector('#mine img').complete, document.querySelector('#mine img').naturalWidth] }));
  await p.screenshot({ path: out + '/later-desktop.png' });
  // 4) hide on this device
  await p.click('[data-vault-off]'); await p.waitForTimeout(300); R.hidden = await state(p);
  await p.goto(U + cb(), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(2500); R.afterHide = await state(p); await ctx.close();
  // 5) a wrong key: nothing shows, the key is forgotten, no error
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); hook(p, 'wrong');
  await p.goto(U + cb() + '#k=' + 'A'.repeat(43), { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(3000); R.wrong = await state(p); await ctx.close();
  // 6) still mode and reduced motion with the key
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); p = await ctx.newPage(); hook(p, 'reduced');
  await p.goto(U + cb() + '#k=' + KEY, { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(2500); R.reduced = await state(p); await ctx.close();
  // 7) phone
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p = await ctx.newPage(); hook(p, 'phone');
  await p.goto(U + (live ? '?still=1&cb=' + Date.now() : '?still=1') + '#k=' + KEY, { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(3000); R.phone = await state(p);
  await p.screenshot({ path: out + '/unlock-phone.png' });
  await p.evaluate(() => scrollBy(0, 560)); await p.waitForTimeout(700); await p.screenshot({ path: out + '/unlock-phone-2.png' });
  for (const w of [320, 768, 1024]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(500); R['over' + w] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); }
  await ctx.close();
  for (const k of Object.keys(R)) console.log(k, JSON.stringify(R[k]));
  console.log('errs', JSON.stringify(errs.slice(0, 8))); await b.close();
})();
