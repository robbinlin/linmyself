// Generates site/publications.html from /home/user/lab/CONTENT.md (papers copied verbatim).
const fs = require('fs');
const src = fs.readFileSync('/home/user/lab/CONTENT.md', 'utf8').split('\n');
const s = src.findIndex(l => l.trim() === '共 27 篇'); const e = src.findIndex((l, i) => i > s && l.startsWith('-- links:'));
const lines = src.slice(s + 1, e).map(l => l.trim()).filter(Boolean);
const years = []; let cur = null;
for (let i = 0; i < lines.length; i++) {
  if (/^20\d\d$/.test(lines[i])) { cur = { y: lines[i], papers: [] }; years.push(cur); continue; }
  const title = lines[i]; const meta = lines[++i]; const k = meta.indexOf('　');
  cur.papers.push({ title, authors: meta.slice(0, k), journal: meta.slice(k + 1) });
}
const total = years.reduce((a, y) => a + y.papers.length, 0);
if (total !== 27 || years.length !== 9) throw new Error('expected 27 papers in 9 years, got ' + total + '/' + years.length);
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// mark his own name inside the author list (tokens are verbatim; "PDYK Lin" is kept exactly as printed)
const mark = a => esc(a).split(/(, |， )/).map(tok => /^(YK Lin|PDYK Lin|林彥光)$/.test(tok) ? `<b class="me">${tok}</b>` : tok).join('');
const mix = (a, b, t) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
const ramp = i => { const t = i / 8; return t < .5 ? mix([255, 194, 26], [255, 164, 74], t * 2) : mix([255, 164, 74], [255, 132, 104], (t - .5) * 2); };
const groups = years.map((y, i) => `    <section class="yr" id="y${y.y}" data-year="${y.y}" style="--yc:${ramp(i)}" aria-labelledby="h${y.y}">
      <h2 class="yr__h" id="h${y.y}">${y.y}</h2>
      <ol class="yr__list">
${y.papers.map(p => `        <li class="pub" data-year="${y.y}"><p class="pub__t" lang="${/[一-鿿]/.test(p.title) ? 'zh-Hant' : 'en'}">${esc(p.title)}</p><p class="pub__a">${mark(p.authors)}</p><p class="pub__j">${esc(p.journal)}</p></li>`).join('\n')}
      </ol>
    </section>`).join('\n');
