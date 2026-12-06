const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
 await p.goto('http://127.0.0.1:8801/?t=4000'); await p.waitForFunction('window.__ready===true'); await p.waitForTimeout(1200);
 await p.evaluate(() => scrollTo(0, document.querySelector('#teaching').getBoundingClientRect().top + scrollY + 2)); await p.waitForTimeout(400);
 await p.screenshot({ path: 'shots/w-0.jpg', type: 'jpeg', quality: 72 });
 console.log(await p.evaluate(() => [...document.querySelectorAll('.teach__idx button')].map(b => b.getAttribute('aria-current')).join(',')));
 for (const i of [3, 4]) { await p.click(`.teach__idx button:nth-child(${i + 1})`); await p.waitForTimeout(1500); await p.screenshot({ path: `shots/w-${i}.jpg`, type: 'jpeg', quality: 72 }); }
 await p.goto('http://127.0.0.1:8801/?still=1'); await p.waitForTimeout(800);
 await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'));
 for (const s of ['.course--realworld', '.course--methods']) { await p.locator(s).scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.locator(s + ' .course__count').screenshot({ path: `shots/w-st${s.slice(9)}.jpg`, type: 'jpeg', quality: 72 }); }
 execSync('cd shots && montage w-0.jpg w-3.jpg w-4.jpg w-strealworld.jpg w-stmethods.jpg -tile 3x -geometry 520x330+3+3 -background "#333" w-sheet.jpg');
 await b.close(); })();
