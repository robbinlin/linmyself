const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
    for (const page of ['', 'publications.html']) {
      const p = await (await b.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: process.argv[2] !== 'js' ? false : true })).newPage();
      await p.goto('http://127.0.0.1:8802/' + page + (process.argv[2] === 'js' ? '?still=1' : ''), { waitUntil: 'load' }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const cw = document.documentElement.clientWidth; const out = []; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.right > cw + 0.5 && r.width > 0) { let clipped = false, x = e.parentElement; while (x && x !== document.body) { const o = getComputedStyle(x).overflowX; if (o === 'hidden' || o === 'clip') { clipped = true; break; } x = x.parentElement; } if (!clipped) out.push((e.className || e.tagName) + ' r=' + Math.round(r.right)); } } return { sw: document.documentElement.scrollWidth, cw, out: out.slice(0, 8) }; });
      console.log(w, page || 'index', JSON.stringify(r));
      await p.close();
    }
  }
  await b.close();
})();
