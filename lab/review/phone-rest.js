const { chromium } = require('playwright');
const out = process.argv[2]; const U = 'http://127.0.0.1:8811/linmyself/';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  const m = await c.newPage();
  await m.goto(U, { waitUntil: 'networkidle' }); await m.waitForTimeout(4200);
  const go = async (sel, off, wait) => { await m.evaluate(([s, o]) => { const el = document.querySelector(s); scrollTo({ top: el.getBoundingClientRect().top + scrollY + o, behavior: 'instant' }); }, [sel, off]); await m.waitForTimeout(wait); };
  // approach in steps so the one-shots fire like for a visitor
  const H = await m.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await m.evaluate(yy => scrollTo({ top: yy, behavior: 'instant' }), y); await m.waitForTimeout(260); }
  await go('#life', -20, 5200); await m.screenshot({ path: out + '/mr-life.png' });
  await go('#contact', -20, 1500);
  const pill = await m.evaluate(() => { const els = [...document.querySelectorAll('#contact button, #contact [role=button]')]; const e = els.find(x => (x.textContent || '').includes('擦擦看')); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (pill) { await m.touchscreen.tap(pill.x, pill.y); await m.waitForTimeout(2600); }
  await m.screenshot({ path: out + '/mr-gold.png' });
  const ok = await m.evaluate(() => { const w = document.createTreeWalker(document.querySelector('#contact') || document.body, NodeFilter.SHOW_ELEMENT); let best = null; while (w.nextNode()) { const el = w.currentNode; if (!best && (el.textContent || '').includes('原來都在') && el.children.length <= 2) best = el; } if (!best) return false; scrollTo({ top: best.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); return true; });
  await m.waitForTimeout(4200); await m.screenshot({ path: out + '/mr-closing.png' });
  await go('#career', -20, 3600); await m.screenshot({ path: out + '/mr-career.png' });
  await go('#lab', -20, 3200); await m.screenshot({ path: out + '/mr-lab.png' });
  console.log('pill', !!pill, 'closing', ok);
  await b.close();
})();