const grid = years.map((y, i) => `<li><a class="yb" href="#y${y.y}" data-year="${y.y}" style="--yc:${ramp(i)}"><span class="yb__y">${y.y}</span><span class="yb__d" aria-hidden="true">${'<i></i>'.repeat(y.papers.length)}</span></a></li>`).join('\n        ');
const V = '202612030900';
const html = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>林彥光的 27 篇代表著作｜2018 至 2026 年</title>
<meta name="description" content="林彥光 2018 至 2026 年在運動與健康領域的 27 篇代表著作，依年份排列，附作者與期刊。">
<meta property="og:type" content="website">
<meta property="og:title" content="林彥光的 27 篇代表著作｜2018 至 2026 年">
<meta property="og:description" content="林彥光 2018 至 2026 年在運動與健康領域的 27 篇代表著作，依年份排列，附作者與期刊。">
<meta property="og:image" content="img/portrait-snow.jpg">
<meta name="theme-color" content="#FFC21A">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>html{background:#FFC21A}</style>
<script>
(function(){var d=document.documentElement,s=location.search,off=null;
try{off=localStorage.getItem('yk-motion')}catch(e){}
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var still=/[?&]still=1/.test(s)||off==='off'||(rm&&off!=='on');
d.classList.add('js',still?'still':'anim');
window.__failsafe=setTimeout(function(){if(!window.__ready){d.classList.remove('anim');d.classList.add('still','failsafe');}},2500);
})();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@200..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css?v=${V}">
</head>
<body class="pubs">
<a class="skip" href="#main">跳到主要內容</a>

<header class="nav">
  <a class="nav__brand" href="index.html#top"><span class="sticker" aria-hidden="true">彥光</span><span class="nav__name">林彥光</span><span class="nav__role">資料科學家</span></a>
  <nav class="nav__links" aria-label="主選單">
    <a href="index.html#teaching">教學</a>
    <a href="index.html#tools">工具</a>
    <a href="index.html#research">研究</a>
    <a href="index.html#talks">演講</a>
    <a class="nav__mail" href="mailto:robbinlin@ntsu.edu.tw">來信</a>
  </nav>
</header>

<main id="main">
<section class="phead" id="top" aria-labelledby="ptitle">
  <div class="phead__in wrap">
    <p class="phead__n" aria-hidden="true"><b data-total>27</b></p>
    <div class="phead__text">
      <p class="phead__en" lang="en">Publications</p>
      <h1 id="ptitle">27 篇代表著作</h1>
      <p class="phead__lead">運動與健康領域，2018 至 2026 年，由新到舊。</p>
      <a class="btn btn--cream btn--back" href="index.html">回到首頁</a>
    </div>
  </div>
  <div class="seam seam--foot" data-snow="seam" aria-hidden="true"></div>
</section>

<section class="finder" aria-label="著作列表">
  <div class="finder__bar wrap">
    <form class="finder__search" role="search" onsubmit="return false">
      <label for="q">搜尋著作</label>
      <input id="q" type="search" name="q" autocomplete="off" spellcheck="false" placeholder="輸入關鍵字，例如 sarcopenia">
    </form>
    <ul class="finder__years" aria-label="依年份篩選">
        <li><a class="yb yb--all" href="#y2026" data-year="">全部</a></li>
        ${grid}
    </ul>
    <p class="finder__count" aria-live="polite">共 <b data-count>27</b> 篇</p>
  </div>
  <div class="finder__list wrap">
${groups}
    <p class="finder__empty" hidden>沒有符合的著作，換個關鍵字試試。</p>
    <p class="finder__aside" hidden aria-hidden="true"></p>
  </div>
</section>

<section class="sec contact contact--pubs" id="contact" aria-labelledby="h-contact">
  <div class="seam" data-snow="seam" aria-hidden="true"></div>
  <div class="contact__motto wrap">
    <h2 id="h-contact" class="motto"><span class="motto__l">熱愛資料科學，</span><span class="motto__l">不怕清資料<span class="nb">清到<span class="dirty">髒兮兮</span>。</span></span></h2>
    <p class="contact__actions">
      <a class="btn btn--big" href="mailto:robbinlin@ntsu.edu.tw">寄信給林彥光</a>
      <button class="btn btn--cream btn--big copy" type="button" data-copy="robbinlin@ntsu.edu.tw" hidden>複製信箱</button>
      <span class="contact__addr">robbinlin@ntsu.edu.tw</span>
    </p>
    <p class="contact__hi">歡迎與本實驗室聯繫</p>
  </div>
</section>
</main>

<footer class="foot">
  <a class="foot__brand" href="index.html#top"><span class="sticker" aria-hidden="true">彥光</span>林彥光</a>
  <nav class="foot__links" aria-label="頁尾選單">
    <a href="index.html#teaching">教學</a>
    <a href="index.html#tools">工具</a>
    <a href="index.html#research">研究</a>
    <a href="index.html#talks">演講</a>
    <a href="index.html#lab">實驗室</a>
    <a href="index.html#career">一路走來</a>
    <a href="index.html#life">講台之外</a>
  </nav>
  <p class="foot__c">© 2026 林彥光　資料科學家</p>
</footer>

<script src="vendor/gsap.min.js?v=3151"></script>
<script src="snow.js?v=${V}"></script>
<script src="main.js?v=${V}"></script>
</body>
</html>
`;
fs.writeFileSync(__dirname + '/../site/publications.html', html);
console.log('publications.html', html.length, 'bytes;', total, 'papers;', (html.match(/class="me"/g) || []).length, 'own-name marks');
