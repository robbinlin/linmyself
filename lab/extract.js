const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
  let out = '';
  for (const page of ['index.html', 'publications.html']) {
    await p.goto('http://127.0.0.1:8770/' + page, { waitUntil: 'load' });
    const d = await p.evaluate(() => {
      const secs = [...document.querySelectorAll('header.nav, main > section, main > div.band, main > div.wrap, footer')];
      return secs.map(s => ({ id: s.id || s.className, text: s.innerText.replace(/\n{2,}/g, '\n').trim(), links: [...s.querySelectorAll('a[href]')].map(a => a.innerText.trim().replace(/\s+/g, ' ').slice(0, 40) + ' -> ' + a.getAttribute('href')), imgs: [...s.querySelectorAll('img')].map(i => i.getAttribute('src') + ' | alt: ' + i.alt) }));
    });
    out += `\n\n################ ${page} ################\ntitle: ${await p.title()}\nmeta description: ${await p.evaluate(() => document.querySelector('meta[name=description]').content)}\n`;
    for (const s of d) out += `\n==== [${s.id}] ====\n${s.text}\n-- links:\n${s.links.join('\n')}\n-- images:\n${s.imgs.join('\n')}\n`;
  }
  fs.writeFileSync('/home/user/lab/CONTENT.md', out);
  console.log(out.length);
  await b.close();
})();
