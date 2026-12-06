# python3 tools/build_pubs.py  -> site/publications.html
# Every title / author line / journal is read from /home/user/lab/source/publications.html (never retyped).
import re, html, collections
SRC = '/home/user/lab/source/publications.html'
OUT = '/home/user/lab/builds/a-poster/site/publications.html'
V = '202612061111'
s = open(SRC, encoding='utf8').read()
groups = collections.OrderedDict()
for m in re.finditer(r'<h2 class="year-head[^"]*">(\d{4})</h2>\s*<ul[^>]*>(.*?)</ul>', s, re.S):
    year, body = m.group(1), m.group(2)
    items = re.findall(r'<p class="pub__title"( lang="[^"]+")?>(.*?)</p><p class="pub__src">(.*?)　<i>(.*?)</i></p>', body, re.S)
    groups[year] = items
total = sum(len(v) for v in groups.values())
assert total == 27, total
# warm (new) -> cool (old)
RAMP = ['#F4742B', '#F08A00', '#FFA51F', '#FFC21A', '#DCCB4C', '#A9C36E', '#84BE9A', '#6BB3CF', '#7AA5EE']
years = list(groups.keys())
assert len(years) == len(RAMP)
col = dict(zip(years, RAMP))
ME = {'YK Lin', '林彥光', 'PDYK Lin'}

def authors(a):
    sep = '， ' if '， ' in a else ', '
    out = []
    for tok in a.split(sep):
        out.append('<b class="me">%s</b>' % tok if tok in ME else tok)
    return sep.join(out)

yearnav = []
for y in years:
    cells = '<i></i>' * len(groups[y])
    yearnav.append('<a class="year" href="#y%s" data-year="%s" style="--yc:%s"><span class="year__cells" aria-hidden="true">%s</span><b class="year__label">%s</b></a>' % (y, y, col[y], cells, y))
sections = []
for y in years:
    lis = []
    for lang, title, auth, jour in groups[y]:
        assert any(t in ME for t in auth.split('， ' if '， ' in auth else ', ')), auth
        lis.append('        <li class="pub"><p class="pub__title"%s>%s</p><p class="pub__by">%s</p><p class="pub__src">%s</p></li>' % (lang, title, authors(auth), jour))
    sections.append('''    <section class="yr" id="y%s" data-year="%s" style="--yc:%s" aria-labelledby="h%s">
      <h2 class="yr__year" id="h%s">%s</h2>
      <ol class="pubs">
%s
      </ol>
    </section>''' % (y, y, col[y], y, y, y, '\n'.join(lis)))

