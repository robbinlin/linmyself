/* snow.js — the one engine of this build.
   A low-resolution height field per snow zone (CPU, Float32Array), shaded by ONE shared WebGL2 program
   (warm key light from the upper right, periwinkle lee side, cast shadow on the ground) and blitted into a
   2D canvas that lives INSIDE its zone, UNDER the DOM. Ploughing moves volume: it is taken out of the lane
   and heaped on a ridge beside/ahead of the blade. Draws only when dirty. No WebGL2 = static baked strips. */
(function () {
  'use strict';
  var Snow = window.Snow = { ok: false, fields: [], tally: 0, still: false };
  var gl, glc, prog, texH, texD, U = {}, raf = 0, detailFont = '';

  /* ---------------- noise ---------------- */
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }
  function vnoise(x, y, s, px) { // value noise; px = optional period in x (lattice units) so tiles wrap
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var x0 = ix, x1 = ix + 1; if (px) { x0 = ((x0 % px) + px) % px; x1 = ((x1 % px) + px) % px; }
    var a = hash(x0, iy, s), b = hash(x1, iy, s), c = hash(x0, iy + 1, s), d = hash(x1, iy + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function fbm(x, y, s, px) { return vnoise(x, y, s, px) * 0.55 + vnoise(x * 2.03, y * 2.03, s + 3, px ? px * 2 : 0) * 0.29 + vnoise(x * 4.1, y * 4.1, s + 7, px ? px * 4 : 0) * 0.16; }
  function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  Snow.fbm = fbm; Snow.sstep = sstep;

  /* ---------------- GL ---------------- */
  var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    '#version 300 es', 'precision highp float;',
    'uniform sampler2D uH,uD;uniform vec2 uRes,uF,uCss,uOrg;uniform vec3 uG;uniform vec4 uSh;uniform float uTok;',
    'out vec4 o;',
    'const vec3 L=vec3(.565,-.515,.645);',
    'float H(vec2 c){c-=.5;vec2 i=floor(c),f=c-i;f=f*f*(3.-2.*f);return texture(uH,(i+.5+f)/uF).r;}',
    'void main(){',
    ' vec2 uv=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes;',
    ' vec2 c=uv*uF; vec2 w=uv*uCss+uOrg;',
    ' vec4 d=texture(uD,w/512.);',
    ' float h=H(c);',
    ' float cov=smoothstep(.07,.17,h+(d.g-.5)*.07);',
    ' float e=.85;',
    ' vec2 gr=vec2(H(c+vec2(e,0.))-H(c-vec2(e,0.)),H(c+vec2(0.,e))-H(c-vec2(0.,e)))/(2.*e);',
    ' vec2 tg=vec2(texture(uD,(w+vec2(1.3,0.))/512.).r-texture(uD,(w-vec2(1.3,0.))/512.).r,texture(uD,(w+vec2(0.,1.3))/512.).r-texture(uD,(w-vec2(0.,1.3))/512.).r);',
    ' vec2 gg=vec2(texture(uD,(w+vec2(1.5,0.))/512.).g-d.g,texture(uD,(w+vec2(0.,1.5))/512.).g-d.g);',
    ' float thick=smoothstep(.08,.55,h);',
    ' vec3 n=normalize(vec3(-(gr*2.7+tg*uTok*thick+gg*.42),1.));',
    ' float ndl=dot(n,L);',
    ' float sh=0.; vec2 ld=normalize(L.xy);',
    ' for(int i=1;i<=12;i++){float t=float(i)*.8;float hh=H(c+ld*t);sh+=smoothstep(0.,.42,hh-h-.15*t)*(1.-float(i)/15.);}',
    ' sh=smoothstep(0.,1.,clamp(sh*.36,0.,1.));',
    ' vec3 lit=vec3(1.,.976,.93),warm=vec3(1.,.87,.70),cool=vec3(.70,.755,.945);',
    ' float dif=smoothstep(.22,.72,ndl);',
    ' vec3 col=mix(cool,lit,dif);',
    ' col=mix(col,warm,smoothstep(.78,.97,ndl)*.62);',
    ' col=mix(col,cool*.95,sh*.66);',
    ' col=mix(col,warm,(1.-dif)*.10);',
    ' float bnc=(1.-smoothstep(.04,.30,H(c-ld*2.4)))*(1.-dif);',
    ' col=mix(col,mix(uG,vec3(1.,.93,.82),.58),bnc*.62);',
    ' col=mix(col,mix(uG,warm,.55),(1.-thick)*.5);',
    ' col+=step(.988,d.b)*smoothstep(.5,.85,ndl)*(1.-sh)*.3;',
    ' float gs=max(sh*.9,smoothstep(.0,.07,h)*.5)*uSh.a*(1.-cov);',
    ' o=vec4(col*cov+uSh.rgb*gs,cov+gs);',
    '}'].join('\n');

  function initGL() {
    try {
      glc = document.createElement('canvas'); glc.width = 16; glc.height = 16;
      gl = glc.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
      if (!gl) return false;
      var sh = function (t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uH', 'uD', 'uRes', 'uF', 'uCss', 'uOrg', 'uG', 'uSh', 'uTok'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
      texH = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texH);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      texD = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texD);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.uniform1i(U.uH, 0); gl.uniform1i(U.uD, 1);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      buildDetail();
      glc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); Snow.ok = false; Snow.fields.forEach(function (f) { f.fail(); }); });
      return true;
    } catch (err) { if (window.console) console.warn('snow: WebGL2 unavailable, static strips stay', err); return false; }
  }

  /* detail texture: R = embossed dirty-data tokens, G = fine grain, B = sparkle seeds. 512 css px, tiles. */
  var TOKENS = ['NA', '-1', '999', '#N/A', 'NULL', '?', 'NA', '-1', '999', '#N/A'];
  function buildDetail() {
    var S = 512, c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    detailFont = (document.fonts && document.fonts.check('900 16px "Chiron GoRound TC"', 'NA')) ? '"Chiron GoRound TC"' : '';
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    try { x.filter = 'blur(1.1px)'; } catch (e) { }
    var k = 0;
    for (var gy = 0; gy < 6; gy++) for (var gx = 0; gx < 5; gx++) {
      var r1 = hash(gx, gy, 11), r2 = hash(gx, gy, 12), r3 = hash(gx, gy, 13), r4 = hash(gx, gy, 14);
      var px = (gx + 0.2 + r1 * 0.6) * S / 5, py = (gy + 0.2 + r2 * 0.6) * S / 6, t = TOKENS[(k++ * 7 + gy) % TOKENS.length], sz = 15 + r3 * 9;
      x.font = '900 ' + sz + 'px ' + (detailFont || 'system-ui') + ',sans-serif';
      for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) { x.save(); x.translate(px + ox * S, py + oy * S); x.rotate((r4 - 0.5) * 0.9); x.globalAlpha = 0.55 + r3 * 0.45; x.fillText(t, 0, 0); x.restore(); }
    }
    var id = x.getImageData(0, 0, S, S), d = id.data, i, j;
    // grain: smooth-ish random, tiles because it is per-texel
    var g = new Float32Array(S * S); for (i = 0; i < S * S; i++) g[i] = hash(i % S, (i / S) | 0, 5);
    for (j = 0; j < S; j++) for (i = 0; i < S; i++) {
      var a = g[j * S + i], b = g[j * S + (i + 1) % S], cc = g[((j + 1) % S) * S + i], dd = g[((j + 1) % S) * S + (i + 1) % S];
      var lump = vnoise(i / 9, j / 9, 21, Math.round(S / 9)) * 0.5 + vnoise(i / 3.5, j / 3.5, 22, 0) * 0.2;
      var o = (j * S + i) * 4; d[o + 1] = Math.round(((a + b + cc + dd) / 4 * 0.45 + lump * 0.8) * 255); d[o + 2] = Math.round(hash(i, j, 9) * 255); d[o + 3] = 255;
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texD);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  }
  Snow.refont = function () { // called once the real face is in: re-emboss the tokens in it
    if (!Snow.ok || detailFont) return; buildDetail(); if (!detailFont) return; Snow.fields.forEach(function (f) { f.dirty = true; }); kick();
  };

  /* ---------------- Field ---------------- */
  function Field(el, opt) {
    opt = opt || {};
    this.el = el; this.kind = opt.kind || el.getAttribute('data-snow') || 'seam'; this.paint = opt.paint || null;
    this.seed = opt.seed != null ? opt.seed : (Snow.fields.length * 17 + 3);
    this.ground = opt.ground || [1, 0.76, 0.1]; this.shadow = opt.shadow || [0.50, 0.24, 0.05, 0.30]; this.tok = opt.tok != null ? opt.tok : 1.5;
    this.period = opt.period || 0; this.dprCap = opt.dpr || 1.5; this.parts = []; this.visible = true; this.dirty = true; this.dead = false; this.cleared = 0;
    this.pad = +(el.getAttribute('data-snow-pad') || 0);
    this.cv = document.createElement('canvas'); this.cv.className = 'snowcv'; this.cv.setAttribute('aria-hidden', 'true');
    this.ctx = this.cv.getContext('2d');
    el.insertBefore(this.cv, el.firstChild);
    this.resize(); Snow.fields.push(this);
  }
  Field.prototype.resize = function () {
    var r = this.el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    this.w = r.width; this.h = r.height + this.pad;
    if (this.pad) { this.cv.style.top = -this.pad + 'px'; this.cv.style.height = 'calc(100% + ' + this.pad + 'px)'; }
    this.cell = Math.max(3, Math.min(5.5, Math.max(this.w, this.h * 1.2) / 330));
    this.fw = Math.ceil(this.w / this.cell) + 1; this.fh = Math.ceil(this.h / this.cell) + 1;
    this.H = new Float32Array(this.fw * this.fh); this.keep = new Uint8Array(this.fw * this.fh);
    var dpr = Math.min(window.devicePixelRatio || 1, this.dprCap);
    this.pw = Math.round(this.w * dpr); this.ph = Math.round(this.h * dpr); this.cv.width = this.pw; this.cv.height = this.ph;
    this.build();
  };
  Field.prototype.build = function () {
    this.H.fill(0); this.keep.fill(0); this.cleared = 0;
    var er0 = this.el.getBoundingClientRect(), self = this, er = { left: er0.left, top: er0.top - this.pad };
    // lanes that must stay clear: every [data-clear] descendant, with a little margin
    Array.prototype.forEach.call(this.el.querySelectorAll('[data-clear]'), function (c) {
      var r = c.getBoundingClientRect(), m = +(c.getAttribute('data-clear') || 10);
      self.markKeep((r.left - er.left - m) / self.cell, (r.top - er.top - m) / self.cell, (r.right - er.left + m) / self.cell, (r.bottom - er.top + m) / self.cell);
    });
    (this.paint || PAINT[this.kind] || PAINT.seam)(this);
    this.H0 = new Float32Array(this.H); this.dirty = true;
  };
  Field.prototype.markKeep = function (x0, y0, x1, y1) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.fw - 1, Math.ceil(x1)); y1 = Math.min(this.fh - 1, Math.ceil(y1));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) this.keep[y * this.fw + x] = 1;
  };
  Field.prototype.rect = function () { var r = this.el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top - this.pad, bottom: r.bottom }; };
  Field.prototype.fail = function () { this.dead = true; this.el.classList.remove('live'); this.el.classList.add('fallback'); if (this.cv.parentNode) this.cv.parentNode.removeChild(this.cv); };

  /* generic plough: a blade of half-width r (cells) dragged from a to b. Snow leaves the lane and is heaped ahead and beside. */
  Field.prototype.plough = function (ax, ay, bx, by, r, user) {
    var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy); if (len < 0.01) return 0;
    var ux = dx / len, uy = dy / len, rw = Math.max(2.4, r * 0.7), R = r + rw, fw = this.fw, fh = this.fh, H = this.H;
    var x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(fw - 1, Math.ceil(Math.max(ax, bx) + R));
    var y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(fh - 1, Math.ceil(Math.max(ay, by) + R));
    var vol = 0, sumW = 0, x, y, i, px, py, t, cx, cy, d, k, n = 0;
    var ws = [], wi = [];
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      px = x - ax; py = y - ay; t = px * ux + py * uy; var tc = Math.max(0, Math.min(len, t)); cx = px - ux * tc; cy = py - uy * tc; d = Math.sqrt(cx * cx + cy * cy); i = y * fw + x;
      if (d < r) {
        k = 1 - sstep(r - 1.6, r, d); var rem = H[i] * k;
        if (rem > 0) { if (H[i] >= 0.1 && H[i] - rem < 0.1) n++; H[i] -= rem; vol += rem; }
      } else if (d < R && t > -r * 0.35 && !this.keep[i]) {
        var q = (d - r) / rw, w = (q < 0.35 ? q / 0.35 : (1 - q) / 0.65); w *= (t > len ? 1.5 : 0.8) * (0.45 + hash(x, y, 31) * 1.1) * Math.min(1, y / 7);
        if (w > 0) { ws.push(w); wi.push(i); sumW += w; }
      }
    }
    if (vol > 0 && sumW > 0) { var s = vol * 0.92 / sumW; for (k = 0; k < wi.length; k++) { H[wi[k]] = Math.min(2.6, H[wi[k]] + ws[k] * s); } }
    if (n) { this.cleared += n; if (user) Snow.tally += n; }
    if (vol > 0.001) { this.dirty = true; kick(); }
    return vol;
  };
  /* particles: dirty-data tokens that spray ahead of a blade. Drawn on the zone's own canvas, i.e. still under the DOM. */
  Field.prototype.spray = function (x, y, vx, vy, n, seedBase) {
    for (var i = 0; i < n; i++) {
      var s = (seedBase || 0) + i * 3.1 + this.parts.length, a = hash(s, 1, 40), b = hash(s, 2, 41), c = hash(s, 3, 42);
      this.parts.push({ x: x, y: y, vx: vx * (0.55 + a * 0.9) + (b - 0.5) * 120, vy: vy * (0.6 + c) - 60 - b * 160, r: (a - 0.5) * 1.4, vr: (c - 0.5) * 7, life: 0, max: 0.55 + b * 0.5, t: TOKENS[(Math.floor(a * 97) + i) % TOKENS.length], sz: 12 + c * 12 });
    }
    if (this.parts.length > 90) this.parts.splice(0, this.parts.length - 90);
    this.dirty = true; kick();
  };
  Field.prototype.stepParts = function (dt) {
    for (var i = this.parts.length - 1; i >= 0; i--) { var p = this.parts[i]; p.life += dt; if (p.life > p.max) { this.parts.splice(i, 1); continue; } p.vy += 520 * dt; p.vx *= (1 - 1.6 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
    if (this.parts.length) this.dirty = true;
  };
  Field.prototype.draw = function () {
    if (!Snow.ok || this.dead || !this.pw) return;
    var W = this.pw, Hh = this.ph;
    if (glc.width < W || glc.height < Hh) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, Hh); }
    gl.viewport(0, 0, W, Hh);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texH);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, this.fw, this.fh, 0, gl.RED, gl.FLOAT, this.H);
    gl.uniform2f(U.uRes, W, Hh); gl.uniform2f(U.uF, this.fw, this.fh); gl.uniform2f(U.uCss, (this.fw) * this.cell, (this.fh) * this.cell * 1);
    gl.uniform2f(U.uOrg, this.orgX || 0, this.orgY || (this.seed * 37 % 512));
    gl.uniform3f(U.uG, this.ground[0], this.ground[1], this.ground[2]); gl.uniform4f(U.uSh, this.shadow[0], this.shadow[1], this.shadow[2], this.shadow[3]); gl.uniform1f(U.uTok, this.tok);
    gl.scissor(0, 0, W, Hh); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    var c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, Hh);
    // the field covers fw*cell x fh*cell css px, slightly more than the zone: draw it at that size so cells stay square
    var sx = (this.fw * this.cell) / this.w, sy = (this.fh * this.cell) / this.h;
    c.drawImage(glc, 0, glc.height - Hh, W, Hh, 0, 0, W * sx, Hh * sy);
    if (this.parts.length) {
      var k = W / this.w; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (var i = 0; i < this.parts.length; i++) {
        var p = this.parts[i], a = 1 - p.life / p.max; c.save(); c.translate(p.x * k, p.y * k); c.rotate(p.r); c.globalAlpha = Math.min(1, a * 1.6);
        c.font = '900 ' + (p.sz * k) + 'px "Chiron GoRound TC",sans-serif'; c.fillStyle = 'rgba(150,84,10,.35)'; c.fillText(p.t, 0, 1.5 * k); c.fillStyle = '#FFF8EC'; c.fillText(p.t, 0, 0); c.restore();
      }
    }
    this.dirty = false;
    if (!this.live) { this.live = true; this.el.classList.add('live'); }
  };

  /* ---------------- painters: where the snow lies at rest ---------------- */
  var PAINT = {
    // a bank lying across a seam between two sections: thick in places, thin in others, never a straight strip
    seam: function (f) {
      var fw = f.fw, fh = f.fh, s = f.seed, P = f.period ? Math.round(f.period / 26) : 0, sc = f.period ? (P / fw) : (1 / 26), x, y;
      for (x = 0; x < fw; x++) {
        var u = x * sc, yc = fh * (0.5 + (fbm(u * 0.7, 1.3, s, P ? Math.round(P * 0.7) || 1 : 0) - 0.5) * 0.3), T = fh * (0.13 + 0.26 * fbm(u * 1.15, 7.7, s + 1, P ? Math.round(P * 1.15) || 1 : 0));
        for (y = 0; y < fh; y++) {
          var v = 1 - Math.abs(y - yc) / T + (fbm(u * 4, y * sc * 4 + 3, s + 2, P ? P * 4 : 0) - 0.5) * 0.9;
          if (v <= 0) continue;
          var body = sstep(0, 0.55, v), lump = 0.62 + 0.75 * fbm(u * 2.2, y * sc * 2.2, s + 5, P ? Math.round(P * 2.2) || 1 : 0);
          f.H[y * fw + x] = f.keep[y * fw + x] ? 0 : body * lump * (0.8 + 0.5 * sstep(0.2, 1, v));
        }
      }
    },
    // hero yard before the plough: a low bank across the whole lower band, lumpy top edge
    hero: function (f) {
      var fw = f.fw, fh = f.fh, s = f.seed, x, y;
      for (x = 0; x < fw; x++) {
        var top = f.pad / f.cell + 3.5 + (fh - f.pad / f.cell) * 0.13 * fbm(x / 22, 0.5, s) + 2.2 * fbm(x / 6, 2.5, s + 1);
        for (y = 0; y < fh; y++) {
          var v = (y - top) / 4.5 + (fbm(x / 7, y / 7, s + 2) - 0.5) * 1.1; if (v <= 0) continue;
          f.H[y * fw + x] = sstep(0, 1, v) * (0.72 + 0.6 * fbm(x / 13, y / 9, s + 5) + 0.25 * sstep(0, 5, y - top) * fbm(x / 30, y / 30, s + 9));
        }
      }
    }
  };
  Snow.PAINT = PAINT;

  /* ---------------- loop: only while something is dirty ---------------- */
  function frame() {
    raf = 0; var again = false;
    for (var i = 0; i < Snow.fields.length; i++) { var f = Snow.fields[i]; if (f.dead) continue; if (f.dirty && f.visible) { f.draw(); } if (f.parts.length && f.visible && !f.external) { f.stepParts(1 / 60); again = true; } }
    if (again && !document.hidden) kick();
  }
  function kick() { if (!raf && Snow.ok) raf = requestAnimationFrame(frame); }
  Snow.kick = kick;
  Snow.flush = function () { for (var i = 0; i < Snow.fields.length; i++) { var f = Snow.fields[i]; if (!f.dead && f.dirty) f.draw(); } };

  Snow.init = function () { if (Snow.ok) return true; Snow.ok = initGL(); return Snow.ok; };
  Snow.Field = Field;
  Snow.add = function (el, opt) { if (!Snow.ok) { el.classList.add('fallback'); return null; } try { return new Field(el, opt); } catch (e) { el.classList.add('fallback'); return null; } };
  Snow.rebuildAll = function () { Snow.fields.forEach(function (f) { if (!f.dead) { f.resize(); if (f.onbuild) f.onbuild(f); } }); kick(); };
})();
