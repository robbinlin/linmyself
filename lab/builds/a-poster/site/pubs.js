/* 林彥光 — publications.html: the search is the headline, the big numeral is the live count,
   the 9 × 3 year grid is computed from the markup, state lives in the URL (?q=…&y=…). */
(function () {
  'use strict';
  var D = document, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var list = $('#list'); if (!list) return;
  var form = $('.finder'), input = $('#q'), clearBtn = $('.finder__clear'), countEl = $('[data-count]'), status = $('.finder__count'),
    empty = $('.finder__empty'), aside = $('.finder__aside'), asideN = $('.finder__aside-n'), yearsNav = $('.years'), allBtn = $('.year--all');
  var groups = $$('.yr', list).map(function (sec) {
    return { el: sec, year: sec.dataset.year, pubs: $$('.pub', sec).map(function (li) { var t = $('.pub__title', li); return { el: li, text: li.textContent.toLowerCase().replace(/\s+/g, ' '), on: true, timer: 0, title: t, raw: t ? t.textContent : '', marked: '' }; }) };
  });
  var total = groups.reduce(function (n, g) { return n + g.pubs.length; }, 0);
  var motion = function () { return !!window.__motion; };

  // the year grid shows the shape of the data: one cell per paper, counted here, never assumed
  var yearBtns = $$('.year[data-year]', yearsNav).map(function (a) {
    var g = groups.filter(function (x) { return x.year === a.dataset.year; })[0], cells = $('.year__cells', a);
    cells.textContent = ''; (g ? g.pubs : []).forEach(function () { cells.appendChild(D.createElement('i')); });
    a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', 'false'); a.setAttribute('aria-label', a.dataset.year + ' 年，' + (g ? g.pubs.length : 0) + ' 篇');
    return { el: a, year: a.dataset.year, cells: $$('i', cells) };
  });
  allBtn.setAttribute('role', 'button');
  form.hidden = false;

  var state = { q: '', y: '' }, shown = total, first = true;
  function read() { var p = new URLSearchParams(location.search); state.q = (p.get('q') || '').slice(0, 80); state.y = groups.some(function (g) { return g.year === p.get('y'); }) ? p.get('y') : ''; }
  function write() {
    var p = new URLSearchParams(location.search); state.q ? p.set('q', state.q) : p.delete('q'); state.y ? p.set('y', state.y) : p.delete('y');
    var s = p.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
  }
  function setOn(p, on, animate) {
    if (p.on === on) return; p.on = on; clearTimeout(p.timer);
    if (!animate) { p.el.hidden = !on; p.el.classList.remove('is-out'); return; }
    if (on) { p.el.hidden = false; p.el.classList.add('is-out'); p.el.getBoundingClientRect(); p.el.classList.remove('is-out'); }
    else { p.el.classList.add('is-out'); p.timer = setTimeout(function () { p.el.hidden = true; }, 300); }   // pushed aside, never covered
  }
  // the query inside a matching title sits on the yellow pill; built from text nodes, never parsed as HTML
  function mark(p, words) {
    if (!p.title) return;
    var key = words.join('\u0001'); if (key === p.marked) return; p.marked = key;
    var low = p.raw.toLowerCase(), hits = [], i, from, at;
    words.forEach(function (w) { from = 0; while ((at = low.indexOf(w, from)) > -1) { hits.push([at, at + w.length]); from = at + w.length; } });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    var merged = []; hits.forEach(function (h) { var l = merged[merged.length - 1]; if (l && h[0] <= l[1]) l[1] = Math.max(l[1], h[1]); else merged.push(h.slice()); });
    p.title.textContent = '';
    var pos = 0;
    merged.forEach(function (h) {
      if (h[0] > pos) p.title.appendChild(D.createTextNode(p.raw.slice(pos, h[0])));
      var m = D.createElement('mark'); m.textContent = p.raw.slice(h[0], h[1]); p.title.appendChild(m); pos = h[1];
    });
    if (pos < p.raw.length || !merged.length) p.title.appendChild(D.createTextNode(p.raw.slice(pos)));
  }
  function apply() {
    var words = state.q.toLowerCase().split(/\s+/).filter(Boolean), n = 0, animate = motion() && !first;
    groups.forEach(function (g) {
      var hits = 0, yb = yearBtns.filter(function (b) { return b.year === g.year; })[0];
      g.pubs.forEach(function (p, i) {
        var ok = (!state.y || state.y === g.year) && words.every(function (w) { return p.text.indexOf(w) > -1; });
        setOn(p, ok, animate); if (ok) hits++; mark(p, ok ? words : []); if (yb && yb.cells[i]) yb.cells[i].classList.toggle('is-out', !ok);
      });
      n += hits; clearTimeout(g.timer);
      if (hits || !animate) g.el.hidden = !hits; else g.timer = setTimeout(function () { g.el.hidden = true; }, 300);
    });
    yearBtns.forEach(function (b) { b.el.setAttribute('aria-pressed', state.y === b.year ? 'true' : 'false'); });
    allBtn.setAttribute('aria-pressed', !state.y && !state.q ? 'true' : 'false'); yearsNav.classList.toggle('has-pick', !!state.y);
    if (input.value !== state.q) input.value = state.q; clearBtn.hidden = !state.q;
    if (n !== shown || first) {
      countEl.textContent = n; status.textContent = n === total ? '共 ' + total + ' 篇' : '共 ' + n + ' 篇，' + total + ' 篇裡挑出來的';
      if (animate) { countEl.classList.remove('is-re'); countEl.getBoundingClientRect(); countEl.classList.add('is-re'); }
    }
    shown = n; empty.hidden = n !== 0; aside.hidden = n === total; asideN.textContent = '另外 ' + (total - n) + ' 篇先推到旁邊了。';
    first = false;
  }
  function set(patch) { if ('q' in patch) state.q = patch.q; if ('y' in patch) state.y = patch.y; write(); apply(); }

  input.addEventListener('input', function () { set({ q: input.value.trim() ? input.value : '' }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  clearBtn.addEventListener('click', function () { set({ q: '' }); input.focus(); });
  yearBtns.forEach(function (b) { b.el.addEventListener('click', function (e) { e.preventDefault(); set({ y: state.y === b.year ? '' : b.year }); }); });
  allBtn.addEventListener('click', function (e) { e.preventDefault(); set({ q: '', y: '' }); });
  $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { set({ q: '', y: '' }); }); });
  [allBtn].concat(yearBtns.map(function (b) { return b.el; })).forEach(function (el) { el.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); el.click(); } }); });
  D.addEventListener('keydown', function (e) {
    if (e.key === '/' && D.activeElement !== input && !e.metaKey && !e.ctrlKey) { e.preventDefault(); input.focus(); }
    if (e.key === 'Escape' && D.activeElement === input && state.q) set({ q: '' });
  });
  window.addEventListener('popstate', function () { read(); apply(); });
  read(); apply();
})();
