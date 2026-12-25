/* 林彥光 — BUILD A 「一鏟一面」 · app.js (no dependencies)
   1. shared: ready signal, 動態 開／關 pill, copy button, page change, #teaching numerals track
   2. hero: ONE Canvas-2D token layer (fixed 1/60 step, seeded) + the load choreography as a pure
      function of time, so ?t=<ms> freezes any frame. Debug: ?still=1, ?t=<ms>, window.__ready. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, C = R.classList;
  var qs = new URLSearchParams(location.search);
  var MOTION = !!window.__motion;
  var T_PARAM = qs.has('t') ? Math.max(0, +qs.get('t') || 0) : null;
  var FINE = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  var outBack = function (u) { u = clamp(u, 0, 1); var c = 1.9, k = u - 1; return 1 + (c + 1) * k * k * k + c * k * k; };
  var hero = null, track = null, aperture = null;
  /* after a pin changes the page height, land on the hash again (#life lands on its finished picture) */
  function jumpHash() {
    if (location.hash.length < 2) return;
    if (location.hash === '#life' && life && life.pinned && life.endY() != null) { window.scrollTo(0, Math.round(life.endY())); return; }
    var t = D.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView();
  }

  /* ───────── 動態 開／關 ───────── */
  function initPill() {
    var b = $('.motion'); if (!b) return;
    var paint = function () { b.setAttribute('aria-pressed', MOTION ? 'true' : 'false'); $('.motion__state', b).textContent = MOTION ? '開' : '關'; };
    b.hidden = false; paint();
    b.addEventListener('click', function () {
      try { localStorage.setItem('lyk-motion', MOTION ? 'off' : 'on'); } catch (e) {}
      if (MOTION) {                       // off: drop to the finished static composition, live
        MOTION = window.__motion = false; if (hero) { hero.destroy(); hero = null; } if (track) { track.destroy(); track = null; } if (aperture) { aperture.destroy(); aperture = null; } if (toolsOff) { toolsOff(); toolsOff = null; } if (life) { life.destroy(); life = null; } rubs.forEach(function (r) { r.destroy(); }); rubs = []; if (sourceOff) { sourceOff(); sourceOff = null; } if (careerOff) { careerOff(); careerOff = null; } if (talksOff) { talksOff(); talksOff = null; } if (labOff) { labOff(); labOff = null; }
        C.remove('anim', 'intro', 'engine', 'pt-in', 'pt-out'); C.add('still'); paint();
      } else {                            // on: start clean
        var had = qs.has('still'); qs.delete('still'); var q = qs.toString(); if (had) location.href = location.pathname + (q ? '?' + q : '') + location.hash; else location.reload();
      }
    });
  }

  /* ───────── 複製信箱 ───────── */
  function initCopy() {
    $$('.copybtn').forEach(function (btn) {
      var label = $('.copybtn__text', btn), status = $('.copybtn__status', btn.parentNode), timer;
      var done = function (ok) {
        label.textContent = ok ? btn.dataset.done : btn.dataset.copy; if (status) status.textContent = ok ? btn.dataset.done + '：' + btn.dataset.copy : btn.dataset.copy;
        clearTimeout(timer); timer = setTimeout(function () { label.textContent = btn.dataset.label; if (status) status.textContent = ''; }, 2600);
      };
      var legacy = function () {
        var ta = D.createElement('textarea'); ta.value = btn.dataset.copy; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0';
        D.body.appendChild(ta); ta.select(); var ok = false; try { ok = D.execCommand('copy'); } catch (e) {} ta.remove(); done(ok);
      };
      btn.addEventListener('click', function () {
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(btn.dataset.copy).then(function () { done(true); }, legacy); else legacy();
      });
    });
  }

  /* ───────── index ⇄ publications: one cream push ───────── */
  /* the giant 27 is a door: on index it floods the screen amber from the numeral (≤ 340 ms) carrying the same 27;
     on publications.html that 27 lands as the live count numeral (FLIP from the stored rect, 420 ms) while the amber is
     pushed off. Flags: sessionStorage lyk-pt='27' (read + removed by the <head> gate → html.pt-27) and lyk-27 (rect). */
  function land27() {
    var el = $('[data-count]'), r0 = null;
    try { r0 = JSON.parse(sessionStorage.getItem('lyk-27') || 'null'); sessionStorage.removeItem('lyk-27'); } catch (e) {}
    var done = function () { C.remove('pt-27', 'pt-out'); if (el) { el.style.transition = el.style.transform = el.style.transformOrigin = ''; } };
    if (!el || !r0) { C.remove('pt-in'); done(); return; }
    var r = el.getBoundingClientRect(), k = r0.h / (r.height || 1);
    el.style.transformOrigin = '0 0'; el.style.transition = 'none';
    el.style.transform = 'translate3d(' + (r0.x - r.left).toFixed(1) + 'px,' + (r0.y - r.top).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
    el.getBoundingClientRect(); C.remove('pt-in'); C.add('pt-out');
    el.style.transition = 'transform .42s cubic-bezier(.2,.9,.25,1.04)'; el.style.transform = '';
    setTimeout(done, 460);
  }
  function flood27(a) {
    var n = $('.door__num', a), r = n.getBoundingClientRect(), cs = getComputedStyle(n);
    var cx = r.left + r.width * .45, cy = r.top + r.height * .5, R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    var o = D.createElement('div'); o.className = 'flood'; o.setAttribute('aria-hidden', 'true'); o.style.clipPath = 'circle(0px at ' + cx + 'px ' + cy + 'px)';
    var c = D.createElement('span'); c.className = 'flood__n'; c.textContent = n.textContent;
    c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;font-size:' + cs.fontSize + ';letter-spacing:' + cs.letterSpacing;
    D.body.appendChild(o); D.body.appendChild(c);
    try { sessionStorage.setItem('lyk-pt', '27'); sessionStorage.setItem('lyk-27', JSON.stringify({ x: r.left, y: r.top, h: r.height })); } catch (err) {}
    o.getBoundingClientRect();
    o.style.transition = 'clip-path .34s cubic-bezier(.6,0,.3,1)'; o.style.clipPath = 'circle(' + Math.ceil(R + 20) + 'px at ' + cx + 'px ' + cy + 'px)';
    setTimeout(function () { location.href = a.href; }, 350);
  }
  function initPageChange() {
    if (C.contains('pt-27')) requestAnimationFrame(land27);
    else if (C.contains('pt-in')) requestAnimationFrame(function () { C.remove('pt-in'); C.add('pt-out'); setTimeout(function () { C.remove('pt-out'); }, 480); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { $$('.pt,.flood,.flood__n').forEach(function (n) { n.remove(); }); C.remove('pt-in', 'pt-out', 'pt-27'); } });
    D.addEventListener('click', function (e) {
      if (!MOTION || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href]') : null; if (!a || a.target) return;
      if (!/^(publications|index)\.html([?#]|$)/.test(a.getAttribute('href'))) return;
      e.preventDefault();
      if (a.hasAttribute('data-door') && $('.door__num', a)) { flood27(a); return; }
      var o = D.createElement('div'); o.className = 'pt'; D.body.appendChild(o);
      try { sessionStorage.setItem('lyk-pt', '1'); } catch (err) {}
      o.getBoundingClientRect(); o.classList.add('is-go');
      setTimeout(function () { location.href = a.href; }, 350);
    });
  }

  /* ═════════ hero: the engine and the first three seconds ═════════ */
  function Hero(stage) {
    var name = $('.hero__name', stage), chs = $$('.ch', name), figLean = $('.fig__lean', stage), bladeImg = $('.fig__blade', stage),
      bodyImg = $('.fig__body', stage), say = $('.hero__say', stage), chips = $$('.drift i', stage),
      reveal = $$('.hero__id,.hero__lead,.hero__cta,.facets', stage), facets = $$('.facet', stage);
    var cv = D.createElement('canvas'), ctx = cv.getContext('2d'), sweep = D.createElement('div'), plow = D.createElement('div');
    cv.className = 'hero__fx'; cv.setAttribute('aria-hidden', 'true'); sweep.className = 'sweep'; plow.className = 'plow';
    sweep.setAttribute('aria-hidden', 'true'); plow.setAttribute('aria-hidden', 'true');
    stage.insertBefore(cv, stage.firstChild); stage.appendChild(sweep); stage.appendChild(plow);

    var W = 0, VH = 0, dpr = 1, G = null, toks = [], sprites = {}, simT = 0, DT = 1 / 60, STEP = 1000 / 60;
    var END = 2900, T0 = 120, DUR = 1580;
    var introDone = false, frozen = T_PARAM !== null, speed = 1, startAt = 0, raf = 0, visible = true, dead = false, cleaned = false;
    var ptr = { x: 0, y: 0, in: false, px: 0, py: 0, vx: 0, vy: 0, moved: 0 }, cur = { px: 0, py: 0, lean: 0, plx: 0, ply: 0, pa: 0 }, leanT = 0;
    var zone = { l: 0, r: 0, t: 0, b: 0 };
    var FONT = '"Chiron GoRound TC","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';

    function box(el) { var l = 0, t = 0, e = el; while (e && e !== stage) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; } return { l: l, t: t, w: el.offsetWidth, h: el.offsetHeight }; }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

    /* chips are pre-rasterised once (after the font is in) and only blitted afterwards */
    function sprite(text, fs) {
      var key = text + '|' + fs; if (sprites[key]) return sprites[key];
      var c = D.createElement('canvas'), x = c.getContext('2d'); x.font = '800 ' + fs + 'px ' + FONT;
      var w = Math.ceil(x.measureText(text).width + fs * 1.24), h = Math.ceil(fs * 1.86), r = fs * .62;
      c.width = Math.ceil(w * dpr) + 2; c.height = Math.ceil(h * dpr) + 2; x.setTransform(dpr, 0, 0, dpr, 1, 1);
      x.fillStyle = '#FFFDF7'; x.beginPath();
      if (x.roundRect) x.roundRect(0, 0, w, h, r); else { x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); }
      x.fill(); x.fillStyle = '#14213D'; x.font = '800 ' + fs + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + fs * .04);
      return (sprites[key] = { c: c, w: w, h: h });
    }

    /* everything the choreography needs, measured from the resting CSS layout */
    function measure() {
      W = stage.clientWidth; VH = Math.min(stage.clientHeight, window.innerHeight || stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, W < 700 || !FINE ? 1.5 : 2);
      cv.style.height = VH + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(VH * dpr); sprites = {};
      var b = box(bladeImg), body = box(bodyImg), nb = box(name), bw = clamp(W * .046, 40, 76);
      var dock = { cx: b.l + b.w * .5, cy: b.t + b.h * .58, w: b.w * .97, h: b.h * .56, rot: -8 };
      var x0 = -bw, xm0 = Math.max(bw, Math.min(nb.l + nb.w + bw * .3, body.l - bw * .4, dock.cx - b.w * 1.6));
      var e0 = (xm0 - x0) / (dock.cx - x0), p0 = 1 - Math.sqrt(1 - e0), td = T0 + p0 * DUR, vd = Math.max(2 * (1 - p0) * (dock.cx - x0) / (DUR / 1000), W * 1.15);
      G = { bw: bw, dock: dock, x0: x0, xm0: xm0, td: td, vd: vd, tall: VH * 1.24,
        ch: chs.map(function (c) { var r = box(c); return { t: frontTime(r.l + r.w * .5) }; }),
        rv: reveal.map(box), blade: b };
      function frontTime(cx) { var f = cx - bw / 2; if (f <= xm0) { var e = clamp((f - x0) / (dock.cx - x0), 0, 1); return T0 + (1 - Math.sqrt(1 - e)) * DUR; } return td + (cx - (xm0 + bw / 2)) / vd * 1000; }
    }
    function bladeX(t) { var p = clamp((t - T0) / DUR, 0, 1); return G.x0 + (G.dock.cx - G.x0) * (1 - (1 - p) * (1 - p)); }
    function front(t) { if (t < T0) return -1e6; return t <= G.td ? bladeX(t) + G.bw / 2 : G.xm0 + G.bw / 2 + G.vd * (t - G.td) / 1000; }
    function frontV(t) { if (t < T0) return 0; if (t > G.td) return G.vd; var p = clamp((t - T0) / DUR, 0, 1); return 2 * (1 - p) * (G.dock.cx - G.x0) / (DUR / 1000); }

    /* the drift: seeded, low and to the right, never near his face; the 18 DOM chips are the ones that stay */
    function seed(withBank) {
      var rnd = rng(20261203), i, p; toks = []; simT = 0;
      var TXT = ['NA', '-1', '999', '#N/A', 'NULL', '?', 'NA', '-1', '999', '37822 37822'];
      chips.forEach(function (el) {
        var b = box(el), fs = parseFloat(getComputedStyle(el).fontSize) || 14, sp = sprite(el.textContent, Math.round(fs * 2) / 2);
        var a = parseFloat(el.style.getPropertyValue('--r')) * Math.PI / 180 || 0;
        if (b.t > VH + 20) return;
        toks.push({ keep: 1, on: 1, x: b.l, y: b.t, hx: b.l, hy: b.t, a: a, ha: a, vx: 0, vy: 0, va: 0, sp: sp, r: Math.max(sp.w, sp.h) * .42, h: rnd(), h2: rnd(), j: 0, d: rnd() * 140, hit: 0 });
      });
      zone = toks.reduce(function (z, p) { return { l: Math.min(z.l, p.hx - 190), r: Math.max(z.r, p.hx + 190), t: Math.min(z.t, p.hy - 170), b: Math.max(z.b, p.hy + 170) }; }, { l: 1e9, r: -1e9, t: 1e9, b: -1e9 });
      if (!withBank) { simT = END; toks.forEach(function (p) { p.j = 1; }); return; }
      var n = clamp(Math.round(W * VH / 8600), 56, 168), base = clamp(W * .0102, 11, 17), tries = 0;
      while (toks.length < n + chips.length && tries++ < 4000) {
        var u = Math.pow(rnd(), .72), x = W * (.2 + .84 * u), top = VH * (.985 - .40 * Math.pow(clamp((x / W - .2) / .8, 0, 1), 1.35)), y = top + rnd() * (VH + 26 - top);
        if (x > W + 30) continue;
        var fs2 = Math.round(base * [0.86, 1, 1, 1.28, 1.6][(rnd() * 5) | 0] * 2) / 2, sp2 = sprite(TXT[(rnd() * TXT.length) | 0], fs2);
        toks.push({ keep: 0, on: 1, x: x, y: y, a: (rnd() - .5) * .9, vx: 0, vy: 0, va: 0, sp: sp2, r: Math.max(sp2.w, sp2.h) * .4, h: rnd(), h2: rnd(), j: 0, d: rnd() * 160, hit: 0 });
      }
      for (i = 0; i < 26; i++) separate(.5, true);
    }
    function separate(k, all) {
      var n = toks.length, i, j, p, q, dx, dy, d2, min, d, push;
      for (i = 0; i < n; i++) { p = toks[i]; if (!p.on || p.keep) continue;
        for (j = i + 1; j < n; j++) { q = toks[j]; if (!q.on || q.keep) continue; if (!all && !p.j && !q.j) continue;
          dx = q.x - p.x; dy = q.y - p.y; min = (p.r + q.r) * .82; if (dx > min || dx < -min || dy > min || dy < -min) continue;
          d2 = dx * dx + dy * dy; if (d2 >= min * min || d2 < .0001) continue; d = Math.sqrt(d2); push = (min - d) / d * k * .5;
          p.x -= dx * push; p.y -= dy * push; q.x += dx * push; q.y += dy * push; } }
    }
    function step() {
      var t = simT, f = front(t), fv = frontV(t), n = toks.length, i, p, dx, dy, d, R2, live = 0;
      var px = cur.plx, py = cur.ply, pr = 44;
      for (i = 0; i < n; i++) { p = toks[i]; if (!p.on) continue;
        if (p.keep) {
          if (!p.j && f > p.x) { p.j = 1; p.vx += 220 + 300 * p.h; p.vy += (p.h2 - .5) * 300; p.va += (p.h - .5) * 10; }
          if (ptr.on) { dx = p.x - px; dy = p.y - py; R2 = pr + p.r; if (dx * dx + dy * dy < R2 * R2) { d = Math.sqrt(dx * dx + dy * dy) || 1; p.x = px + dx / d * R2; p.y = py + dy / d * R2; p.vx += ptr.vx * .55 + dx / d * 60; p.vy += ptr.vy * .55 + dy / d * 60; p.va += (p.h - .5) * 5; p.hit = t; } }
          var back = t - p.hit > 900 ? 1 : .06;     // self-righting: left alone, a chip slides home and stands straight
          p.vx += ((p.hx - p.x) * 46 * back - p.vx * (back === 1 ? 9.5 : 3.2)) * DT; p.vy += ((p.hy - p.y) * 46 * back - p.vy * (back === 1 ? 9.5 : 3.2)) * DT; p.va += ((p.ha - p.a) * 40 * back - p.va * (back === 1 ? 9 : 3)) * DT;
          if (Math.abs(p.vx) + Math.abs(p.vy) > 2 || Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > .6) live++;
        } else {
          if (p.x - p.r * .5 < f) {                  // the blade (or its bow wave) has reached this chip: it rides ahead
            if (!p.j) { p.j = 1; p.vy += (p.h2 - .5) * 460; p.va += (p.h - .5) * 18; }
            p.x = f + p.r * .5; if (p.vx < fv * (1.03 + .34 * p.h)) p.vx = fv * (1.03 + .34 * p.h);
          }
          p.vx *= .958; p.vy *= .9; p.va *= .965; live++;
        }
        p.x += p.vx * DT; p.y += p.vy * DT; p.a += p.va * DT;
        if (!p.keep && p.x - p.r > W + 60) p.on = 0;
      }
      if (t < END) separate(.6, false);
      simT += STEP; return live;
    }
    function draw(t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0, p, s, c, sn; i < toks.length; i++) { p = toks[i]; if (!p.on) continue;
        s = introDone && !frozen ? 1 : outBack((t - p.d) / 220); if (s <= 0) continue;
        c = Math.cos(p.a) * s * dpr; sn = Math.sin(p.a) * s * dpr; ctx.setTransform(c, sn, -sn, c, p.x * dpr, p.y * dpr);
        ctx.drawImage(p.sp.c, -p.sp.w / 2 - 1 / dpr, -p.sp.h / 2 - 1 / dpr, p.sp.c.width / dpr, p.sp.c.height / dpr); }
    }

    /* DOM side of the intro: a pure function of t (ms) */
    function pose(t) {
      var g = G, i, u, x = bladeX(t), m = clamp((x - g.xm0) / (g.dock.cx - g.xm0), 0, 1), hm = 1 - Math.pow(1 - m, 4), sm = smooth(m);
      var w = g.bw + (g.dock.w - g.bw) * sm, h = g.tall + (g.dock.h - g.tall) * hm, cy = VH / 2 + (g.dock.cy - VH / 2) * hm, o = 1 - smooth((t - 1640) / 190);
      sweep.style.visibility = t >= T0 - 20 && o > 0 ? 'visible' : 'hidden';
      sweep.style.width = w.toFixed(1) + 'px'; sweep.style.height = h.toFixed(1) + 'px'; sweep.style.opacity = o.toFixed(3);
      sweep.style.transform = 'translate3d(' + (x - w / 2).toFixed(1) + 'px,' + (cy - h / 2).toFixed(1) + 'px,0) rotate(' + (g.dock.rot * sm).toFixed(2) + 'deg)';
      sweep.style.setProperty('--rib', (1 - sm).toFixed(2)); sweep.style.borderRadius = (g.bw / 2 + (h * .3 - g.bw / 2) * sm).toFixed(1) + 'px';
      if (m > 0) sweep.classList.add('is-docked'); else sweep.classList.remove('is-docked');
      bladeImg.style.opacity = smooth((t - 1560) / 200).toFixed(3);
      for (i = 0; i < chs.length; i++) {                       // the name: whole and bold from 0 ms; each glyph rises and inflates as the blade passes behind it
        u = clamp((t - g.ch[i].t) / 480, 0, 1); var ob = u > 0 ? outBack(u) : 0;
        chs[i].style.transform = 'translate3d(0,' + (9 * (1 - ob)).toFixed(2) + '%,0) scale(' + (.88 + .12 * ob).toFixed(4) + ')';
        chs[i].style.fontVariationSettings = u > 0 && u < .62 ? '"wght" ' + Math.round(900 - 280 * Math.sin(Math.PI * u / .62)) : '';
      }
      var rv = front(t) - g.bw;                                   // copy and facets are uncovered by the blade's trailing edge
      for (i = 0; i < reveal.length; i++) { u = clamp((rv - g.rv[i].l) / g.rv[i].w, 0, 1); reveal[i].style.clipPath = u >= 1 ? 'none' : 'inset(-30% ' + ((1 - u) * 100).toFixed(2) + '% -30% -5%)'; }
      u = clamp((t - 1620) / 950, 0, 1);                          // 光 lights: one breath of warm light out of the glyph
      name.style.setProperty('--glow-o', (.6 * smooth(u * 2.2) + .4 * Math.sin(Math.PI * u)).toFixed(3));
      name.style.setProperty('--glow-s', (.55 + .45 * smooth(u * 2.4) + .42 * Math.sin(Math.PI * u)).toFixed(3));
      say.style.transform = 'rotate(-3deg) scale(' + outBack((t - 2400) / 420).toFixed(3) + ')';
      var k = t - 1680; rock = k > 0 ? -2.2 * Math.exp(-k / 210) * Math.cos(k / 95) : 0;     // he catches the shovel
    }
    var rock = 0;
    function applyLean() {
      figLean.style.transform = 'translate3d(' + (cur.px * 8 + cur.lean * 3.2).toFixed(2) + 'px,0,0) rotate(' + (cur.lean + rock).toFixed(3) + 'deg)';
      if (introDone) name.style.transform = 'perspective(1500px) translate3d(' + (-cur.px * 12 - cur.lean * 3).toFixed(2) + 'px,' + (-cur.py * 7).toFixed(2) + 'px,0) rotateY(' + (cur.px * 3 - cur.lean * .5).toFixed(3) + 'deg) rotateX(' + (-cur.py * 2.2).toFixed(3) + 'deg)';
    }
    function cleanup() {                                          // hand the hero back to the resting CSS composition
      if (cleaned) return; cleaned = true; introDone = true; C.remove('intro'); rock = 0;
      chs.forEach(function (c) { c.style.transform = ''; c.style.fontVariationSettings = ''; });
      reveal.forEach(function (e) { e.style.clipPath = ''; }); bladeImg.style.opacity = ''; say.style.transform = '';
      name.style.removeProperty('--glow-o'); name.style.removeProperty('--glow-s'); sweep.style.visibility = 'hidden';
      toks = toks.filter(function (p) { return p.keep; });
      try { sessionStorage.setItem('lyk-seen', '1'); } catch (e) {}
    }
    function advance(t) { var guard = 0; while (simT + STEP <= t && guard++ < 400) step(); }

    function frame(now) {
      raf = 0; if (dead) return;
      var live = 0;
      if (!introDone) {
        var t = Math.min((now - startAt) * speed, END); advance(t); pose(t); applyLean(); draw(t);
        if (t >= END) cleanup(); live = 1;
      } else {
        // pointer: figure leans toward the facet, the name counter-moves, the small blade follows and shoves
        var tx = FINE && ptr.in ? ptr.px : 0, ty = FINE && ptr.in ? ptr.py : 0;
        cur.px += (tx - cur.px) * .1; cur.py += (ty - cur.py) * .1; cur.lean += (leanT - cur.lean) * .12;
        if (FINE) { var ox = ptr.x + 26, oy = ptr.y + 30; cur.plx += (ox - cur.plx) * .28; cur.ply += (oy - cur.ply) * .28;
          var sp = Math.abs(ptr.vx) + Math.abs(ptr.vy); if (sp > 40) { var ta = Math.atan2(ptr.vy, ptr.vx) + Math.PI / 2, da = Math.atan2(Math.sin(ta - cur.pa), Math.cos(ta - cur.pa)); if (da > Math.PI / 2) da -= Math.PI; if (da < -Math.PI / 2) da += Math.PI; cur.pa += da * .16; }
          plow.style.transform = 'translate3d(' + cur.plx.toFixed(1) + 'px,' + cur.ply.toFixed(1) + 'px,0) rotate(' + cur.pa.toFixed(3) + 'rad)';
          ptr.vx *= .86; ptr.vy *= .86; }
        live = step(); applyLean(); draw(simT);
        if (Math.abs(tx - cur.px) + Math.abs(ty - cur.py) + Math.abs(leanT - cur.lean) > .002) live++;
        if (FINE && ptr.in && (Math.abs(ptr.x + 26 - cur.plx) + Math.abs(ptr.y + 30 - cur.ply) > .5 || Math.abs(ptr.vx) + Math.abs(ptr.vy) > 4)) live++;
      }
      if (live && visible && !D.hidden) raf = requestAnimationFrame(frame);       // settles by itself when idle
    }
    function kick() { if (!raf && !dead && !frozen && visible && !D.hidden) raf = requestAnimationFrame(frame); }

    function onMove(e) {
      if (e.pointerType === 'touch') return; var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now(), dt = Math.max(8, now - ptr.moved) / 1000;
      var inZone = introDone && x > zone.l && x < zone.r && y > zone.t && y < Math.min(zone.b, VH); ptr.on = inZone; if (ptr.in) { ptr.vx = clamp((x - ptr.x) / dt, -2400, 2400) * .5 + ptr.vx * .5; ptr.vy = clamp((y - ptr.y) / dt, -2400, 2400) * .5 + ptr.vy * .5; } else { cur.plx = x + 26; cur.ply = y + 30; }
      ptr.x = x; ptr.y = y; ptr.moved = now; ptr.in = true; ptr.px = clamp(x / W * 2 - 1, -1, 1); ptr.py = clamp(y / VH * 2 - 1, -1, 1);
      if (FINE) plow.classList.toggle('is-on', inZone); kick();
    }
    function onLeave() { ptr.in = false; ptr.on = false; plow.classList.remove('is-on'); kick(); }
    function onDown(e) {
      if (!introDone) { skip(); return; }
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;        // a tap = one push; scrolling is never blocked
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      toks.forEach(function (p) { var dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 170) { var k = (1 - d / 170) * 900; p.vx += dx / d * k + 260; p.vy += dy / d * k; p.va += (p.h - .5) * 12; p.hit = simT; } }); kick();
    }
    function skip() { if (introDone || frozen) return; advance(END); pose(END); cleanup(); applyLean(); draw(END); kick(); }
    function onKey(e) { if (!introDone && (e.key === 'Escape' || e.key === 'Tab' || e.key === 'Enter' || e.key === ' ')) skip(); }
    var rz = 0;
    function onResize() { clearTimeout(rz); rz = setTimeout(function () { if (dead) return; var w = stage.clientWidth; if (w === W && Math.abs(Math.min(stage.clientHeight, window.innerHeight) - VH) < 90) return; if (!introDone) skip(); measure(); seed(false); draw(END); kick(); }, 160); }
    function onVis() { if (!D.hidden) { if (!introDone) startAt = performance.now() - simT / speed; kick(); } }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }, { rootMargin: '80px' }) : null;

    function start() {
      measure(); C.add('engine');
      var doIntro = C.contains('intro');
      if (frozen) { seed(true); var t = Math.min(T_PARAM, END); advance(t); pose(t); applyLean(); draw(t); if (T_PARAM >= END) { cleanup(); draw(END); } return; }
      if (!doIntro) { seed(false); cleaned = true; introDone = true; draw(END); }
      else { seed(true); try { if (sessionStorage.getItem('lyk-seen')) speed = 3.6; } catch (e) {} pose(0); startAt = performance.now() + (C.contains('pt-out') ? 260 : 0); }
      stage.addEventListener('pointermove', onMove, { passive: true }); stage.addEventListener('pointerleave', onLeave, { passive: true });
      stage.addEventListener('pointerdown', onDown, { passive: true }); D.addEventListener('keydown', onKey); window.addEventListener('wheel', skip, { passive: true, once: true });
      window.addEventListener('resize', onResize, { passive: true }); D.addEventListener('visibilitychange', onVis); if (io) io.observe(stage);
      facets.forEach(function (f, i) {
        var on = function () { leanT = -(2.2 + .75 * (facets.length - 1 - i)); kick(); }, off = function () { leanT = 0; kick(); };
        f.addEventListener('pointerenter', on); f.addEventListener('pointerleave', off); f.addEventListener('focus', on); f.addEventListener('blur', off);
      });
      kick();
    }
    this.start = start;
    this.destroy = function () {
      dead = true; cancelAnimationFrame(raf); cleaned = false; cleanup(); if (io) io.disconnect();
      stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); stage.removeEventListener('pointerdown', onDown);
      D.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); D.removeEventListener('visibilitychange', onVis);
      figLean.style.transform = ''; name.style.transform = ''; cv.remove(); sweep.remove(); plow.remove();
    };
  }

  /* ───────── #teaching: the numerals track (pin 2) ─────────
     Sticky 100vh stage inside a taller section; ONE function render(p) of scroll progress, lightly smoothed.
     The amber blade leads the track: it pushes the heading's characters into a heap and off to the left, and the
     five numeral windows come in from where it cleared. The card of the numeral nearest the centre grows to full size.
     Kill switch: destroy() (pill off, viewport too small, any error) returns the static stacked rows. */
  function trackOK() { return MOTION && FINE && window.innerWidth >= 1024 && window.innerHeight >= 620; }
  function Track(sec) {
    var stage = $('.teach__stage', sec), title = $('.sec__title', sec), note = $('.sec__note', sec), list = $('.courses', sec),
      items = $$('.course', sec), links = $$('.course__link', sec), alive = true, raf = 0, cur = -1, last = -2, active = -2, G = null, lines = [], chars = [], btns = [];
    var P = items.map(function (it) { return { num: $('.course__count', it), n: $('.course__num', it), shot: $('.course__shot', it), text: $('.course__text', it), img: $('.course__shot img', it), svg: null }; });
    var NS = 'http://www.w3.org/2000/svg', uid = 0;
    var titleHTML = title.innerHTML;

    sec.classList.add('is-pin');
    $$('img', list).forEach(function (im) { im.loading = 'eager'; });   // the track moves sideways: no lazy pop-in
    title.setAttribute('aria-label', title.textContent);
    [].slice.call(title.childNodes).forEach(function (n) {          // heading → characters: the snow this blade pushes
      if (n.nodeType !== 3) return;
      var f = D.createDocumentFragment();
      Array.from(n.textContent).forEach(function (c) { if (!c.trim()) return; var i = D.createElement('i'); i.textContent = c; i.setAttribute('aria-hidden', 'true'); f.appendChild(i); chars.push(i); });
      title.replaceChild(f, n);
    });
    var blade = D.createElement('div'); blade.className = 'teach__blade'; blade.setAttribute('aria-hidden', 'true'); stage.appendChild(blade);
    var idx = D.createElement('nav'); idx.className = 'teach__idx'; idx.setAttribute('aria-label', '五門課');
    items.forEach(function (it, i) {
      var b = D.createElement('button'), n = $('.course__num', it).textContent, u = $('.course__unit', it).textContent, nm = $('.course__name', it).textContent.trim();
      b.type = 'button'; b.setAttribute('aria-label', n + ' ' + u + '　' + nm); b.innerHTML = n + '<small>' + u + '</small>';
      b.addEventListener('click', function () { go(i, true); }); idx.appendChild(b); btns.push(b);
    });
    stage.appendChild(idx);

    /* moving numeral windows: SVG text clipPath over the screenshot (background-clip:text stays for the static rows only).
       Geometry copies the static CSS: solid numeral in --c, the picture clipped to the same glyphs .028em up-left,
       cropped like background-position/size (--pos, --size). */
    function glyphs() {
      P.forEach(function (o, i) {
        if (o.svg) o.svg.remove();
        var el = o.n, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), w = el.offsetWidth, h = el.offsetHeight;
        var probe = D.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.appendChild(probe);
        var base = probe.offsetTop; probe.remove();
        var it = items[i], ic = getComputedStyle(it), pos = (ic.getPropertyValue('--pos') || '50% 0').trim().split(/\s+/), size = parseFloat(ic.getPropertyValue('--size')) || 100;
        var iw = w * size / 100, ih = iw * (o.img.getAttribute('height') / o.img.getAttribute('width')), ix = (w - iw) * parseFloat(pos[0]) / 100, iy = (h - ih) * parseFloat(pos[1] || 50) / 100;
        var id = 'tw' + (++uid), off = -.028 * fs, txt = el.getAttribute('data-n'), col = (ic.getPropertyValue('--c') || '#14213D').trim(), tint = (ic.getPropertyValue('--tint') || '').trim();
        var tAttr = 'x="0" y="' + base + '" font-size="' + fs + '" font-weight="900" letter-spacing="' + cs.letterSpacing + '" style="font-family:' + cs.fontFamily.replace(/"/g, "'") + ';font-variant-numeric:tabular-nums"';
        var svg = D.createElementNS(NS, 'svg'); svg.setAttribute('class', 'course__glyph'); svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.innerHTML = '<defs><clipPath id="' + id + '"><text ' + tAttr + ' transform="translate(' + off + ' ' + off + ')">' + txt + '</text></clipPath></defs>' +
          '<text ' + tAttr + ' fill="' + col + '">' + txt + '</text>' +
          '<g clip-path="url(#' + id + ')"><image href="' + o.img.src.replace(/&/g, '&amp;') + '" x="' + ix + '" y="' + iy + '" width="' + iw + '" height="' + ih + '" preserveAspectRatio="none"/>' +
          (tint ? '<rect width="' + w + '" height="' + h + '" fill="' + tint + '" style="mix-blend-mode:multiply"/>' : '') + '</g>';   // pale screenshot: warm tint inside the window only
        el.appendChild(svg); o.svg = svg;
      });
    }
    function measure() {
      var i, r, sr, rows = {}, order = [], hr = 0;
      glyphs();
      list.style.transform = blade.style.transform = note.style.transform = ''; chars.forEach(function (c) { c.style.transform = ''; });
      sr = stage.getBoundingClientRect(); var W = sr.width, VH = stage.clientHeight;
      chars.forEach(function (c, n) {
        r = c.getBoundingClientRect(); var k = Math.round(r.top / 8);
        if (!rows[k]) { rows[k] = []; order.push(k); }
        rows[k].push({ el: c, h: r.left - sr.left, w: r.width, s: n % 2 ? 1 : -1, a: 8 + (n * 37) % 15 }); hr = Math.max(hr, r.right - sr.left);
      });
      lines = order.map(function (k) { return rows[k]; });
      r = note.getBoundingClientRect(); lines.push([{ el: note, h: r.left - sr.left, w: r.width, s: 0, a: 0 }]);
      var B0 = Math.max(hr + W * .035, W * .44), c = items.map(function (it, n) { return it.offsetLeft + links[n].offsetWidth / 2; });
      var Xend = W / 2 - c[c.length - 1], S = clamp((B0 - Xend) / 1.55, VH * 1.5, VH * 2.5);
      sec.style.height = Math.round(VH + S) + 'px';
      G = { W: W, VH: VH, B0: B0, Xend: Xend, c: c, S: S }; last = -2;
    }
    function render(p) {
      if (p === last) return; last = p;
      var g = G, x = g.B0 + (g.Xend - g.B0) * p, i, j, L, it, right, nx, d, u, k = -1, best = .3, dx, f, sg, near = 1e9, kn = 0;
      list.style.transform = blade.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      for (i = 0; i < lines.length; i++) {                           // 1-D snowplough: pushed characters overlap into a heap
        L = lines[i]; right = x;
        for (j = L.length - 1; j >= 0; j--) {
          it = L[j]; nx = Math.min(it.h, right - it.w); d = it.h - nx; u = clamp(d / (it.w * .5), 0, 1);
          it.el.style.transform = d > .5 ? 'translate3d(' + (-d).toFixed(1) + 'px,' + (it.s * u * it.w * .05).toFixed(1) + 'px,0) rotate(' + (it.s * u * it.a).toFixed(2) + 'deg)' : '';
          right = d > .5 ? nx + it.w * .42 : nx;
        }
      }
      for (i = 0; i < P.length; i++) {
        dx = (x + g.c[i] - g.W / 2) / g.W; f = 1 - smooth((Math.abs(dx) - .1) / .3); sg = dx < 0 ? -1 : 1;
        if (Math.abs(dx) < best) { best = Math.abs(dx); k = i; }
        if (Math.abs(dx) < near) { near = Math.abs(dx); kn = i; }
        P[i].shot.style.transform = 'scale(' + (.6 + .5 * f).toFixed(3) + ') rotate(' + ((1 - f) * -3.5 * sg).toFixed(2) + 'deg)';
        P[i].text.style.transform = 'translate3d(0,' + ((1 - f) * 22).toFixed(1) + 'px,0)'; P[i].text.style.opacity = (.22 + .78 * f).toFixed(3);
        P[i].num.style.transform = 'translate3d(' + (-dx * g.W * .045).toFixed(1) + 'px,0,0)';
      }
      if (k < 0) k = kn;                                              // before the first panel reaches the centre: the nearest one (12 章 at the start)
      if (k !== active) { active = k; btns.forEach(function (b, n) { b.setAttribute('aria-current', n === k ? 'true' : 'false'); }); }
    }
    function target() { return clamp((-sec.getBoundingClientRect().top / G.S - .03) / .94, 0, 1); }
    function tick() {
      raf = 0; if (!alive) return;
      cur = target(); render(cur);                                    // a pure function of scroll: instant jumps are exact
    }
    function kick() { if (alive && !raf) raf = requestAnimationFrame(tick); }
    function go(i, smoothly) {
      var p = (G.B0 - (G.W / 2 - G.c[i])) / (G.B0 - G.Xend), y = sec.getBoundingClientRect().top + window.pageYOffset + (clamp(p, 0, 1) * .94 + .03) * G.S;
      window.scrollTo({ top: Math.round(y), behavior: smoothly ? 'smooth' : 'auto' });
    }
    function onFocus(e) { var i = links.indexOf(e.currentTarget); if (i > -1 && e.currentTarget.matches(':focus-visible')) go(i, false); }
    function onStageScroll() { if (stage.scrollLeft || stage.scrollTop) stage.scrollLeft = stage.scrollTop = 0; }
    function relayout() { if (!alive) return; measure(); cur = -1; kick(); }

    links.forEach(function (a) { a.addEventListener('focus', onFocus); });
    stage.addEventListener('scroll', onStageScroll);
    window.addEventListener('scroll', kick, { passive: true });
    measure(); cur = target(); render(cur);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(relayout);

    return {
      relayout: relayout,
      destroy: function () {
        alive = false; if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('scroll', kick); stage.removeEventListener('scroll', onStageScroll);
        links.forEach(function (a) { a.removeEventListener('focus', onFocus); });
        if (blade.parentNode) stage.removeChild(blade); if (idx.parentNode) stage.removeChild(idx);
        title.innerHTML = titleHTML; title.removeAttribute('aria-label');
        list.style.transform = note.style.transform = ''; sec.style.height = '';
        P.forEach(function (o) { o.shot.style.transform = o.text.style.transform = o.text.style.opacity = o.num.style.transform = ''; if (o.svg) { o.svg.remove(); o.svg = null; } });
        sec.classList.remove('is-pin');
      }
    };
  }
  function initTrack() {
    var sec = $('#teaching'); if (!sec || !$('.teach__stage', sec)) return;
    var sync = function () {
      try {
        if (trackOK()) { if (track) track.relayout(); else track = Track(sec); }
        else if (track) { track.destroy(); track = null; }
      } catch (e) { if (window.console) console.warn(e); if (track) { try { track.destroy(); } catch (e2) {} track = null; } sec.classList.remove('is-pin'); sec.style.height = ''; }
    };
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sync, 120); });
    var had = !!track; sync();
    if (!had && track) jumpHash();   // the pin changed the page height
  }

  /* ───────── pin 1: 光 is an aperture ─────────
     .photo becomes a tall wrapper (100vh + 120vh) holding a sticky 100vh stage: the still, un-zoomed photo (object-fit
     cover, positioned in px so his whole face is in frame) under ONE 2D canvas that fills shovel yellow and
     destination-outs a 光 glyph (≈45vh tall). render(p) is a pure function of scroll progress: the glyph scales about
     the fattest ink point nearest its centre (distance transform of the rasterised glyph), pinned to the yellow
     shovel blade in the photo, until the ink swallows the viewport at p≈.85; after that nothing is drawn.
     The glyph is drawn at its true font size every frame (never a scaled bitmap), so the edge stays crisp.
     The six-word line stays outside the stage. Same gate as the track: motion + fine pointer + ≥1024 wide. */
  var SRC = { w: 1500, h: 2000, hat: 640, foot: 1520, mid: 1080, face: [840, 640, 1040, 960], blade: [1150, 1440] };
  function Aperture(wrap) {
    var fig = $('.photo', wrap), img = $('img', fig), stage = D.createElement('div'), cv = D.createElement('canvas'), ctx = cv.getContext('2d');
    var alive = true, raf = 0, last = -1, G = null, PV = null;
    var FONT = '"Chiron GoRound TC","PingFang TC","Noto Sans TC",sans-serif', GL = '光', RF = 400;
    stage.className = 'ap__stage'; cv.className = 'ap__cv'; cv.setAttribute('aria-hidden', 'true');
    img.loading = 'eager'; fig.insertBefore(stage, img); stage.appendChild(img); stage.appendChild(cv);
    wrap.classList.add('is-ap');

    /* rasterise 光 once (after the font is in): ink box + the pivot = max inscribed radius, nearest the ink centre */
    function pivot() {
      var N = 600, c = D.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = N;
      x.font = '900 ' + RF + 'px ' + FONT; x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.fillText(GL, 100, 460);
      var a = x.getImageData(0, 0, N, N).data, d = new Float32Array(N * N), i, X, Y, l = N, t = N, r = 0, b = 0, BIG = 1e6;
      for (i = 0; i < N * N; i++) { if (a[i * 4 + 3] > 127) { d[i] = BIG; X = i % N; Y = (i / N) | 0; if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; if (Y > b) b = Y; } else d[i] = 0; }
      for (Y = 1; Y < N - 1; Y++) for (X = 1; X < N - 1; X++) { i = Y * N + X; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - N] + 1, d[i - N - 1] + 1.414, d[i - N + 1] + 1.414); }
      for (Y = N - 2; Y > 0; Y--) for (X = N - 2; X > 0; X--) { i = Y * N + X; if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + N] + 1, d[i + N + 1] + 1.414, d[i + N - 1] + 1.414); }
      var mx = 0; for (i = 0; i < N * N; i++) if (d[i] > mx) mx = d[i];
      var cx = (l + r) / 2, cy = (t + b) / 2, best = 1e9, px = cx, py = cy, rad = mx;
      for (i = 0; i < N * N; i++) if (d[i] >= mx * .82) { X = i % N; Y = (i / N) | 0; var e = (X - cx) * (X - cx) + (Y - cy) * (Y - cy); if (e < best) { best = e; px = X; py = Y; rad = d[i]; } }
      // all in units of the RF-px font, relative to the fillText origin (100, 460)
      return { px: px - 100, py: py - 460, r: rad - 1.5, l: l - 100, t: t - 460, w: r - l, h: b - t };
    }
    function measure() {
      var W = stage.clientWidth, VH = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      fig.style.height = Math.round(VH * 2.2) + 'px';
      cv.width = Math.round(W * dpr); cv.height = Math.round(VH * dpr);
      var k = Math.max(W / SRC.w, VH / SRC.h), iw = SRC.w * k, ih = SRC.h * k;
      var oy = clamp(Math.max(VH / 2 - SRC.mid * k, Math.min(0, 34 - SRC.hat * k)), VH - ih, 0);     // whole face first, then the shovel
      var ox = clamp(W / 2 - 960 * k, W - iw, 0);
      img.style.objectPosition = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
      var face = { l: ox + SRC.face[0] * k, t: oy + SRC.face[1] * k, r: ox + SRC.face[2] * k, b: oy + SRC.face[3] * k };
      var s0 = VH * .45 / PV.h;                                   // ink box ≈ 45vh tall at rest
      var T = { x: ox + SRC.blade[0] * k, y: oy + SRC.blade[1] * k };   // the pivot sits on the yellow blade
      var gl = function (tx, ty) { return { l: tx + (PV.l - PV.px) * s0, t: ty + (PV.t - PV.py) * s0, r: tx + (PV.l + PV.w - PV.px) * s0, b: ty + (PV.t + PV.h - PV.py) * s0 }; };
      var g = gl(T.x, T.y), m = 28;                               // keep the window on screen and off his face
      if (g.r > W - m) T.x -= g.r - (W - m); if (g.b > VH - m) T.y -= g.b - (VH - m); if (g.t < 90) T.y += 90 - g.t;
      g = gl(T.x, T.y); if (g.t < face.b && g.b > face.t && g.l < face.r && g.r > face.l) T.x += face.r + 12 - g.l;
      var far = 0; [[0, 0], [W, 0], [0, VH], [W, VH]].forEach(function (c) { far = Math.max(far, Math.hypot(c[0] - T.x, c[1] - T.y)); });
      G = { W: W, VH: VH, dpr: dpr, s0: s0, T: T, sMax: far / (PV.r * s0) * 1.13 }; last = -1;   // 1.13: even the .9 safety disc passes the far corner
    }
    function render(p) {
      if (p === last) return; last = p;
      var g = G, u = clamp(p / .85, 0, 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (u >= 1) { cv.style.visibility = 'hidden'; return; }
      cv.style.visibility = '';
      var e = u * u * (3 - 2 * u), s = g.s0 * Math.exp(Math.log(g.sMax) * e), fs = RF * s;
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#FFC21A'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
      /* browsers clamp a font size at about 10 000 px (the glyph then lands off-screen and the stage goes solid yellow),
         so the size is split: the font never exceeds 2048 px and the rest is a canvas scale (still vector, still crisp) */
      var F = fs * g.dpr, base = Math.min(F, 2048), k = F / base;
      ctx.setTransform(k, 0, 0, k, (g.T.x - PV.px * s) * g.dpr, (g.T.y - PV.py * s) * g.dpr);
      ctx.font = '900 ' + base.toFixed(2) + 'px ' + FONT; ctx.textBaseline = 'alphabetic';
      ctx.fillText(GL, 0, 0);
      /* safety net: the disc inscribed in the ink at the pivot. Inside the glyph it changes nothing; if an engine ever
         fails to draw the giant glyph, the window still opens steadily and ends on the whole photo. */
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath(); ctx.arc(g.T.x * g.dpr, g.T.y * g.dpr, PV.r * s * g.dpr * .9, 0, 6.2832); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    function target() { var r = fig.getBoundingClientRect(); return clamp(-r.top / (r.height - G.VH), 0, 1); }
    function tick() { raf = 0; if (alive) render(target()); }
    function kick() { if (alive && !raf) raf = requestAnimationFrame(tick); }
    function relayout() { if (!alive) return; measure(); render(target()); }
    PV = pivot(); measure(); render(target());
    window.addEventListener('scroll', kick, { passive: true });
    return {
      relayout: relayout,
      destroy: function () {
        alive = false; if (raf) cancelAnimationFrame(raf); window.removeEventListener('scroll', kick);
        fig.insertBefore(img, stage); stage.remove(); img.style.objectPosition = ''; fig.style.height = ''; wrap.classList.remove('is-ap');
      }
    };
  }
  function initAperture() {
    var wrap = $('.hero__photo'); if (!wrap || !$('.photo img', wrap)) return Promise.resolve();
    var fontsIn = D.fonts && D.fonts.load ? D.fonts.load('900 100px "Chiron GoRound TC"', '光') : Promise.resolve();
    return Promise.race([fontsIn, new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {}).then(function () {
      var sync = function () {
        try {
          if (trackOK()) { if (aperture) aperture.relayout(); else aperture = Aperture(wrap); }
          else if (aperture) { aperture.destroy(); aperture = null; }
        } catch (e) { if (window.console) console.warn(e); if (aperture) { try { aperture.destroy(); } catch (e2) {} aperture = null; } wrap.classList.remove('is-ap'); }
      };
      var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sync, 140); });
      sync();
      if (aperture) jumpHash();   // the pin changed the page height
    });
  }

  /* ───────── #research: a direction pushes the other three aside (hover / focus / tap) ───────── */
  function initFields() {
    var box = $('.fields'); if (!box) return;
    var fs = $$('.field', box), on = null, hov = null;
    var set = function () { var a = hov || on; box.classList.toggle('is-pick', !!a && MOTION); fs.forEach(function (f) { f.classList.toggle('is-on', f === a); }); };
    fs.forEach(function (f) {
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hov = f; set(); } });
      f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hov = null; set(); } });
      f.addEventListener('focus', function () { on = f; set(); });                      // tap focuses (tabindex=0)
      f.addEventListener('blur', function () { if (on === f) on = null; set(); });
    });
  }

  /* ───────── #tools: each slab lies flat until it scrolls in, then a small amber blade slides under its foot and
     tips it upright (3D, slight overshoot). One-shot per slab, queued 140 ms apart; separate things, no line
     between them. Only slabs still below the fold are laid flat, so reloads / jumps never hide anything. */
  function initTools() {
    var tools = $$('.tool'); if (!tools.length || !MOTION || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    var next = 0, P = 'perspective(1100px) rotateX(';
    function play(t) {
      if (!t.classList.contains('is-flat')) return;
      var now = performance.now(), delay = Math.max(0, next - now); next = Math.max(now, next) + 140;
      var plate = $('.tool__plate', t), tilt = (getComputedStyle(t).getPropertyValue('--tilt') || '0deg').trim();
      var b = D.createElement('span'); b.className = 'tool__blade'; b.setAttribute('aria-hidden', 'true');
      var pl = plate.offsetLeft, pw = plate.offsetWidth, foot = plate.offsetTop + plate.offsetHeight;
      b.style.left = pl + 'px'; b.style.top = (foot - 14) + 'px'; t.appendChild(b);
      b.animate([{ transform: 'translate3d(-140px,0,0) scaleX(1)' }, { transform: 'translate3d(' + (pw * .42) + 'px,0,0) scaleX(1)', offset: .45 },
        { transform: 'translate3d(' + (pw * .5) + 'px,0,0) scaleX(1)', offset: .6 }, { transform: 'translate3d(' + (pw + 60) + 'px,0,0) scaleX(0)' }],
        { duration: 760, delay: delay, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).onfinish = function () { b.remove(); };
      t.classList.remove('is-flat');
      plate.animate([{ transform: P + '86deg) rotate(' + tilt + ')', easing: 'cubic-bezier(.35,0,.35,1)' }, { transform: P + '86deg) rotate(' + tilt + ')', offset: .28, easing: 'cubic-bezier(.3,.1,.4,1)' },
        { transform: P + '-10deg) rotate(' + tilt + ')', offset: .74, easing: 'cubic-bezier(.4,0,.5,1)' }, { transform: P + '3deg) rotate(' + tilt + ')', offset: .88 }, { transform: P + '0deg) rotate(' + tilt + ')' }],
        { duration: 900, delay: delay, fill: 'backwards' });
    }
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }); }, { rootMargin: '0px 0px -18% 0px', threshold: .2 });
    tools.forEach(function (t) { if (t.getBoundingClientRect().top > window.innerHeight * .82) { t.classList.add('is-flat'); io.observe(t); } });
    toolsOff = function () { io.disconnect(); tools.forEach(function (t) { t.classList.remove('is-flat'); }); $$('.tool__blade').forEach(function (b) { b.remove(); }); };
  }
  var toolsOff = null;

  /* ───────── #life: the watercolour paints itself (pin 3 on desktop, a 3.5 s one-shot elsewhere) ─────────
     The way someone would paint it, from layers made offline out of the real picture (tools/paint_layers.py):
       pencil   an under-drawing of the main shapes; every line grows from one end, big shapes first
       wash 1   flat, pale, simplified colour areas, a little off the lines, blooming from seed points with a wet edge
       wash 2   the deeper glazes inside them
       picture  the darker paint settles in the same order (`darken` first, then the real image), the two faces last
     Each layer is uncovered through its own time map (life-wc-time.webp, 640×720: top half R/G/B = pencil / wash 1 /
     wash 2, bottom half = picture; value = the moment the pixel is reached), so render(p) is a pure function of
     progress. ONE canvas lies over the picture inside its figure (no text there); once the real image is fully painted
     the canvas is hidden, so the end state IS the <img>. Pin: the .life block becomes a sticky stage over 150vh;
     otherwise IntersectionObserver plays it once, with a small 再畫一次 button. Layers not loaded yet → nothing is covered. */
  var life = null, V = '202612251051';
  function Paint(sec, pinned) {
    var fig = $('.life__main', sec), img = $('img', fig), box = $('.life', sec);
    var cv = D.createElement('canvas'), ctx = cv.getContext('2d'), mk = D.createElement('canvas'), mx = mk.getContext('2d'), sc = D.createElement('canvas'), sx = sc.getContext('2d');
    var MW = 640, MH = 360, T = null, md = null, rim = [], Lr = {}, Src = null, alive = true, last = -1, raf = 0, G = null, pin = null, run = null, btn = null, io = null, playing = false, waiting = false;
    var PH = [[0, .27], [.18, .45], [.33, .6], [.48, .9]], PAPER = '#FBFAF4', lut = new Uint8Array(256);   // pencil, wash 1, wash 2, picture; then .90 → .94 hand-over to the <img>, .94 → 1 the finished picture is held
    cv.className = 'life__cv'; cv.setAttribute('aria-hidden', 'true'); cv.style.visibility = 'hidden'; fig.appendChild(cv);
    mk.width = MW; mk.height = MH; img.loading = 'eager';

    function size() {
      var w = fig.clientWidth, h = fig.clientHeight, d = Math.min(window.devicePixelRatio || 1, FINE ? 2 : 1.5), cw = Math.min(1600, Math.round(w * d));
      cv.width = sc.width = cw; cv.height = sc.height = Math.max(1, Math.round(cw * h / w)); last = -1;
      if (Src) ['pen', 'w1', 'w2', 'photo'].forEach(function (k, i) {          // every layer once at canvas size: the passes are plain blits
        var c = Lr[k] || (Lr[k] = D.createElement('canvas')), x = c.getContext('2d'); c.width = cv.width; c.height = cv.height;
        x.imageSmoothingQuality = 'high'; x.drawImage(Src[i], 0, 0, c.width, c.height);
        if (!i && c.width < 960) x.drawImage(Src[i], 0, 0, c.width, c.height);      // small screens: the thinned pencil gets a second coat
      });
    }
    /* a mask: alpha = f(moment) from time map k, written into a 640×360 canvas (d = which pixels carry it) */
    function mask(k, f, d) {
      var a = d.data, t = T[k], n = t.length, i, any = 0;
      for (i = 0; i < 256; i++) any |= (lut[i] = f(i / 255) * 255 + .5);
      if (!any) return false;
      for (i = 0; i < n; i++) a[i * 4 + 3] = lut[t[i]];
      mx.putImageData(d, 0, 0); return true;
    }
    /* one pass: the layer (already at canvas size) drawn through the stretched mask */
    function pass(k, f, src, op) {
      if (!mask(k, f, md)) return;
      sx.globalCompositeOperation = 'copy'; sx.drawImage(mk, 0, 0, cv.width, cv.height);
      sx.globalCompositeOperation = 'source-in'; sx.drawImage(src, 0, 0);
      ctx.globalCompositeOperation = op; ctx.drawImage(sc, 0, 0);
    }
    function whole(src, op) { ctx.globalCompositeOperation = op; ctx.drawImage(src, 0, 0); }
    function wash(k, u, src) {
      if (u <= 0) return; if (u >= 1) { whole(src, 'multiply'); return; }
      var s = u * 1.056;
      pass(k, function (t) { return clamp((s - t) / .016, 0, 1); }, src, 'multiply');                      // the wash behind an irregular front
      /* wet edge: pigment gathers just behind the front, then evens out. A soft band, so the low-res wash colours
         kept in rim[k] are enough: one stretched draw, no scratch canvas */
      if (mask(k, function (t) { var x = (s - t) / .05; return x <= 0 ? 0 : x < .25 ? x * 2 : clamp((1 - x) / .75, 0, 1) * .5; }, rim[k])) { ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(mk, 0, 0, cv.width, cv.height); }
    }
    function render(p) {
      if (!T || p === last) return; last = p;
      var u = PH.map(function (r) { return clamp((p - r[0]) / (r[1] - r[0]), 0, 1); }), s, f = clamp((p - PH[3][1]) / .04, 0, 1);
      if (f >= 1) { cv.style.visibility = 'hidden'; return; }         // finished: the real <img> underneath, untouched
      cv.style.visibility = ''; cv.style.opacity = f > 0 ? (1 - f).toFixed(3) : '';
      if (f > 0) { whole(Lr.photo, 'copy'); return; }                 // the painted copy dissolves into the <img> (no snap from canvas resampling to the crisp image)
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, cv.width, cv.height);
      if (u[0] >= 1) whole(Lr.pen, 'source-over');
      else if (u[0] > 0) { s = u[0] * 1.012; pass(0, function (t) { return clamp((s - t) / .012, 0, 1); }, Lr.pen, 'source-over'); }
      wash(1, u[1], Lr.w1); wash(2, u[2], Lr.w2);
      if (u[3] > 0) {
        s = u[3] * 1.15;
        pass(3, function (t) { return clamp((s - t) / .05, 0, 1); }, Lr.photo, 'darken');                 // the darker, crisper paint first
        pass(3, function (t) { return clamp((s - t - .08) / .07, 0, 1); }, Lr.photo, 'source-over');      // then it settles into the real picture
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    /* pin: .life → sticky stage; a spacer after it gives 150vh of travel. Progress starts when the stage top is at
       32 % of the viewport (the paper nearly all in view) and ends when the spacer is used up. Pure function of the
       spacer's live position. */
    function measure() {
      size(); if (!pinned) return;
      var VH = window.innerHeight; pin.style.top = '0px';
      var pr = pin.getBoundingClientRect(), t0 = 1e9, b0 = -1e9;
      $$('figure', box).forEach(function (f) { var r = f.getBoundingClientRect(); t0 = Math.min(t0, r.top - pr.top); b0 = Math.max(b0, r.bottom - pr.top); });
      var H = b0 - t0, st = Math.max(76, (VH - H) / 2) - t0;
      if (st + t0 + H > VH - 14) st = VH - 14 - H - t0;
      var S = Math.round(VH * 1.5); run.style.height = S + 'px'; pin.style.top = Math.round(st) + 'px';
      var y0 = Math.max(VH * .32, st + VH * .08);                 // the first line is drawn when the paper is (nearly) all in view, a little before it settles
      G = { VH: VH, st: st, S: S, H: pin.offsetHeight, y0: y0, lead: y0 - st }; last = -1;
    }
    function target() { var top = run.getBoundingClientRect().top - G.H; return clamp((G.y0 - top) / (G.lead + G.S), 0, 1); }
    function tick() { raf = 0; if (alive) render(target()); }
    function kick() { if (alive && !raf) raf = requestAnimationFrame(tick); }
    function endY() { return run.getBoundingClientRect().top + window.pageYOffset + G.S - G.H - G.st + 2; }
    function onAnchor(e) {
      var a = e.target.closest ? e.target.closest('a[href="#life"]') : null; if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey) return;
      e.preventDefault(); try { history.pushState(null, '', '#life'); } catch (er) {}
      window.scrollTo({ top: Math.round(endY()), behavior: 'auto' });                 // nav jumps land on the finished picture
    }

    /* one-shot: plays once when the picture is ≥ 40 % in view; leaving the view or hiding the tab finishes it at once */
    function play() {
      if (playing || !T) { waiting = !T; return; } playing = true; waiting = false; if (btn) btn.hidden = true;
      var t0 = performance.now();
      var f = function (now) {
        raf = 0; if (!alive) return;
        var u = clamp((now - t0) / 3500, 0, 1); if (D.hidden || !inView) u = 1;
        render(u); if (u < 1) raf = requestAnimationFrame(f); else { playing = false; if (btn) btn.hidden = false; }
      };
      raf = requestAnimationFrame(f);
    }
    var inView = true;

    function load(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
    function onResize() { if (!alive) return; var was = last; measure(); if (pinned) render(target()); else if (!playing) render(was < 0 ? 1 : was); }

    if (pinned) {
      pin = D.createElement('div'); pin.className = 'life__pin'; run = D.createElement('div'); run.className = 'life__run'; run.setAttribute('aria-hidden', 'true');
      box.parentNode.insertBefore(pin, box); pin.appendChild(box); pin.parentNode.insertBefore(run, pin.nextSibling); sec.classList.add('is-wc');
      window.addEventListener('scroll', kick, { passive: true }); D.addEventListener('click', onAnchor);
    } else {
      btn = D.createElement('button'); btn.type = 'button'; btn.className = 'life__replay'; btn.hidden = true;
      btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10a5.5 5.5 0 1 0 1.7-4"/><path d="M5.6 2.6l.6 3.6 3.6-.6"/></svg>再畫一次';
      btn.addEventListener('click', function () { last = -1; render(0); play(); }); box.appendChild(btn);
    }
    measure();
    var below = fig.getBoundingClientRect().top > window.innerHeight * .8;     // already on screen at boot → leave it finished
    Promise.all(['pencil', 'wash1', 'wash2', 'time'].map(function (k) { return load('img/life-wc-' + k + '.webp?v=' + V); }).concat(load(img.currentSrc || img.src))).then(function (r) {
      if (!alive) return;
      var c = D.createElement('canvas'), x = c.getContext('2d'); c.width = MW; c.height = MH * 2; x.drawImage(r[3], 0, 0, MW, MH * 2);
      var d = x.getImageData(0, 0, MW, MH * 2).data, n = MW * MH, i; T = [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)];
      for (i = 0; i < n; i++) { T[0][i] = d[i * 4]; T[1][i] = d[i * 4 + 1]; T[2][i] = d[i * 4 + 2]; T[3][i] = d[(n + i) * 4]; }
      md = mx.createImageData(MW, MH); Src = [r[0], r[1], r[2], r[4]]; size();
      [1, 2].forEach(function (k) { x.globalCompositeOperation = 'copy'; x.drawImage(r[k], 0, 0, MW, MH); rim[k] = x.getImageData(0, 0, MW, MH); });
      if (pinned) { render(target()); jumpHash(); return; }
      below = below && fig.getBoundingClientRect().top > window.innerHeight * .8;
      if (!below) { render(1); btn.hidden = false; return; }
      render(0);
      io = new IntersectionObserver(function (en) { inView = en[0].intersectionRatio > .05; if (en[0].intersectionRatio >= .4 && !playing && btn.hidden && last === 0) play(); }, { threshold: [0, .1, .4] });
      io.observe(fig);
      if (waiting) play();
    }).catch(function (e) { if (window.console) console.warn('life layers', e); cv.style.visibility = 'hidden'; });
    var rz = 0, onRz = function () { clearTimeout(rz); rz = setTimeout(onResize, 150); };
    window.addEventListener('resize', onRz);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(onResize);

    return {
      pinned: pinned, relayout: onResize, render: render, endY: function () { return G ? endY() : null; },
      yAt: function (p) { var top = G.y0 - p * (G.lead + G.S); return run.getBoundingClientRect().top + window.pageYOffset - top - G.H; },
      destroy: function () {
        alive = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect();
        window.removeEventListener('scroll', kick); window.removeEventListener('resize', onRz); D.removeEventListener('click', onAnchor);
        cv.remove(); if (btn) btn.remove();
        if (pin) { pin.parentNode.insertBefore(box, pin); pin.remove(); run.remove(); sec.classList.remove('is-wc'); }
      }
    };
  }
  function initLife() {
    var sec = $('#life'); if (!sec || !$('.life__main img', sec) || !MOTION || !window.HTMLCanvasElement) return;
    var sync = function () {
      try {
        var want = trackOK();
        if (life && life.pinned === want) return;
        if (life) { life.destroy(); life = null; }
        if (window.__motion) life = Paint(sec, want);
      } catch (e) { if (window.console) console.warn(e); if (life) { try { life.destroy(); } catch (e2) {} life = null; } }
    };
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sync, 160); });
    sync(); window.__life = function () { return life; };   // debug hook for tools/life.js
  }

  /* ───────── #contact (a): 髒兮兮 is grubby and can be rubbed clean to gold foil ─────────
     The DOM word is always the clean gold foil (static CSS, every still mode). With motion on, a small canvas clipped to
     the three glyphs (rasterised after the font is in, glyph by glyph at their real positions) lies on it as grime;
     pointer / touch drag wipes it (destination-out) the way a cloth does: ~30 contact points at fixed offsets each
     leave their own thin trail along the pointer path, so a wipe is a streaky band with soft, sparse edges, never a
     round stamp. touch-action:pan-y, so a vertical swipe still scrolls; a touch wipes nothing (and the pill stays) until
     the gesture has shown it is a rub and not the start of that scroll. At ~60 % clean the cloth finishes the job by
     itself and the moment follows: one sweep of light across the three glyphs and three tiny sparkles that vanish;
     then the canvas is removed and what is left is exactly the static gold. The 擦擦看 pill (a button: tap / keyboard)
     does the same in one go and disappears after the first rub. */
  var rubs = [];
  function Rub(word) {
    var cv = D.createElement('canvas'), ctx = cv.getContext('2d'), hint = D.createElement('button');
    var alive = true, dpr = 1, G = null, down = false, P1 = null, M1 = null, pend = null, moves = 0, total = 0, done = false, raf = 0, rubbed = false, cloth = [];
    var FONT = '"Chiron GoRound TC","PingFang TC","Noto Sans TC",sans-serif', rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(27182);
    cv.className = 'grubby__cv'; cv.setAttribute('aria-hidden', 'true');
    hint.type = 'button'; hint.className = 'grubby__hint'; hint.textContent = '擦擦看'; hint.setAttribute('aria-label', '把「髒兮兮」擦乾淨');
    word.appendChild(cv); word.parentNode.insertBefore(hint, word.nextSibling); word.classList.add('is-dirty');

    function glyphs(fs) {        // each character's box relative to the word, read from the real layout
      var out = [], tn = word.firstChild, wr = word.getBoundingClientRect(), i, r = D.createRange();
      var probe = D.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; word.insertBefore(probe, cv);
      var base = probe.getBoundingClientRect().top - wr.top; probe.remove();
      for (i = 0; i < tn.length; i++) { r.setStart(tn, i); r.setEnd(tn, i + 1); var b = r.getBoundingClientRect(); out.push({ c: tn.data[i], x: b.left - wr.left, w: b.width }); }
      return { base: base, ch: out };
    }
    function paintGrime() {
      var cs = getComputedStyle(word), fs = parseFloat(cs.fontSize), w = word.offsetWidth, h = word.offsetHeight, pad = Math.round(fs * .14), i;
      dpr = Math.min(window.devicePixelRatio || 1, FINE ? 2 : 1.5);
      var g = glyphs(fs); G = { pad: pad, w: w + pad * 2, h: h + pad * 2, fs: fs, g: g };
      cv.style.left = cv.style.top = -pad + 'px'; cv.style.width = G.w + 'px'; cv.style.height = G.h + 'px';
      cv.width = Math.round(G.w * dpr); cv.height = Math.round(G.h * dpr);
      shape('#7C6A4C', .035);
      ctx.globalCompositeOperation = 'source-atop';                 // smudges, only on the glyphs
      var cols = ['#5F4E35', '#8E7958', '#A99063', '#4F4230', '#9B865F'];
      for (i = 0; i < 70; i++) { ctx.globalAlpha = .25 + rnd() * .45; ctx.fillStyle = cols[(rnd() * cols.length) | 0]; ctx.beginPath(); ctx.ellipse(rnd() * G.w, rnd() * G.h, fs * (.03 + rnd() * .16), fs * (.02 + rnd() * .09), rnd() * 3, 0, 7); ctx.fill(); }
      ctx.lineCap = 'round';
      for (i = 0; i < 9; i++) { ctx.globalAlpha = .22 + rnd() * .2; ctx.strokeStyle = cols[(rnd() * cols.length) | 0]; ctx.lineWidth = fs * (.05 + rnd() * .07); ctx.beginPath(); var x = rnd() * G.w, y = rnd() * G.h; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + fs * .4, y - fs * .2 * rnd(), x + fs * (.5 + rnd()), y + fs * (rnd() - .5) * .4); ctx.stroke(); }
      for (i = 0; i < 260; i++) { ctx.globalAlpha = .35 + rnd() * .5; ctx.fillStyle = rnd() < .7 ? '#3E3324' : '#C9B488'; var s = fs * (.006 + rnd() * .018); ctx.fillRect(rnd() * G.w, rnd() * G.h, s, s); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      total = count();
      /* the cloth: a patch of radius R, more contact in the middle than at the rim */
      var R = Math.max(fs * .16, 13), a, d; cloth = [{ x: 0, y: 0, w: R * .9, a: .42 }];
      for (i = 0; i < 30; i++) { a = rnd() * 6.2832; d = Math.pow(rnd(), .62); cloth.push({ x: Math.cos(a) * d * R, y: Math.sin(a) * d * R, w: R * (.1 + .26 * rnd()) * (1 - .45 * d), a: (.42 + .5 * rnd()) * (1 - .6 * d * d) }); }
    }
    function shape(col, fat) {   // the three glyphs; the grime is a hair fatter than the gold so no gold peeks round the edge
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, G.w, G.h);
      ctx.font = '900 ' + G.fs + 'px ' + FONT; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = G.fs * fat; ctx.lineJoin = 'round';
      G.g.ch.forEach(function (c) { ctx.fillText(c.c, G.pad + c.x, G.pad + G.g.base); if (fat) ctx.strokeText(c.c, G.pad + c.x, G.pad + G.g.base); });
    }
    function count() { var d = ctx.getImageData(0, 0, cv.width, cv.height).data, n = 0, i; for (i = 3; i < d.length; i += 16) if (d[i] > 60) n++; return n; }
    /* one piece of a wipe: every contact point of the cloth draws the same smooth piece of the pointer path (from the
       last midpoint, round the last point, to the new midpoint: pieces meet tangent to tangent, butt to butt) */
    function wipe(a, c, b, k, z) {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      for (var i = 0, f; i < cloth.length; i++) {
        f = cloth[i]; ctx.globalAlpha = Math.min(1, f.a * k); ctx.lineWidth = f.w * z; ctx.beginPath();
        ctx.moveTo(a.x + f.x * z, a.y + f.y * z); ctx.quadraticCurveTo(c.x + f.x * z, c.y + f.y * z, b.x + f.x * z, b.y + f.y * z); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function from(p) { P1 = M1 = p; }
    function to(p, k, z) { var m = { x: (P1.x + p.x) / 2, y: (P1.y + p.y) / 2 }; wipe(M1, P1, m, k, z); P1 = p; M1 = m; }
    function at(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * G.w / r.width, y: (e.clientY - r.top) * G.h / r.height }; }
    function onDown(e) {
      if (done) return; down = true; var p = at(e);
      if (e.pointerType === 'mouse') { pend = null; from(p); try { cv.setPointerCapture(e.pointerId); } catch (er) {} }
      else pend = [p];             // touch / pen: held back until it is a rub (sideways, or still ours after three moves); a scroll cancels it first
    }
    function onMove(e) {
      if (done || !down) return;
      var p = at(e), q = pend ? pend[pend.length - 1] : P1, i; if (Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 1.5) return;
      if (pend) {
        pend.push(p); var dx = Math.abs(p.x - pend[0].x), dy = Math.abs(p.y - pend[0].y);
        if (pend.length < 4 && !(dx > dy && dx >= 8)) return;
        from(pend[0]); for (i = 1; i < pend.length; i++) to(pend[i], 1, 1); pend = null;
      } else to(p, 1, 1);
      if (!rubbed) { rubbed = true; hint.classList.add('is-gone'); setTimeout(function () { hint.hidden = true; }, 320); }
      if (++moves % 6 === 0 && total && 1 - count() / total >= .6) finish();
    }
    function onUp() { if (down && !done && !pend && P1 !== M1) wipe(M1, P1, P1, 1, 1); down = false; pend = null; }
    function finish() {          // the cloth takes the rest in a few long passes, then the gold has its moment
      if (done) return; done = true; down = false; hint.hidden = true; cv.setAttribute('data-s', 'wipe');
      var t0 = performance.now(), path = [], i, j, n = 5, m = 9, k = 1, x0 = G.pad * .4, x1 = G.w - G.pad * .4;
      for (j = 0; j < n; j++) for (i = 0; i <= m; i++) { var u = i / m; if (j % 2) u = 1 - u; path.push({ x: x0 + u * (x1 - x0), y: G.h * (.2 + .6 * (j + .5 * i / m) / (n - .5)) + G.fs * .05 * Math.sin(i * 1.9 + j) }); }
      from(path[0]);
      var f = function (now) {
        raf = 0; if (!alive) return;
        var u = clamp((now - t0) / 440, 0, 1), q = Math.round((u * u * (3 - 2 * u)) * (path.length - 1));
        for (; k <= q; k++) to(path[k], 1.5, 1.7);
        if (u < 1 && !D.hidden) { raf = requestAnimationFrame(f); return; }
        word.classList.remove('is-dirty'); cv.setAttribute('data-s', 'gleam'); gleam();
      };
      raf = requestAnimationFrame(f);
    }
    /* the moment: a band of light crosses the three clean glyphs once (drawn only on their faces), and three tiny
       four-point sparkles flash where it passes. 900 ms, then the canvas goes. Hidden tab → straight to the end. */
    function gleam() {
      var t0 = performance.now(), ch = G.g.ch, top = G.pad + G.g.base - G.fs * .86, S = Math.max(G.fs * .085, 5);
      var sp = [[0, .16, .1, 1], [1, .84, .3, .8], [2, .6, .9, .9]].map(function (q) { var c = ch[Math.min(q[0], ch.length - 1)]; return { x: G.pad + c.x + c.w * q[1], y: top + G.fs * q[2], r: S * q[3] }; });
      var span = G.w + G.fs * 1.6;
      sp.forEach(function (s) { var g = (s.x + G.fs * .8) / span, u = 0; while (u < 1 && u * u * (3 - 2 * u) < g) u += .01; s.t = u * 640; });   // when the band gets there
      var f = function (now) {
        raf = 0; if (!alive) return;
        var t = now - t0, u = clamp(t / 640, 0, 1), e = u * u * (3 - 2 * u), x = -G.fs * .8 + e * span, i, gr;
        shape('#000', 0); ctx.globalCompositeOperation = 'source-in';
        gr = ctx.createLinearGradient(x - G.fs * .62, 0, x + G.fs * .62, G.h * .5);
        gr.addColorStop(0, 'rgba(255,253,240,0)'); gr.addColorStop(.3, 'rgba(255,253,240,.5)'); gr.addColorStop(.34, 'rgba(255,253,240,.12)'); gr.addColorStop(.42, 'rgba(255,253,240,.55)'); gr.addColorStop(.56, 'rgba(255,255,250,.96)'); gr.addColorStop(.7, 'rgba(255,253,240,.5)'); gr.addColorStop(1, 'rgba(255,253,240,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, G.w, G.h); ctx.globalCompositeOperation = 'source-over';
        for (i = 0; i < sp.length; i++) {                        // each sparkle opens as the band reaches it and is gone 300 ms later
          var s = sp[i], v = clamp((t - s.t + 50) / 300, 0, 1); if (v <= 0 || v >= 1) continue;
          var k = Math.sin(v * Math.PI), r = s.r * (.35 + .9 * k), a = v * 1.1;
          ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.globalAlpha = Math.min(1, k * 1.6);
          ctx.beginPath(); for (var j = 0; j < 8; j++) { var rr = j % 2 ? r * .2 : r, an = j * Math.PI / 4; ctx[j ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath();
          ctx.fillStyle = '#FFFEF6'; ctx.strokeStyle = '#14213D'; ctx.lineWidth = Math.max(1, G.fs * .012); ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill(); ctx.restore();
        }
        if (t < 900 && !D.hidden) raf = requestAnimationFrame(f); else end();
      };
      raf = requestAnimationFrame(f);
    }
    function end() { alive = false; cv.remove(); hint.remove(); word.classList.remove('is-dirty'); }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('lostpointercapture', onUp);
    if (FINE) cv.addEventListener('pointerleave', onUp);
    hint.addEventListener('click', function () { rubbed = true; finish(); });
    function place() {           // above the last glyph; the tilted pill's low corner (and its outline) stays 3 px clear of the glyph tops, also at phone sizes
      var lift = Math.max(2, hint.offsetWidth * .087 + 5.5 - (G ? G.fs : 100) * .12);
      hint.style.left = Math.round(word.offsetLeft + word.offsetWidth - hint.offsetWidth * .9) + 'px'; hint.style.top = Math.round(word.offsetTop - hint.offsetHeight - lift) + 'px';
    }
    paintGrime(); place();
    var rz = 0, onRz = function () { clearTimeout(rz); rz = setTimeout(function () { if (alive && !done) { var keep = total ? count() / total : 1; paintGrime(); place(); if (keep < .98) { word.classList.remove('is-dirty'); end(); } } }, 160); };
    window.addEventListener('resize', onRz);
    return { destroy: function () { if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', onRz); end(); } };
  }
  function initRub() {
    var words = $$('.grubby'); if (!words.length || !MOTION || !window.HTMLCanvasElement) return;
    var fontsIn = D.fonts && D.fonts.load ? D.fonts.load('900 100px "Chiron GoRound TC"', '髒兮') : Promise.resolve();
    Promise.race([fontsIn, new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {}).then(function () {
      if (!window.__motion) return;
      words.forEach(function (w) { try { rubs.push(Rub(w)); } catch (e) { if (window.console) console.warn(e); w.classList.remove('is-dirty'); } });
    });
  }

  /* ───────── #contact (b): 原來都在這張照片裡 — the four label lines draw from the photo to their words, one after another
     (yellow, navy, red, blue), once, when the photo is half in view. Only if it was below the fold at boot. */
  var sourceOff = null;
  function initSource() {
    var s = $('.source'); if (!s || !MOTION || !('IntersectionObserver' in window)) return;
    if (s.getBoundingClientRect().top < window.innerHeight * .9) return;
    var ph = $('.source__photo', s); s.classList.add('is-wait');
    var io = new IntersectionObserver(function (en) { if (en[0].intersectionRatio >= .5) { io.disconnect(); s.classList.add('is-go'); setTimeout(function () { s.classList.remove('is-wait', 'is-go'); }, 4 * 420 + 900); } }, { threshold: [0, .5] });
    io.observe(ph);
    sourceOff = function () { io.disconnect(); s.classList.remove('is-wait', 'is-go'); };
  }

  /* ───────── #career: the glazes pour in left → right along the time line and stop at their true years ─────────
     One front sweeps 2007 → 2027 in 1.9 s (linear, so every bar is a slice of the same pour): each bar's clip opens from
     its start year when the front gets there and stops at its end year; its words are uncovered as the front reaches
     them. WAAPI with fill:backwards, so the resting state is plain CSS. Only if the road was below the fold at boot. */
  var careerOff = null;
  function initCareer() {
    var road = $('.road'); if (!road || !MOTION || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    if (road.getBoundingClientRect().top < window.innerHeight * .85) return;
    var cs = getComputedStyle(road), y0 = parseFloat(road.style.getPropertyValue('--y0')) || 2007, y1 = parseFloat(road.style.getPropertyValue('--y1')) || 2027, T = 1900, anims = [];
    road.classList.add('is-dry');
    function pour() {
      $$('.glaze', road).forEach(function (g, i) {
        var s = parseFloat(g.style.getPropertyValue('--s')), e = parseFloat(g.style.getPropertyValue('--e')), bar = $('.glaze__bar', g), lab = $('.glaze__label', g);
        var d0 = (s - y0) / (y1 - y0) * T, dur = Math.max(120, (e - s) / (y1 - y0) * T), r = getComputedStyle(bar).borderTopLeftRadius;
        var at = parseFloat(g.getAttribute('data-at')), dl = isNaN(at) ? d0 : (at - y0) / (y1 - y0) * T;   // where the words stand
        anims.push(bar.animate([{ clipPath: 'inset(-4px 100% -4px 0 round ' + r + ')' }, { clipPath: 'inset(-4px 0 -4px 0 round ' + r + ')' }], { duration: dur, delay: d0, easing: 'linear', fill: 'backwards' }));
        anims.push(lab.animate([{ clipPath: 'inset(-4px 100% -4px 0)', transform: 'translateX(-14px)' }, { clipPath: 'inset(-4px 0 -4px 0)', transform: 'none' }], { duration: 420, delay: getComputedStyle(lab).position === 'absolute' ? dl + 140 : 300 + i * 150, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' }));   // phone: the words are a list → top to bottom
      });
      road.classList.remove('is-dry');
    }
    var io = new IntersectionObserver(function (en) { if (en[0].intersectionRatio >= .3) { io.disconnect(); pour(); } }, { threshold: [0, .3] });
    io.observe(road);
    careerOff = function () { io.disconnect(); anims.forEach(function (a) { a.cancel(); }); road.classList.remove('is-dry'); };
  }

  /* ───────── #talks: a small blade tips up and its yellow becomes a spotlight wedge that lands on the two stage photos,
     then folds back into the blade, which lies down and slides off (the resting state has no wedge). Later, when the
     venue list scrolls in, the six names swell one after another (wght 500 → 900 with a small lift, 560 ms each). The
     light and the venue list never meet: the list is a screen below the photos and nothing points from one to the other. */
  var talksOff = null;
  function initTalks() {
    var pics = $('.stagepics'), ven = $('.venues'); if (!pics || !ven || !MOTION || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    var vh = window.innerHeight, ios = [], spotBusy = false, venWait = false, spot = null;
    function wedge(a, b, c) { return 'polygon(' + a + ',' + b + ',' + c + ')'; }
    function light() {
      spotBusy = true;
      spot = D.createElement('div'); spot.className = 'spot'; spot.setAttribute('aria-hidden', 'true');
      spot.innerHTML = '<i class="spot__beam"></i><i class="spot__glow"></i><i class="spot__blade"></i>'; pics.appendChild(spot);
      var beam = spot.children[0], glow = spot.children[1], blade = spot.children[2];
      var A = '89% -7%', P = [wedge(A, A, A), wedge(A, '30% 60%', '52% 74%'), wedge(A, '-6% 104%', '104% 112%'), wedge(A, '-6% 104%', '104% 112%'), wedge(A, A, A)];
      var o = { duration: 2300, easing: 'linear', fill: 'both' }, off = [0, .16, .34, .74, .92];
      blade.animate([{ transform: 'translate(46px,0) rotate(0deg)' }, { transform: 'translate(0,0) rotate(0deg)', offset: .07 }, { transform: 'rotate(-58deg)', offset: .15, easing: 'cubic-bezier(.3,1.5,.5,1)' },
        { transform: 'rotate(-52deg)', offset: .2 }, { transform: 'rotate(-52deg)', offset: .9 }, { transform: 'rotate(0deg)', offset: .95 }, { transform: 'translate(60px,0) rotate(0deg)' }], o);
      [beam, glow].forEach(function (el) { el.animate(P.map(function (c, i) { return { clipPath: c, offset: off[i], easing: i === 1 ? 'cubic-bezier(.3,0,.3,1)' : 'cubic-bezier(.5,0,.2,1)' }; }).concat([{ clipPath: P[4] }]), o); });
      setTimeout(function () { if (spot) spot.parentNode.removeChild(spot); spot = null; spotBusy = false; if (venWait) swell(); }, 2350);
    }
    function swell() {
      venWait = false; if (spotBusy) { venWait = true; return; }
      $$('li', ven).forEach(function (li, i) {
        li.animate([{ fontVariationSettings: '"wght" 500', transform: 'none' }, { fontVariationSettings: '"wght" 900', transform: 'translateY(-.06em) scale(1.05)', offset: .55 }, { fontVariationSettings: '"wght" 900', transform: 'none' }],
          { duration: 560, delay: 120 + i * 260, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' });
      });
      ven.classList.remove('is-quiet');
    }
    function once(el, ratio, fn) {
      if (el.getBoundingClientRect().top < vh * .85) return false;
      var io = new IntersectionObserver(function (en) { if (en[0].intersectionRatio >= ratio) { io.disconnect(); fn(); } }, { threshold: [0, ratio] });
      io.observe(el); ios.push(io); return true;
    }
    once(pics, .4, light);
    if (once(ven, .5, swell)) ven.classList.add('is-quiet');
    talksOff = function () { ios.forEach(function (io) { io.disconnect(); }); if (spot && spot.parentNode) spot.parentNode.removeChild(spot); spot = null; ven.classList.remove('is-quiet'); $$('li', ven).forEach(function (li) { li.getAnimations().forEach(function (a) { a.cancel(); }); }); };
  }

  /* ───────── #lab: the lab follows its lead ─────────
     The 5 + 6 tokens are counted from the sentence (data-crew) and rebuilt if the markup disagrees. On scroll-in they
     roll out from behind their numeral into line (every pointer type). Fine pointers: while the pointer moves inside the
     section the eleven trail behind it loosely, one after another, under the text; when it leaves or rests ≈ 1.2 s they
     go home and stand in line as 5 博士生 / 6 碩士生. The loop stops when they are home, off-screen or the tab is hidden.
     The six news items keep their grid and are uncovered one after another. */
  var labOff = null;
  function initLab() {
    var sec = $('#lab'), crew = sec && $('.crew', sec); if (!crew) return;
    [['phd', '.crew__group--phd'], ['ms', '.crew__group--ms']].forEach(function (k) {       // counts come from the sentence
      var src = $('[data-crew="' + k[0] + '"]', sec), g = $(k[1], crew), dots = g && $('.crew__dots', g), n = src ? parseInt(src.textContent, 10) : NaN;
      if (!dots || !(n > 0 && n < 60)) return;
      if (dots.children.length !== n) { dots.textContent = ''; for (var i = 0; i < n; i++) dots.appendChild(D.createElement('i')); }
      $('.crew__n', g).textContent = n;
    });
    if (!MOTION || !Element.prototype.animate) return;
    var toks = $$('.crew__dots i', crew), news = $$('.news__item', sec), vh = window.innerHeight, ios = [], anims = [], rolling = 0;
    var T = toks.map(function () { return { x: 0, y: 0, hx: 0, hy: 0 }; }), ptr = { x: 0, y: 0, on: false, t: 0 }, raf = 0, visible = true, measured = false, size = 40;

    function once(el, ratio, fn) {
      if (el.getBoundingClientRect().top < vh * .85) return false;
      var io = new IntersectionObserver(function (en) { if (en[0].intersectionRatio >= ratio) { io.disconnect(); fn(); } }, { threshold: [0, ratio] });
      io.observe(el); ios.push(io); return true;
    }
    function roll() {                       // out from behind the numeral, one after another, rolling (side = token size)
      var groups = $$('.crew__dots', crew), k = 0;
      groups.forEach(function (g) {
        $$('i', g).forEach(function (t, i) {
          var w = t.offsetWidth || 30, dx = t.offsetLeft + w * 1.2, turns = dx / (w * 4 / 4) * 90;
          anims.push(t.animate([{ transform: 'translateX(' + (-dx) + 'px) rotate(' + (-turns) + 'deg)' }, { transform: 'none' }], { duration: 620 + i * 40, delay: 80 + k * 70, easing: 'cubic-bezier(.25,.8,.3,1.08)', fill: 'backwards' }));
          k++;
        });
        anims.push(g.animate([{ clipPath: 'inset(-40% -400% -40% 0)' }, { clipPath: 'inset(-40% -400% -40% 0)' }], { duration: 620 + 12 * 40 + 80 + k * 70 }));
      });
      rolling = performance.now() + 1500; crew.classList.remove('is-out');
    }
    function uncover() {
      news.forEach(function (n, i) {
        anims.push(n.animate([{ clipPath: 'inset(-12px 100% -12px 0)', transform: 'translateX(-18px)' }, { clipPath: 'inset(-12px 0 -12px 0)', transform: 'none' }], { duration: 520, delay: 60 + i * 140, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' }));
      });
      sec.classList.remove('is-covered');
    }
    if (once(crew, .5, roll)) crew.classList.add('is-out');
    if (once($('.news', sec), .2, uncover)) sec.classList.add('is-covered');

    if (!FINE) { labOff = function () { ios.forEach(function (io) { io.disconnect(); }); anims.forEach(function (a) { a.cancel(); }); crew.classList.remove('is-out'); sec.classList.remove('is-covered'); }; return; }

    function measure() {                    // home centres in document coordinates (transforms off)
      toks.forEach(function (t, i) { var tr = t.style.transform; t.style.transform = ''; var r = t.getBoundingClientRect(); T[i].hx = r.left + r.width / 2 + window.pageXOffset; T[i].hy = r.top + r.height / 2 + window.pageYOffset; t.style.transform = tr; size = r.width; });
      measured = true;
    }
    function frame(now) {
      raf = 0; if (!visible || D.hidden) { home(true); return; }
      var lead = ptr.on && now - ptr.t < 1200, live = 0, gap = size * 1.08, i, p, tx, ty, dx, dy, d, k;
      if (lead) ptr.home = 0; else if (!ptr.home) ptr.home = now;
      for (i = 0; i < T.length; i++) {
        p = T[i];
        if (lead) {
          if (i === 0) { tx = ptr.x + size * .7; ty = ptr.y + size * .9; k = .2; }
          else { var q = T[i - 1], ax = q.hx + q.x, ay = q.hy + q.y, bx = p.hx + p.x, by = p.hy + p.y; dx = bx - ax; dy = by - ay; d = Math.sqrt(dx * dx + dy * dy) || 1; tx = ax + dx / d * gap; ty = ay + dy / d * gap; k = .26; }
          dx = tx - p.hx - p.x; dy = ty - p.hy - p.y; p.x += dx * k; p.y += dy * k;
        } else {
          var hold = Math.max(0, 1 - (now - ptr.home - i * 45) / 1);          // line up one after another
          k = hold > 0 ? 0 : .14; p.x -= p.x * k; p.y -= p.y * k; dx = p.x; dy = p.y;
          if (Math.abs(p.x) < .4 && Math.abs(p.y) < .4 && hold <= 0) { p.x = p.y = 0; }
        }
        if (Math.abs(dx) + Math.abs(dy) > .5 || p.x || p.y) live++;
        toks[i].style.transform = p.x || p.y ? 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0)' : '';
      }
      if (live || lead) raf = requestAnimationFrame(frame);
    }
    function home(snap) { ptr.on = false; if (snap) { T.forEach(function (p, i) { p.x = p.y = 0; toks[i].style.transform = ''; }); } }
    function kick() { if (!raf && visible && !D.hidden) raf = requestAnimationFrame(frame); }
    function onMove(e) {
      if (e.pointerType !== 'mouse' || performance.now() < rolling) return;
      if (!measured) measure();
      ptr.x = e.clientX + window.pageXOffset; ptr.y = e.clientY + window.pageYOffset; ptr.on = true; ptr.t = performance.now(); kick();
    }
    function onLeave() { ptr.on = false; kick(); }
    function onScroll() { if (ptr.on) { ptr.t = performance.now() - 1300; kick(); } }    // scrolling away = rest: they go home
    var vio = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; home(true); } }, { threshold: 0 });
    vio.observe(sec); ios.push(vio);
    ptr.home = 0;
    sec.addEventListener('pointermove', onMove, { passive: true }); sec.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    var rz = 0, onRz = function () { clearTimeout(rz); rz = setTimeout(function () { measured = false; home(true); }, 150); };
    window.addEventListener('resize', onRz);
    labOff = function () {
      ios.forEach(function (io) { io.disconnect(); }); anims.forEach(function (a) { a.cancel(); }); if (raf) cancelAnimationFrame(raf); raf = 0; home(true);
      sec.removeEventListener('pointermove', onMove); sec.removeEventListener('pointerleave', onLeave); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onRz);
      crew.classList.remove('is-out'); sec.classList.remove('is-covered');
    };
  }

  /* ───────── a private tool card. It ships as one encrypted file (AES-256-GCM, built by tools/vault.js) and exists only
     on a device that holds the key: the key arrives once in a link (#k=…), is kept in this browser and taken out of the
     address bar. Without a key nothing is fetched and nothing shows. A key that no longer opens the file is forgotten. */
  function initVault(then) {
    var NAME = 'lyk-vault', k = null, fresh = false, list = $('.tools'), called = false;
    var done = function () { if (!called) { called = true; then(); } };
    var m = /^#k=([A-Za-z0-9_-]{43})$/.exec(location.hash);
    try {
      if (m) { k = m[1]; fresh = true; localStorage.setItem(NAME, k); history.replaceState(null, '', location.pathname + location.search + '#mine'); }
      else k = localStorage.getItem(NAME);
    } catch (e) { if (m) k = m[1]; }
    if (!k || !list || !window.fetch || !window.crypto || !crypto.subtle || !window.TextDecoder) return done();
    var raw;
    try { raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/') + '='), function (c) { return c.charCodeAt(0); }); } catch (e) { return done(); }
    setTimeout(done, 1500);   // the other tools never wait longer than this
    fetch('vault.bin?v=' + V).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (buf) {
      return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (key) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12));
      }).then(function (plain) {
        list.insertAdjacentHTML('beforeend', new TextDecoder().decode(plain));
        var card = list.lastElementChild, off = $('[data-vault-off]', card);
        if (off) off.addEventListener('click', function () { try { localStorage.removeItem(NAME); } catch (e) {} card.remove(); });
      }, function () { try { localStorage.removeItem(NAME); } catch (e) {} });
    }).catch(function () {}).then(function () { done(); if (fresh) jumpHash(); });
  }

  /* ───────── boot ───────── */
  function ready() { window.__ready = true; C.add('ready'); }
  function boot() {
    initPill(); initCopy(); initPageChange(); initTrack(); initFields(); initVault(initTools); initLife(); initSource(); initRub(); initCareer(); initTalks(); initLab();
    var stage = $('.hero__stage');
    if (!stage || !MOTION) { C.remove('intro'); ready(); return; }
    // fonts before pixels: the chips are rasterised with the real face (1.5 s timeout → system face, rebuilt later)
    var fontsIn = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('900 100px "Chiron GoRound TC"', '林彥光'), D.fonts.load('800 20px "Chiron GoRound TC"', 'NA-1999#/ULL?3782')]) : Promise.resolve();
    var late = false, timeout = new Promise(function (res) { setTimeout(function () { late = true; res(); }, 1500); });
    Promise.race([fontsIn, timeout]).catch(function () {}).then(function () {
      if (!window.__motion) { ready(); return; }
      initAperture();
      try { hero = new Hero(stage); hero.start(); } catch (e) { if (window.console) console.warn(e); if (window.__failsafe) window.__failsafe(); }
      ready();
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
