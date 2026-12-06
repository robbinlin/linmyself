/* main.js — BUILD B 「清到發光」
   Order of things: flags + pill → snow zones (canvas always inside its zone, under the DOM) → hero intro
   (a pure function of time, so ?t=<ms> can freeze any frame) → pointer plough, follower blade, lean/parallax
   → small page behaviours (copy, cross-page wipe, publications filter).
   Debug hooks: ?still=1 (finished static composition), ?t=<ms> (intro frozen at that time), window.__ready. */
(function () {
  'use strict';
  var d = document, W = window, root = d.documentElement, qs = location.search, S = W.Snow;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var STILL = root.classList.contains('still');
  var tm = /[?&]t=(\d+)/.exec(qs), FREEZE = tm ? +tm[1] : null;
  var FINE = !!(W.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var out3 = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  var io3 = function (t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var back = function (t) { t = clamp(t, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  var fields = [], heroF = null, introDone = false, introRunning = false;

  function ready() { if (W.__ready) return; W.__ready = true; clearTimeout(W.__failsafe); }

  /* ------------------------------------------------------------------ the visible 動態 開／關 pill */
  function pill() {
    var on = !STILL, b = d.createElement('button');
    b.type = 'button'; b.className = 'motion'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', '動態效果，目前' + (on ? '開' : '關'));
    b.innerHTML = '<i aria-hidden="true"></i><span>動態 <b>' + (on ? '開' : '關') + '</b></span>';
    b.addEventListener('click', function () {
      var stored = true; try { localStorage.setItem('yk-motion', on ? 'off' : 'on'); } catch (e) { stored = false; }
      var q = qs.replace(/^\?/, '').split('&').filter(function (kv) { return kv && !/^(still|t)=/.test(kv); });
      if (on && !stored) q.push('still=1');
      var url = location.pathname + (q.length ? '?' + q.join('&') : '') + location.hash;
      if (url === location.pathname + qs + location.hash) location.reload(); else location.href = url;
    });
    d.body.appendChild(b);
  }

  /* ------------------------------------------------------------------ snow zones */
  function setupSnow() {
    var zones = $$('[data-snow]');
    if (/[?&]nogl=1/.test(qs)) S = null; // debug: behave as if WebGL2 were missing
    if (!S || !S.init()) { zones.forEach(function (el) { el.classList.add('fallback'); }); return; }
    var io = ('IntersectionObserver' in W) ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { var f = e.target.__f; if (!f) return; f.visible = e.isIntersecting; if (f.visible && f.dirty) S.kick(); });
    }, { rootMargin: '160px 0px' }) : null;
    zones.forEach(function (el, i) {
      var hero = el.getAttribute('data-snow') === 'hero';
      var f = S.add(el, { seed: 3 + i * 17, dpr: FINE ? 1.5 : 1.25 }); if (!f) return;
      el.__f = f; fields.push(f);
      if (hero) { heroF = f; f.external = true; f.visible = true; } else { f.visible = !io; }
      if (io) io.observe(el);
    });
    S.kick();
  }

  /* the visitor's own strokes: a small pusher, volume heaped on the ridge (engine does that) */
  function ploughAt(x, y) {
    var near = false;
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]; if (f.dead || !f.visible) continue;
      var r = f.rect();
      if (y < r.top - 26 || y > r.bottom + 26 || x < r.left - 26 || x > r.right + 26) { f._lx = null; continue; }
      near = true;
      var cx = (x - r.left) / f.cell, cy = (y - r.top) / f.cell, pr = (FINE ? 21 : 24) / f.cell;
      if (f._lx != null) { var len = Math.sqrt((cx - f._lx) * (cx - f._lx) + (cy - f._ly) * (cy - f._ly)); if (len > 0.25 && len < 70) f.plough(f._lx, f._ly, cx, cy, pr, true); else if (len >= 70) { f._lx = cx; f._ly = cy; } if (len <= 0.25) continue; }
      f._lx = cx; f._ly = cy;
    }
    return near;
  }
  function liftPlough() { for (var i = 0; i < fields.length; i++) fields[i]._lx = null; }

  /* ------------------------------------------------------------------ hero */
  var H = null; // geometry + elements, rebuilt on resize
  function heroGeo() {
    var stage = $('.hero__stage'); if (!stage) return null;
    var yard = $('.hero__yard'), facets = $('.facets'), fig = $('.hero__fig'), blade = $('.hero__blade'), scoop = $('.scoop');
    fig.style.transform = '';
    var sr = stage.getBoundingClientRect(), yr = yard.getBoundingClientRect(), fr = facets.getBoundingClientRect(), br = blade.getBoundingClientRect(), gr = fig.getBoundingClientRect();
    var laneTop = Math.max(yr.top + 18, fr.top - 14) - yr.top, laneH = yr.height - laneTop + 26;
    var g = {
      stage: stage, yard: yard, fig: fig, blade: blade, scoop: scoop, light: $('.g--light'), head: $('.hero__head'), sun: $('.hero__sun'), facets: facets,
      sw: sr.width, sx: sr.left, sy: sr.top + W.scrollY, yx: yr.left - sr.left, yy: yr.top - sr.top, yw: yr.width, yh: yr.height,
      laneTop: laneTop, laneH: laneH, cy: laneTop + laneH / 2,
      x0: -30, x1: Math.min(fr.right - sr.left + 30, gr.left - sr.left + gr.width * 0.12),
      dock: { cx: br.left + br.width / 2 - sr.left, cy: br.top + br.height / 2 - sr.top, s: br.width / 306 },
      figBase: gr.left + gr.width * 0.42 - sr.left
    };
    g.hs = Math.min(laneH * 0.94, W.innerHeight * 0.4, sr.width < 700 ? sr.width * 0.98 * 142 / 306 : 1e4); g.ss = g.hs / 142; g.wsc = 306 * g.ss;
    // when does the blade pass each rising block?  (inverse of the sweep ease, by bisection)
    g.rises = $$('.hero [data-rise]').map(function (el) {
      var inLane = facets.contains(el), at;
      if (inLane) { var r = el.getBoundingClientRect(), x = r.left - sr.left + (sr.width < 900 ? r.width * 0.8 : Math.min(40, r.width * 0.3)), lo = 0, hi = 1; for (var k = 0; k < 22; k++) { var m = (lo + hi) / 2; if (lerp(g.x0, g.x1, io3(m)) < x) lo = m; else hi = m; } at = T.sweep0 + (T.sweep1 - T.sweep0) * lo + 70; }
      else at = el.classList.contains('hero__cta') ? 1080 : 920;
      return { el: el, at: at };
    });
    return g;
  }
  var T = { sweep0: 200, sweep1: 1300, dock1: 1840, glow0: 1820, hand0: 2380, hand1: 2980, end: 3150 };

  function leadAt(t) { return lerp(H.x0, H.x1, io3((t - T.sweep0) / (T.sweep1 - T.sweep0))); }
  /* the big lane: same call for the animated sweep and for the finished state */
  var plLead = null;
  function ploughLane(toX, spray, dt) {
    if (!heroF || heroF.dead) return;
    var f = heroF, c = f.cell, r = (H.laneH / 2) / c, cy = (H.cy + f.pad) / c;
    if (plLead == null) plLead = H.x0 - H.laneH;
    var from = plLead; if (toX <= from + 0.4) return;
    for (var x = from; x < toX; x += c * 1.5) { var x2 = Math.min(toX, x + c * 1.5); f.plough((x - r * c) / c, cy, (x2 - r * c) / c, cy, r, false); }
    if (spray && toX > 0 && toX < H.x1 - 4) { var v = (toX - from) / Math.max(0.008, dt); f.spray(toX + 6, f.pad + H.laneTop + H.laneH * (0.12 + 0.6 * Math.abs(Math.sin(toX * 0.37))), v * 0.75 + 140, -150, v > 500 ? 2 : 1, toX); }
    plLead = toX;
  }
  function heroFinalSnow() { if (!heroF || !H) return; plLead = null; ploughLane(H.x1 - H.yx, false, 1); heroF.parts.length = 0; heroF.dirty = true; if (heroF.cv) heroF.cv.style.opacity = ''; }

  var lean = { cur: 0, tgt: 0, recoil: 0, nx: 0, ny: 0, tx: 0, ty: 0, k: -1 };
  function applyFig() { H.fig.style.transform = 'translate3d(' + (lean.tx * 7 + lean.cur * 1.6).toFixed(2) + 'px,0,0) rotate(' + (lean.cur + lean.recoil).toFixed(3) + 'deg)'; }

  var plow = null, chip = null, ptr = { x: null, y: null, fx: 0, fy: 0, a: 0, ta: 0, o: 0, near: false, live: false };
  function makeFollower() {
    if (plow) return;
    plow = d.createElement('div'); plow.className = 'plow'; plow.setAttribute('aria-hidden', 'true'); d.body.appendChild(plow);
    chip = d.createElement('p'); chip.className = 'chip'; chip.setAttribute('aria-hidden', 'true'); chip.textContent = '鏟子借你，幫我清一下。'; H.stage.appendChild(chip);
    var cw = chip.offsetWidth || 190; chip.style.left = clamp(H.dock.cx - cw * 0.04, 12, H.sw - cw - 14).toFixed(0) + 'px'; chip.style.top = (H.dock.cy - 71 * H.dock.s - 70).toFixed(0) + 'px';
  }
  function setPlow(x, y, a, s, o) { plow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + a.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')'; plow.style.opacity = o.toFixed(3); }
  function setChip(o) { chip.style.transform = 'translate3d(0,' + ((1 - o) * 14).toFixed(1) + 'px,0) rotate(-3deg)'; chip.style.opacity = o.toFixed(3); }

  /* everything the intro shows at time t (ms). Monotonic t only; ?t= replays it in 16 ms steps. */
  function introAt(t, dt) {
    var g = H, p = (t - T.sweep0) / (T.sweep1 - T.sweep0), lead = leadAt(t);
    if (heroF && heroF.cv) heroF.cv.style.opacity = out3(t / 200).toFixed(3);
    ploughLane(lead - g.yx, t > T.sweep0 && t < T.sweep1, dt);
    if (heroF) heroF.stepParts(dt);
    // the scoop: sweep, then lift, shrink and dock into his hands
    var cx, cy, s, rot, op = out3((t - 60) / 160);
    var ax = leadAt(T.sweep1) - g.wsc * 0.5, ay = g.yy + g.cy - g.hs * 0.07;
    if (t <= T.sweep1) { cx = lead - g.wsc * 0.5; cy = ay + Math.sin(clamp(p, 0, 1) * 9) * 2.5; s = g.ss; rot = -3 * Math.sin(clamp(p, 0, 1) * Math.PI); }
    else {
      var q = clamp((t - T.sweep1) / (T.dock1 - T.sweep1), 0, 1), e = io3(q), lift = Math.sin(q * Math.PI);
      cx = lerp(ax, g.dock.cx, e); cy = lerp(ay, g.dock.cy, e) - lift * Math.min(90, g.yh * 0.3) * (1 - q * 0.5);
      s = lerp(g.ss, g.dock.s, out3(q)) * (1 + 0.06 * Math.sin(q * Math.PI)); rot = -16 * lift * (1 - q);
      op = 1 - clamp((t - (T.dock1 - 60)) / 130, 0, 1);
    }
    g.scoop.style.transform = 'translate3d(' + (cx - 153).toFixed(1) + 'px,' + (cy - 71).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
    g.scoop.style.opacity = op.toFixed(3);
    g.blade.style.opacity = clamp((t - (T.dock1 - 70)) / 110, 0, 1).toFixed(3);
    // he takes the weight: a small damped rock when it lands in his hands
    var u = t - T.dock1; lean.recoil = u > 0 ? -2.4 * Math.exp(-u / 190) * Math.cos(u / 62) : 0; applyFig();
    // 光 lights
    var gl = clamp((t - T.glow0) / 520, 0, 1);
    g.light.style.setProperty('--glow', out3(gl).toFixed(3)); g.light.style.setProperty('--glow-s', (0.55 + 0.45 * back(gl)).toFixed(3));
    // text rises where the lane is already clear
    for (var i = 0; i < g.rises.length; i++) { var r = g.rises[i], o = out3((t - r.at) / 480); r.el.style.opacity = o.toFixed(3); r.el.style.transform = o < 1 ? 'translate3d(0,' + ((1 - o) * 30).toFixed(1) + 'px,0)' : ''; }
    // handoff: the blade leaves his hands for the visitor's pointer
    if (FINE && t >= T.hand0) {
      makeFollower();
      var h = clamp((t - T.hand0) / (T.hand1 - T.hand0), 0, 1), he = io3(h);
      var sx0 = g.sx + g.dock.cx, sy0 = g.sy - W.scrollY + g.dock.cy, tx, ty;
      if (ptr.x != null && !FREEZE) { tx = ptr.x; ty = ptr.y; } else { tx = g.sx + g.x1 * 0.74; ty = g.sy - W.scrollY + g.yy + Math.max(14, g.laneTop * 0.45); }
      var mx = (sx0 + tx) / 2, my = Math.min(sy0, ty) - 110;
      var bx = (1 - he) * (1 - he) * sx0 + 2 * (1 - he) * he * mx + he * he * tx, by = (1 - he) * (1 - he) * sy0 + 2 * (1 - he) * he * my + he * he * ty;
      var dx = 2 * (1 - he) * (mx - sx0) + 2 * he * (tx - mx), dy = 2 * (1 - he) * (my - sy0) + 2 * he * (ty - my);
      ptr.fx = bx; ptr.fy = by; ptr.a = ptr.ta = Math.atan2(dy, dx) * 57.2958; ptr.o = 1;
      setPlow(bx, by, ptr.a, lerp(1.9, 1, he), out3(h * 5));
      setChip(out3((t - T.hand0 - 120) / 320));
      if (h > 0.86 && h < 1) ploughAt(bx, by);
    }
  }

  function finishIntro() {
    if (introDone) return; introDone = true; introRunning = false;
    if (H) {
      H.rises.forEach(function (r) { r.el.style.opacity = ''; r.el.style.transform = ''; });
      H.scoop.style.opacity = '0'; H.blade.style.opacity = ''; H.light.style.removeProperty('--glow'); H.light.style.removeProperty('--glow-s');
      lean.recoil = 0; applyFig();
      if (plLead == null || plLead < H.x1 - H.yx - 1) { ploughLane(H.x1 - H.yx, false, 1); }
      if (heroF && heroF.cv) heroF.cv.style.opacity = '';
      if (heroF) heroF.external = false;
    }
    root.classList.add('intro-done');
    if (S) S.kick();
    if (chip) setTimeout(function () { hideChip(); }, 5200);
  }
  function hideChip() { if (chip && chip.style.opacity !== '0') { chip.style.transition = 'opacity .5s'; chip.style.opacity = '0'; chip.__gone = true; } }

  function runIntro() {
    introRunning = true; var t0 = null, last = 0;
    function fr(now) {
      if (introDone) return; if (t0 == null) t0 = now;
      var t = now - t0; if (d.hidden) { t = T.end; }
      introAt(Math.min(t, T.end), Math.min(0.05, (t - last) / 1000)); last = t;
      if (heroF) { heroF.dirty = true; S.flush(); }
      if (t >= T.end) { finishIntro(); startLoop(); return; }
      requestAnimationFrame(fr);
    }
    requestAnimationFrame(fr);
  }
  function freezeIntro(ms) {
    var t = 0, end = Math.min(ms, T.end);
    for (; t < end; t += 16) introAt(t, 0.016);
    introAt(end, Math.max(0.001, (end - (t - 16)) / 1000));
    if (heroF) { heroF.dirty = true; }
    if (ms >= T.end) finishIntro();
    if (S && S.ok) S.flush();
  }

  /* ------------------------------------------------------------------ pointer: follower blade, lean, counter-moving layers */
  var loopOn = false, heroSeen = true;
  function startLoop() { if (loopOn || STILL || FREEZE != null) return; loopOn = true; requestAnimationFrame(loop); }
  function loop() {
    var busy = false;
    if (plow && introDone && ptr.x != null) {
      var dx = ptr.x - ptr.fx, dy = ptr.y - ptr.fy; ptr.fx += dx * 0.24; ptr.fy += dy * 0.24;
      if (dx * dx + dy * dy > 9) { ptr.ta = Math.atan2(dy, dx) * 57.2958; }
      var da = ((ptr.ta - ptr.a + 540) % 360) - 180; ptr.a += da * 0.2;
      var to = ptr.near ? 1 : 0; ptr.o += (to - ptr.o) * 0.16;
      setPlow(ptr.fx, ptr.fy, ptr.a, 1, ptr.o);
      if (Math.abs(dx) + Math.abs(dy) > 0.3 || Math.abs(da) > 0.3 || Math.abs(to - ptr.o) > 0.01) busy = true;
    }
    if (H && FINE && introDone && heroSeen) {
      var dl = lean.tgt - lean.cur, dxx = lean.nx - lean.tx, dyy = lean.ny - lean.ty;
      lean.cur += dl * 0.09; lean.tx += dxx * 0.08; lean.ty += dyy * 0.08;
      applyFig();
      H.head.style.transform = 'translate3d(' + (-lean.tx * 6 - lean.cur * 1.3).toFixed(2) + 'px,' + (-lean.ty * 4).toFixed(2) + 'px,0)';
      H.sun.style.transform = 'translate3d(' + (-lean.tx * 18).toFixed(2) + 'px,' + (-lean.ty * 11).toFixed(2) + 'px,0)';
      H.facets.style.transform = 'perspective(900px) translate3d(' + (lean.tx * 5).toFixed(2) + 'px,' + (lean.ty * 3).toFixed(2) + 'px,0) rotateY(' + (lean.tx * 2.4).toFixed(2) + 'deg) rotateX(' + (-lean.ty * 1.8).toFixed(2) + 'deg)';
      if (Math.abs(dl) > 0.004 || Math.abs(dxx) > 0.002 || Math.abs(dyy) > 0.002) busy = true;
    }
    if (busy && !d.hidden) requestAnimationFrame(loop); else loopOn = false;
  }
  function facetLean(el) { // lean toward the facet: further facet, deeper lean
    if (!H || !el) { lean.tgt = 0; lean.k = -1; return; }
    var r = el.getBoundingClientRect(), dx = (r.left + r.width / 2) - (H.sx + H.figBase);
    lean.k = +el.getAttribute('data-facet'); lean.tgt = (dx < 0 ? -1 : 1) * (2.3 + 3.3 * Math.min(1, Math.abs(dx) / H.sw));
  }
  function bindPointer() {
    if (STILL || FREEZE != null) return;
    if (FINE) {
      W.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        ptr.x = e.clientX; ptr.y = e.clientY;
        if (introDone) { var was = S ? S.tally : 0; ptr.near = ploughAt(e.clientX, e.clientY); if (S && S.tally > was + 3) hideChip(); }
        if (H && heroSeen) { lean.nx = clamp((e.clientX - H.sx) / H.sw * 2 - 1, -1, 1); lean.ny = clamp(e.clientY / W.innerHeight * 2 - 1, -1, 1); }
        startLoop();
      }, { passive: true });
      d.addEventListener('pointerleave', function () { liftPlough(); ptr.near = false; lean.nx = lean.ny = 0; startLoop(); });
      $$('.facet').forEach(function (a) {
        a.addEventListener('pointerenter', function () { facetLean(a); startLoop(); });
        a.addEventListener('pointerleave', function () { facetLean(null); startLoop(); });
        a.addEventListener('focus', function () { facetLean(a); startLoop(); });
        a.addEventListener('blur', function () { facetLean(null); startLoop(); });
      });
    }
    // thumbs: the scroll swipe itself is the stroke. Passive, never blocks scrolling.
    W.addEventListener('touchstart', function () { liftPlough(); }, { passive: true });
    W.addEventListener('touchmove', function (e) { if (!introDone) return; var t = e.touches[0]; if (t) ploughAt(t.clientX, t.clientY); }, { passive: true });
    W.addEventListener('touchend', function () { liftPlough(); }, { passive: true });
    if (!FINE) { // a tap equivalent of the hover lean
      $$('.facet').forEach(function (a) { a.addEventListener('touchstart', function () { if (!H) return; facetLean(a); lean.cur = lean.tgt; applyFig(); H.fig.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; setTimeout(function () { lean.cur = lean.tgt = 0; applyFig(); }, 420); }, { passive: true }); });
    }
    var hero = $('.hero');
    if (hero && 'IntersectionObserver' in W) new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; if (!heroSeen) { lean.nx = lean.ny = 0; } }, { rootMargin: '0px' }).observe(hero);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) { startLoop(); if (S) S.kick(); } });
  }

  /* ------------------------------------------------------------------ small behaviours */
  function copyButtons() {
    $$('.copy').forEach(function (b) {
      if (!navigator.clipboard && !d.execCommand) return; b.hidden = false; var label = b.textContent;
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-copy'), ok = function () { b.textContent = '已複製 ' + v; b.classList.add('is-done'); setTimeout(function () { b.textContent = label; b.classList.remove('is-done'); }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, function () { b.textContent = v; });
        else { var ta = d.createElement('textarea'); ta.value = v; d.body.appendChild(ta); ta.select(); try { d.execCommand('copy'); ok(); } catch (e) { b.textContent = v; } d.body.removeChild(ta); }
      });
    });
  }
  function pageWipe() {
    if (STILL || FREEZE != null) return;
    var w = d.createElement('div'); w.className = 'wipe'; w.setAttribute('aria-hidden', 'true'); d.body.appendChild(w);
    if (root.classList.contains('arriving')) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('arrived'); setTimeout(function () { root.classList.remove('arriving', 'arrived'); }, 480); }); });
    W.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('leaving', 'arriving', 'arrived'); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      var h = a.getAttribute('href'); if (!/^(publications|index)\.html/.test(h)) return;
      e.preventDefault(); try { sessionStorage.setItem('yk-wipe', '1'); } catch (er) { }
      root.classList.add('leaving'); setTimeout(function () { location.href = h; }, 330);
    });
  }

  /* publications: search + 9 years. Counts are computed from the markup. State lives in the URL (?q=&y=). */
  function publications() {
    var list = $('.finder__list'); if (!list) return;
    var input = $('#q'), pubs = $$('.pub', list), yrs = $$('.yr', list), btns = $$('.yb'), countEl = $('[data-count]'), bigEl = $('[data-total]'), empty = $('.finder__empty'), aside = $('.finder__aside');
    var total = pubs.length, state = { q: '', y: '' }, timer = 0;
    pubs.forEach(function (li) { li.__parts = $$('.pub__t,.pub__a,.pub__j', li).map(function (p) { return { el: p, html: p.innerHTML }; }); li.__text = li.textContent.toLowerCase(); });
    if (bigEl) bigEl.textContent = total;
    btns.forEach(function (a) {
      var y = a.getAttribute('data-year'); a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', y === '' ? 'true' : 'false');
      var n = y ? pubs.filter(function (p) { return p.getAttribute('data-year') === y; }).length : total; a.setAttribute('aria-label', (y || '全部') + '，' + n + ' 篇');
      a.addEventListener('click', function (e) { e.preventDefault(); state.y = (state.y === y) ? '' : y; apply(true); });
    });
    function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function mark(q) {
      var re = q ? new RegExp('(' + esc(q.replace(/&/g, '&amp;').replace(/</g, '&lt;')) + ')(?![^<]*>)', 'gi') : null;
      pubs.forEach(function (li) { li.__parts.forEach(function (p) { var h = re && !li.__out ? p.html.replace(re, '<mark>$1</mark>') : p.html; if (p.el.innerHTML !== h) p.el.innerHTML = h; }); });
    }
    function apply(push) {
      var q = state.q.trim().toLowerCase(), n = 0; clearTimeout(timer);
      pubs.forEach(function (li) {
        var ok = (!state.y || li.getAttribute('data-year') === state.y) && (!q || li.__text.indexOf(q) > -1);
        li.__out = !ok; if (ok) { n++; li.hidden = false; li.offsetWidth; li.classList.remove('is-aside'); } else li.classList.add('is-aside');
      });
      var settle = function () { pubs.forEach(function (li) { li.hidden = !!li.__out; }); yrs.forEach(function (s) { s.classList.toggle('is-empty', !$$('.pub', s).some(function (li) { return !li.__out; })); }); };
      if (STILL) settle(); else { yrs.forEach(function (s) { if ($$('.pub', s).some(function (li) { return !li.__out; })) s.classList.remove('is-empty'); }); timer = setTimeout(settle, 300); }
      mark(state.q.trim());
      btns.forEach(function (a) { a.setAttribute('aria-pressed', a.getAttribute('data-year') === state.y ? 'true' : 'false'); });
      if (countEl) countEl.textContent = n;
      if (bigEl && bigEl.textContent !== String(n)) { bigEl.textContent = n; bigEl.classList.remove('bump'); bigEl.offsetWidth; bigEl.classList.add('bump'); }
      if (empty) empty.hidden = n > 0;
      if (aside) { aside.hidden = n === total || n === 0; aside.removeAttribute('aria-hidden'); aside.textContent = '另外 ' + (total - n) + ' 篇先推到旁邊，清掉條件就回來。'; }
      if (push) { var p = []; if (state.q.trim()) p.push('q=' + encodeURIComponent(state.q.trim())); if (state.y) p.push('y=' + state.y); try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '')); } catch (e) { } }
    }
    if (input) {
      input.addEventListener('input', function () { state.q = input.value; apply(true); });
      d.addEventListener('keydown', function (e) { if (e.key === '/' && d.activeElement !== input) { e.preventDefault(); input.focus(); } else if (e.key === 'Escape' && d.activeElement === input) { input.value = ''; state.q = ''; apply(true); } });
    }
    var m = /[?&]q=([^&]*)/.exec(qs), my = /[?&]y=(20\d\d)/.exec(qs);
    if (m) { try { state.q = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { } if (input) input.value = state.q; }
    if (my) state.y = my[1];
    if (state.q || state.y) apply(false);
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    pill(); copyButtons(); publications(); pageWipe();
    setupSnow();
    H = heroGeo();
    if (H && heroF) heroF.onbuild = function () { if (introDone || STILL) { H = heroGeo(); heroFinalSnow(); } };
    if (!H) { introDone = true; root.classList.add('intro-done'); }
    else if (STILL) { heroFinalSnow(); introDone = true; root.classList.add('intro-done'); }
    else if (FREEZE != null) { freezeIntro(FREEZE); }
    else { if (heroF && heroF.cv) heroF.cv.style.opacity = '0'; runIntro(); }
    if (S && S.ok) S.flush();
    bindPointer();
    var rz = 0, lw = W.innerWidth;
    W.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (W.innerWidth === lw) return; lw = W.innerWidth; if (introRunning) finishIntro(); if (H) H = heroGeo(); if (S && S.ok) S.rebuildAll(); if (H && !heroF) { } }, 220); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (S && S.refont) S.refont(); });
    ready();
  }
  // fonts before pixels, but never wait long: the name is DOM text and already on screen
  var started = false, go = function () { if (started) return; started = true; try { boot(); } catch (e) { if (W.console) console.error(e); root.classList.remove('anim'); root.classList.add('still', 'failsafe'); ready(); } };
  if (d.fonts && d.fonts.load) { Promise.race([d.fonts.load('900 100px "Chiron GoRound TC"', '林彥光資料科學家NA-1999#/ULL?'), new Promise(function (r) { setTimeout(r, FREEZE != null ? 1500 : 700); })]).then(go, go); } else go();
})();