page = '''<!doctype html>
<html lang="zh-Hant" class="page-pubs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>林彥光的 27 篇代表著作｜2018 至 2026 年</title>
<meta name="description" content="林彥光 2018 至 2026 年在運動與健康領域的 27 篇代表著作，依年份排列，附作者與期刊。">
<meta property="og:type" content="website">
<meta property="og:title" content="林彥光的 27 篇代表著作｜2018 至 2026 年">
<meta property="og:description" content="林彥光 2018 至 2026 年在運動與健康領域的 27 篇代表著作，依年份排列，附作者與期刊。">
<meta property="og:image" content="https://robbinlin.github.io/linmyself/img/portrait-snow.jpg">
<meta property="og:url" content="https://robbinlin.github.io/linmyself/publications.html">
<meta name="theme-color" content="#FFC21A">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>html{background:#FFC21A}</style>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@200..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css?v=%(V)s">
<script>
/* gate: .js always; .anim only when motion is allowed; 2.5 s failsafe drops every hidden-until-animated state */
(function(){var d=document.documentElement,c=d.classList,q=location.search,pref='',rm=false,pt='';
try{pref=localStorage.getItem('lyk-motion')||''}catch(e){}
try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
try{pt=sessionStorage.getItem('lyk-pt')||'';sessionStorage.removeItem('lyk-pt')}catch(e){}
var still=/[?&]still=1(&|$)/.test(q)||pref==='off'||(rm&&pref!=='on');
c.add('js');c.add(still?'still':'anim');if(pt&&!still)c.add('pt-in');if(pt==='27'&&!still)c.add('pt-27');
window.__motion=!still;window.__ready=false;
window.__failsafe=function(){c.remove('pt-in','pt-27');if(c.contains('anim')){c.remove('anim');c.add('still','failsafe');window.__motion=false}};
setTimeout(function(){if(!window.__ready)window.__failsafe()},2500);
})();
</script>
</head>
<body>
<a class="skip" href="#main">跳到主要內容</a>

<header class="nav">
  <a class="nav__brand" href="index.html#top"><span class="seal" aria-hidden="true">彥光</span><span class="nav__name">林彥光</span></a>
  <nav class="nav__links" aria-label="主選單">
    <a href="index.html#teaching">教學</a>
    <a href="index.html#tools">工具</a>
    <a href="index.html#research">研究</a>
    <a href="index.html#talks">演講</a>
    <a class="nav__mail" href="mailto:robbinlin@ntsu.edu.tw">來信</a>
  </nav>
</header>

<main id="main">
  <section class="phero" id="top" aria-labelledby="pubs-h">
    <div class="phero__top">
      <h1 class="phero__h" id="pubs-h"><span class="phero__n" data-count>%(total)d</span> <span class="phero__t">篇代表著作</span></h1>
      <div class="phero__side">
        <p class="phero__sub">運動與健康領域，2018 至 2026 年，由新到舊。</p>
        <a class="btn btn--line" href="index.html"><svg class="arr arr--back" viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H4M9 5l-5 5 5 5"/></svg>回到首頁</a>
      </div>
    </div>
    <form class="finder" role="search" hidden>
      <label class="vh" for="q">搜尋著作</label>
      <input id="q" name="q" type="search" placeholder="搜尋著作" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <button class="finder__clear" type="button" hidden>清掉</button>
    </form>
    <div class="yearbar">
      <a class="year year--all" href="#list" data-year=""><b class="year__label">全部</b></a>
      <nav class="years" aria-label="依年份">
        %(yearnav)s
      </nav>
    </div>
    <p class="finder__count" role="status" aria-live="polite">共 %(total)d 篇</p>
  </section>

  <div class="plist" id="list">
%(sections)s
    <p class="finder__empty" hidden>找不到。換個關鍵字試試。</p>
    <p class="finder__aside" hidden><span class="finder__aside-n"></span><button class="btn btn--line" type="button" data-reset>全部放回來</button></p>
  </div>
</main>

<footer class="sec sec--contact" id="contact">
  <p class="motto"><span class="motto__l">熱愛資料科學，</span><span class="motto__l">不怕清資料清到<em class="grubby" data-text="髒兮兮">髒兮兮</em>。</span></p>
  <div class="contact__row">
    <a class="btn btn--big" href="mailto:robbinlin@ntsu.edu.tw">寄信給林彥光<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg></a>
    <button class="btn btn--line btn--big copybtn" type="button" data-copy="robbinlin@ntsu.edu.tw" data-label="複製信箱" data-done="已複製"><span class="copybtn__text">複製信箱</span></button>
    <span class="contact__who">歡迎與本實驗室聯繫</span>
    <span class="copybtn__status" role="status" aria-live="polite"></span>
  </div>
  <div class="foot">
    <a class="foot__brand" href="index.html#top"><span class="seal" aria-hidden="true">彥光</span>林彥光</a>
    <nav aria-label="頁尾">
      <a href="index.html#teaching">教學</a><a href="index.html#tools">工具</a><a href="index.html#research">研究</a><a href="index.html#talks">演講</a><a href="index.html#lab">實驗室</a><a href="index.html#career">經歷</a><a href="index.html#life">講台之外</a>
    </nav>
    <span class="foot__copy">&copy; 2026 林彥光　資料科學家</span>
  </div>
</footer>

<button class="motion" type="button" aria-pressed="true" hidden><span class="motion__dot" aria-hidden="true"></span>動態 <b class="motion__state">開</b></button>

<script src="app.js?v=%(V)s" defer></script>
<script src="pubs.js?v=%(V)s" defer></script>
</body>
</html>
''' % dict(V=V, total=total, yearnav='\n        '.join(yearnav), sections='\n'.join(sections))
open(OUT, 'w', encoding='utf8').write(page)
print('wrote', OUT, len(page), 'papers', total, {y: len(v) for y, v in groups.items()})
