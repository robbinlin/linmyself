# python3 tools/paint_layers.py [--sim]        (run from builds/a-poster; ≈ 30 s; deterministic; needs numpy, scipy, PIL, scikit-image)
# Offline layers for the #life self-painting watercolour. Everything is derived from the real picture
# (site/img/life-watercolor.webp), so the drawing and the washes sit on the shapes of the finished painting.
#
#   site/img/life-wc-pencil.webp  1600x900 RGBA  the under-drawing: graphite colour, alpha = how much graphite.
#        Contour strokes (colour-gradient edges, traced into polylines, split at corners, smoothed, straight ones ruled
#        with a little overshoot), ruled construction lines for the building (Hough on the painting's own thin pencil
#        lines), hair flicks along the hair's direction. Pressure tapers and wanders along each stroke; paper tooth
#        breaks the light lines.
#   site/img/life-wc-wash1.webp   1280x720 RGB   first washes: one flat, pale, simplified colour per area (posterised:
#        k-means in Lab, median colour per area), slightly mis-registered, darker wet edge, white paper between areas.
#   site/img/life-wc-wash2.webp   1280x720 RGB   the second, deeper glazes that sit inside the first washes (same rules).
#        Both are drawn with `multiply`; white = no paint. Together they carry 62 % of the final pigment.
#   site/img/life-wc-time.webp    640x720 RGB lossless. Top half: R = pencil, G = wash 1, B = wash 2; bottom half:
#        R=G=B = the finished picture. Value/255 = the moment (0..1 of that layer's phase) the pixel is reached.
#        Pencil: time runs along each stroke (big shapes first, every line grows from one end). Washes: each area blooms
#        from a few seed points (geodesic distance through a noisy speed field = irregular fronts); far from the two
#        faces first, light before dark. Finished picture: the same order as wash 1, the two faces last (the child's,
#        then the man's), each face settling as a whole.
# --sim also writes shots/lf-sim-sheet.jpg: the same compositing maths as app.js `Paint.render`, frames across progress.
import sys, os, time, pickle
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
from scipy.interpolate import CubicSpline
from skimage import color
from skimage.morphology import skeletonize
from skimage.graph import MCP_Geometric
from skimage.transform import probabilistic_hough_line
from skimage.draw import polygon2mask

t00 = time.time()
SRC = 'site/img/life-watercolor.webp'
OUT = 'site/img/life-wc-%s.webp'
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32) / 255.0
H, W, _ = im.shape                                   # 900 x 1600
TW, TH = 640, 360                                    # time-map size
PAPER = np.array([251, 250, 244], np.float32) / 255  # the painting's own paper white (app.js uses the same)
GRAPH = (71, 70, 76)                                 # graphite
FOC = np.array([[1010., 310.], [750., 420.]])        # the two faces (x, y): man, child
STRENGTH = 0.62                                      # how much of the final pigment the two washes carry
# phases of progress p (must match app.js): pencil, wash 1, wash 2, finished picture
PH = dict(pen=(0.0, 0.27), w1=(0.18, 0.45), w2=(0.33, 0.60), det=(0.48, 0.90))     # then .90..94 the canvas dissolves into the <img>, .94..1 the finished picture is held


def vnoise(h, w, cell, seed, octaves=1):
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        c = max(2, int(cell / (2 ** o)))
        g = np.random.RandomState(seed + 17 * o).rand(h // c + 3, w // c + 3).astype(np.float32)
        out += amp * nd.zoom(g, c, order=3)[:h, :w]; tot += amp; amp *= 0.5
    out /= tot
    return (out - out.min()) / (out.max() - out.min() + 1e-6)


def resize(a, size, mode=Image.BILINEAR):            # float array -> float array, size = (w, h)
    f = lambda x: np.asarray(Image.fromarray(x.astype(np.float32), 'F').resize(size, mode))
    return f(a) if a.ndim == 2 else np.stack([f(a[..., c]) for c in range(a.shape[2])], -1)


def pm(poly): return polygon2mask((H, W), np.array([(y, x) for x, y in poly]))


# hand-marked face zones (man, child): inside them the pencil keeps only the essentials (hand-placed below), wash 1 is
# one flat skin tone, wash 2 at most one soft shadow shape (stage 5: no patchwork, no crease lines in a face)
Z_FACE_M = pm([(832,250),(855,195),(900,160),(970,145),(1060,150),(1090,140),(1135,150),(1155,200),(1150,250),(1168,320),(1178,380),(1165,430),(1120,452),(1040,455),(980,440),(910,405),(860,365),(838,310)])
Z_FACE_C = pm([(686,400),(700,370),(730,352),(770,350),(810,365),(840,395),(845,425),(878,430),(878,470),(845,478),(810,495),(760,502),(715,492),(695,465)])
# the two open, laughing mouths (same points as the hand-placed pencil outlines below): wash 2 puts one darker warm tone inside
MOUTH_M = [(1020,407),(1040,385),(1070,365),(1100,350),(1113,358),(1116,386),(1104,411),(1078,425),(1049,422),(1026,413)]
MOUTH_C = [(715,440),(737,434),(757,440),(763,453),(751,467),(730,467),(717,452)]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
dfoc = np.minimum(np.hypot(xx - FOC[0, 0], yy - FOC[0, 1]), np.hypot(xx - FOC[1, 0], yy - FOC[1, 1]))
near = 1 - np.clip(dfoc / 900.0, 0, 1)               # 1 at the faces, 0 far away
nearT = resize(near, (TW, TH))

# ═══════════════════════════ 1. washes: nested flat glazes per hue family ═══════════════════════════
rs = np.random.RandomState(20261207)
S = 2
smh = np.clip(resize(im, (W // S, H // S), Image.LANCZOS), 0, 1)
a = smh
for _ in range(2): a = np.stack([nd.median_filter(a[..., c], size=9) for c in range(3)], -1)
labS = color.rgb2lab(a).astype(np.float32)
hS, wS = labS.shape[:2]
K = 18
wgt = np.array([0.8, 1, 1], np.float32)
cen, _ = kmeans2(labS[::2, ::2].reshape(-1, 3) * wgt, K, minit='++', seed=7, iter=60)
feat = labS.reshape(-1, 3) * wgt
lb = np.empty(feat.shape[0], np.int32)
for i in range(0, feat.shape[0], 60000): lb[i:i + 60000] = ((feat[i:i + 60000, None, :] - cen[None]) ** 2).sum(-1).argmin(1)
lb = lb.reshape(hS, wS)
lb = np.stack([nd.gaussian_filter((lb == k).astype(np.float32), 2.2) for k in range(K)], 0).argmax(0)   # calm outlines
med = np.array([np.median(smh[lb == k], axis=0) if (lb == k).any() else [1, 1, 1] for k in range(K)], np.float32)
labm = color.rgb2lab(med[None])[0]
Lc, Cc, hc = labm[:, 0], np.hypot(labm[:, 1], labm[:, 2]), np.degrees(np.arctan2(labm[:, 2], labm[:, 1])) % 360


def family(L, C, h):
    if L > 94.5 and C < 9: return 'paper'                        # left white
    if L > 90.5 and C < 14 and 40 < h < 130: return 'warm'       # cream: the lightest warm level
    if C < 8.5: return 'grey'
    if 10 <= h <= 84: return 'warm'
    if 84 < h <= 160: return 'olive'
    if 200 <= h <= 320: return 'blue'
    return 'grey'


fams = {}
for k in range(K):
    f = family(Lc[k], Cc[k], hc[k])
    if f != 'paper': fams.setdefault(f, []).append(k)
for f in fams: fams[f].sort(key=lambda k: -Lc[k])                # light -> dark: each level is glazed inside the one before


def light(c): return 1 - STRENGTH * (1 - c)


def fill_small_holes(m, amax):
    inv = ~m; lab_, n = nd.label(inv)
    if n == 0: return m
    small = np.zeros(n + 1, bool); small[1:] = nd.sum(inv, lab_, range(1, n + 1)) < amax
    return m | small[lab_]


lbF = nd.zoom(lb, S, order=0)[:H, :W]
wob = vnoise(H, W, 40, 31, 2) - 0.5                              # outline wobble
pool = vnoise(H, W, 90, 32, 3)                                   # pigment pooling inside a wash
grain = vnoise(H, W, 3, 33)                                      # paper tooth
cost = np.exp(1.5 * (vnoise(TH, TW, 26, 34, 3) - 0.5) + 0.7 * (vnoise(TH, TW, 7, 35, 2) - 0.5)).astype(np.float32)   # bloom speed
W1 = np.ones((H, W, 3), np.float32); W2 = np.ones((H, W, 3), np.float32)
comps = []
sx, sy = TW / W, TH / H
LIGHT_L = 84.0                                                   # levels at least this light belong to the first wash
for f, ks in fams.items():
    parent_lab = None; parent_col = None
    for j, k in enumerate(ks):
        first = (j == 0) or (Lc[k] >= LIGHT_L)
        cum = np.isin(lb, ks[j:]).astype(np.float32)             # this level and everything darker in the family
        base = fill_small_holes(nd.gaussian_filter(nd.zoom(cum, S, order=1)[:H, :W], 2.0) > 0.5, 1500)
        gap = (2.4 if j == 0 else 1.2) + 2.0 * wob                # px eroded: white paper left between areas
        mask = nd.binary_opening(nd.distance_transform_edt(base) > np.maximum(gap, 0.3), iterations=2)
        lab_, n = nd.label(mask)
        if n == 0: continue
        areas = nd.sum(mask, lab_, range(1, n + 1)); objs = nd.find_objects(lab_)
        this_col = {}
        for ci in range(n):
            if areas[ci] < (520 if j == 0 else 1300): continue          # (stage 5) no tiny nested glazes: they read as dark dots
            sl = objs[ci]; pad = 14
            y0, y1 = max(0, sl[0].start - pad), min(H, sl[0].stop + pad); x0, x1 = max(0, sl[1].start - pad), min(W, sl[1].stop + pad)
            m = lab_[y0:y1, x0:x1] == (ci + 1)
            own = m & (lbF[y0:y1, x0:x1] == k)
            tgt = np.median(im[y0:y1, x0:x1][own], axis=0) if own.sum() > 30 else med[k]     # simplified colour: the median
            if j == 0: tau = light(tgt)
            else:                                                 # a glaze only adds what its parent lacks
                pl = parent_lab[y0:y1, x0:x1][m]; pl = pl[pl > 0]
                pc = parent_col.get(int(np.bincount(pl).argmax()), None) if len(pl) else None
                if pc is None: pc = med[ks[j - 1]]
                tau = np.clip(light(tgt) / np.maximum(light(pc), 1e-3), 0.05, 1.0)
            this_col[ci + 1] = tgt
            off = np.clip(rs.randn(2) * (3.6 if j == 0 else 2.4), -7, 7)                    # mis-registration
            ms = nd.shift(m.astype(np.float32), off, order=1, mode='constant') > 0.5
            d = nd.distance_transform_edt(ms)
            rim = (0.6 if j == 0 else 0.38) * np.exp(-d / 2.4) * (d > 0)                    # pigment dries darker at the edge
            D = np.clip(d / 1.3, 0, 1) * (1 + rim) * (0.82 + 0.36 * pool[y0:y1, x0:x1]) * (0.93 + 0.14 * grain[y0:y1, x0:x1])
            (W1 if first else W2)[y0:y1, x0:x1] *= np.exp(D[..., None] * np.log(tau)[None, None, :])
            ty0, ty1, tx0, tx1 = int(y0 * sy), int(np.ceil(y1 * sy)), int(x0 * sx), int(np.ceil(x1 * sx))
            mt = np.asarray(Image.fromarray((ms * 255).astype(np.uint8)).resize((tx1 - tx0, ty1 - ty0), Image.BILINEAR)) > 110
            if mt.sum() < 4: continue
            dt = nd.distance_transform_edt(mt)
            seeds = [np.unravel_index(np.argmax(dt), dt.shape)]   # a few seed points: deepest point, then far-apart ones
            pts = np.argwhere(mt); dmin = np.hypot(pts[:, 0] - seeds[0][0], pts[:, 1] - seeds[0][1])
            while dmin.max() > 95 and len(seeds) < 7:
                i = np.argmax(dmin * (0.5 + dt[pts[:, 0], pts[:, 1]] / (dt.max() + 1e-6)))
                seeds.append((pts[i, 0], pts[i, 1])); dmin = np.minimum(dmin, np.hypot(pts[:, 0] - pts[i, 0], pts[:, 1] - pts[i, 1]))
            comps.append(dict(level=j, first=first, bbox=(ty0, ty1, tx0, tx1), mask=mt, seeds=seeds, L=float(Lc[k]), costw=cost[ty0:ty1, tx0:tx1]))
        parent_lab = lab_; parent_col = this_col
print('wash areas: %d first, %d second  (%.1fs)' % (sum(c['first'] for c in comps), sum(not c['first'] for c in comps), time.time() - t00))

# faces: wash 1 = one flat warm skin tone (a little bare paper as the highlight), wash 2 = one soft shadow shape
skin_ks = [k for k in range(K) if family(Lc[k], Cc[k], hc[k]) in ('warm', 'paper')]
Lfull = color.rgb2lab(im)[..., 0].astype(np.float32)
faces = []
for zone, seedw in ((Z_FACE_M, 0), (Z_FACE_C, 1)):
    sk = np.isin(lbF, skin_ks) & zone
    sk = nd.binary_closing(sk, iterations=13) & zone                              # also closes the narrow slot at the outer corner of an eye (it showed as a white notch)
    sk = nd.binary_fill_holes(sk)
    sk = nd.binary_opening(sk, iterations=4)
    lab_, n = nd.label(sk); sk = lab_ == (1 + int(np.argmax(nd.sum(sk, lab_, range(1, n + 1)))))
    sk = nd.gaussian_filter(sk.astype(np.float32), 4.0) > 0.5
    Lz = Lfull[sk]; mid = sk & (Lfull > np.percentile(Lz, 35)) & (Lfull < np.percentile(Lz, 92))
    tone = np.median(im[mid], axis=0)                                            # a light, friendly skin tone
    clear = nd.binary_dilation(sk, iterations=5) & (zone | sk)
    W1[clear] = 1.0; W2[clear] = 1.0                                             # no posterised blobs inside a face
    off = np.array([2.5, -2.0]) if seedw == 0 else np.array([-2.0, 2.0])          # slightly off the pencil
    gap = 2.2 + 1.5 * wob
    ms = nd.shift(sk.astype(np.float32), off, order=1) > 0.5
    d = nd.distance_transform_edt(ms); ms = d > np.maximum(gap, 0.3)
    Lb = nd.gaussian_filter(Lfull, 7)
    hl = ms & (Lb > np.percentile(Lb[sk], 96.5)) & (Lb > 84)                      # bare paper: the brightest highlight only
    hl = nd.binary_opening(hl, iterations=3)
    if hl.any():
        lab_, n = nd.label(hl); a_ = np.atleast_1d(nd.sum(hl, lab_, range(1, n + 1))); hl = (lab_ == 1 + int(np.argmax(a_))) if a_.max() >= 260 else np.zeros_like(hl)
    hlS = nd.gaussian_filter(hl.astype(np.float32), 2.5)
    d = nd.distance_transform_edt(ms)
    rim = 0.45 * np.exp(-d / 2.4) * (d > 0)
    D = np.clip(d / 1.3, 0, 1) * (1 + rim) * (0.90 + 0.20 * pool) * (0.95 + 0.10 * grain) * (1 - 0.9 * hlS)
    W1 *= np.exp(D[..., None] * np.log(light(tone))[None, None, :])
    # one soft shadow: the largest darker area of the face (under the fringe / along the jaw), much simplified
    Lb2 = nd.gaussian_filter(Lfull, 16)
    sh = ms & (Lb2 < np.percentile(Lb2[ms], 30))
    sh = nd.binary_opening(sh, iterations=8)
    if sh.any():
        lab_, n = nd.label(sh); sh = lab_ == (1 + int(np.argmax(nd.sum(sh, lab_, range(1, n + 1)))))
        sh = nd.gaussian_filter(sh.astype(np.float32), 10) > 0.5
        shS = nd.gaussian_filter(sh.astype(np.float32), 5.0) * ms
        dark = np.median(im[sh & (Lfull < np.percentile(Lfull[sh], 85)) & (Lfull > np.percentile(Lfull[sh], 15))], axis=0)
        tau = np.clip(light(dark) / np.maximum(light(tone), 1e-3), 0.55, 1.0)
        tau = 1 - 0.55 * (1 - tau)                                                # soft: a shadow, not a mask
        W2 *= np.exp((shS * (0.93 + 0.14 * pool))[..., None] * np.log(tau)[None, None, :])
    else:
        sh = np.zeros_like(sk)
    # the inside of the laughing mouth: one darker warm tone of the painting's own colour, just inside the pencil outline
    mo = pm(MOUTH_M if seedw == 0 else MOUTH_C)
    mc = np.median(im[mo & (Lfull < np.percentile(Lfull[mo], 60))], axis=0)
    taum = 1 - 0.80 * (1 - np.clip(light(mc) / np.maximum(light(tone), 1e-3), 0.40, 1.0))
    taum = np.clip(taum * np.array([1.08, 0.92, 0.90], np.float32), 0, 1)             # a little warmer: the inside of a mouth, not a grey hole
    mo = nd.binary_erosion(nd.shift(mo.astype(np.float32), off, order=1) > 0.5, iterations=2)
    moS = np.clip(nd.gaussian_filter(mo.astype(np.float32), 1.8), 0, 1)
    W2 *= np.exp((moS * (0.93 + 0.14 * pool))[..., None] * np.log(taum)[None, None, :])
    faces.append(dict(skin=sk, wash=ms, shadow=sh, mouth=mo))
    print('face %d: skin %d px, tone %s, highlight %d px, shadow %d px' % (seedw, sk.sum(), np.round(tone * 255).astype(int), hl.sum(), sh.sum()))


def schedule(cs, speed, span, seed, wn=0.62, wl=0.26, wr=0.12):
    """bloom time map: far from the faces first, light before dark; the top glaze decides when a pixel is painted"""
    r = np.random.RandomState(seed)
    Tm = np.full((TH, TW), np.inf, np.float32)
    for c in cs:
        ty0, ty1, tx0, tx1 = c['bbox']
        c['starts'] = [wn * nearT[min(TH - 1, ty0 + y), min(TW - 1, tx0 + x)] + wl * (1 - c['L'] / 100.0) + wr * r.rand() for (y, x) in c['seeds']]
    allS = np.array([s for c in cs for s in c['starts']]); lo, hi = allS.min(), allS.max()
    for c in sorted(cs, key=lambda c: c['level']):
        ty0, ty1, tx0, tx1 = c['bbox']
        cc = np.where(c['mask'], c['costw'], 60.0).astype(np.float64)
        out = np.full(c['mask'].shape, np.inf, np.float32)
        for (y, x), s in zip(c['seeds'], c['starts']):
            cum, _ = MCP_Geometric(cc, fully_connected=True).find_costs([(int(y), int(x))])
            out = np.minimum(out, (s - lo) / (hi - lo) * span + cum.astype(np.float32) / speed)
        reach = nd.binary_dilation(c['mask'], iterations=2)
        prev = Tm[ty0:ty1, tx0:tx1]
        if c['level'] > 0:                                        # a nested glaze never arrives before the paint under it
            fin = np.isfinite(prev)                               # (no darker dot ahead of its parent's front), and follows it closely
            out = np.where(fin, np.clip(out, prev + 0.008, prev + 0.045), out)
        Tm[ty0:ty1, tx0:tx1][reach] = out[reach]
    miss = ~np.isfinite(Tm)
    dist, idx = nd.distance_transform_edt(miss, return_distances=True, return_indices=True)
    Tm = Tm[idx[0], idx[1]] + 0.0016 * dist * miss
    Tm -= Tm.min()
    return np.clip(Tm / np.percentile(Tm, 99.8), 0, 1)


T1 = schedule([c for c in comps if c['first']], 520.0, 0.72, 1)
T2 = schedule([c for c in comps if not c['first']], 640.0, 0.74, 2)


def bloom(m, span, t0):                                         # one wash blooming from the deepest point of a face mask
    mt = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((TW, TH), Image.BILINEAR)) > 100
    mt = nd.binary_dilation(mt, iterations=3)
    dt = nd.distance_transform_edt(mt); sd = np.unravel_index(np.argmax(dt), dt.shape)
    cum, _ = MCP_Geometric(np.where(mt, cost, 60.0).astype(np.float64), fully_connected=True).find_costs([sd])
    v = cum[mt]; return mt, t0 + span * np.clip(cum / max(1e-6, v.max()), 0, 1)


for f in faces:
    mt, tt = bloom(f['skin'], 0.16, float(np.percentile(T1[nd.zoom(f['skin'], (TH / H, TW / W), order=0)[:TH, :TW]], 25)))
    T1[mt] = np.clip(tt[mt], 0, 1)
    if f['shadow'].any():
        mt, tt = bloom(f['shadow'], 0.12, float(np.clip(np.percentile(T2[mt], 30), 0, 0.85)))
        T2[mt] = np.clip(tt[mt], 0, 1)
    skt = nd.zoom(f['skin'], (TH / H, TW / W), order=0)[:TH, :TW]
    mt, tt = bloom(f['mouth'], 0.05, float(np.clip(np.percentile(T2[skt], 60), 0, 0.88)))
    T2[mt] = np.clip(tt[mt], 0, 1)
# the finished picture settles in the order of wash 1; the faces are last and each settles as a whole
fx_, fy_ = np.meshgrid(np.arange(TW) / sx, np.arange(TH) / sy)
v_ = np.sort(T1.ravel())
TD = 0.70 * (0.3 * T1 + 0.7 * np.searchsorted(v_, T1.ravel(), side='right').reshape(T1.shape) / v_.size)   # mostly "equal area per unit of time": steady progress
for (cx, cy), r, t in ((FOC[1], 118.0, 0.72), (FOC[0], 185.0, 0.80)):     # stage 5: a little earlier (≈ .02 of progress), still last
    d = np.hypot(fx_ - cx, (fy_ - cy) * 0.92) / r
    w = np.clip((1.4 - d) / 0.55, 0, 1); w = w * w * (3 - 2 * w)
    TD = TD * (1 - w) + (t + 0.07 * (1 - np.clip(d, 0, 1))) * w
TD = np.clip(TD, 0, 1)
print('time maps for washes (%.1fs)' % (time.time() - t00))

# ═══════════════════════════ 2. pencil ═══════════════════════════
rs = np.random.RandomState(4711)
N8 = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]


def edge_map(sm, medn, sig, lo, hi):
    """colour-gradient edges (Di Zenzo on Lab), thinned by non-maximum suppression, hysteresis"""
    b = np.stack([nd.median_filter(sm[..., c], size=medn) for c in range(3)], -1)
    lab = color.rgb2lab(b).astype(np.float32)
    gxx = gyy = gxy = 0
    for c in range(3):
        g = nd.gaussian_filter(lab[..., c], sig); gx = nd.sobel(g, axis=1) / 8; gy = nd.sobel(g, axis=0) / 8
        gxx = gxx + gx * gx; gyy = gyy + gy * gy; gxy = gxy + gx * gy
    mag = np.sqrt(np.maximum((gxx + gyy + np.sqrt((gxx - gyy) ** 2 + 4 * gxy ** 2)) / 2, 0))
    th = 0.5 * np.arctan2(2 * gxy, gxx - gyy); dx, dy = np.cos(th), np.sin(th)
    y_, x_ = np.mgrid[0:mag.shape[0], 0:mag.shape[1]].astype(np.float32)
    nms = (mag >= nd.map_coordinates(mag, [y_ + dy, x_ + dx], order=1, mode='nearest')) & (mag >= nd.map_coordinates(mag, [y_ - dy, x_ - dx], order=1, mode='nearest'))
    weak = nms & (mag > lo); l_, n = nd.label(weak, structure=np.ones((3, 3)))
    keep = np.zeros(n + 1, bool); keep[np.unique(l_[nms & (mag > hi)])] = True; keep[0] = False
    return keep[l_]


def trace(E):
    """thin boolean map -> ordered pixel paths (y, x); junction pixels are cut out, then the most collinear ends re-joined"""
    E = skeletonize(E)
    cnt = nd.convolve(E.astype(np.uint8), np.ones((3, 3), np.uint8), mode='constant') - 1
    junc = E & (cnt >= 3)
    l_, n = nd.label(E & ~junc, structure=np.ones((3, 3)))
    paths = []
    for i, sl in enumerate(nd.find_objects(l_)):
        if sl is None: continue
        ys, xs = np.nonzero(l_[sl] == (i + 1))
        if len(ys) < 2: continue
        Sx = set(zip(ys.tolist(), xs.tolist()))
        nb = lambda p: [(p[0] + a_, p[1] + b_) for a_, b_ in N8 if (p[0] + a_, p[1] + b_) in Sx]
        ends = [p for p in Sx if len(nb(p)) == 1]
        cur = ends[0] if ends else next(iter(Sx)); seen = {cur}; path = [cur]
        while True:
            nx = [q for q in nb(cur) if q not in seen]
            if not nx: break
            cur = nx[0]; seen.add(cur); path.append(cur)
        p = np.array(path, np.float32); p[:, 0] += sl[0].start; p[:, 1] += sl[1].start
        if not ends and len(path) > 6: p = np.vstack([p, p[:1]])
        paths.append(p)
    jl, jn = nd.label(junc, structure=np.ones((3, 3)))
    jc = nd.center_of_mass(junc, jl, range(1, jn + 1)) if jn else []
    jl2 = nd.grey_dilation(jl, size=(3, 3))
    ends = {}
    for pi, p in enumerate(paths):
        if len(p) > 2 and (p[0] == p[-1]).all(): continue
        for e in (0, -1):
            j = jl2[int(p[e, 0]), int(p[e, 1])]
            if j: ends.setdefault(j, []).append((pi, e))

    def dirn(p, e):
        k = min(len(p) - 1, 6); v = (p[0] - p[k]) if e == 0 else (p[-1] - p[-1 - k])
        return v / (np.hypot(*v) + 1e-6)
    links = []
    for j, lst in ends.items():
        cand = sorted((float(np.dot(dirn(paths[lst[i][0]], lst[i][1]), dirn(paths[lst[k][0]], lst[k][1]))), i, k)
                      for i in range(len(lst)) for k in range(i + 1, len(lst)) if lst[i][0] != lst[k][0])
        used = set()
        for d, i, k in cand:
            if d > -0.55 or i in used or k in used: continue
            used.add(i); used.add(k); links.append((lst[i], lst[k], np.array(jc[j - 1], np.float32)))
    chain = {i: p for i, p in enumerate(paths)}; where = {i: i for i in chain}

    def cur_(i):
        while where[i] != i: i = where[i]
        return i
    for (p1, e1), (p2, e2), c in links:
        a_, b_ = cur_(p1), cur_(p2)
        if a_ == b_: continue
        A_, B_ = chain[a_], chain[b_]
        pa = paths[p1][0] if e1 == 0 else paths[p1][-1]; pb = paths[p2][0] if e2 == 0 else paths[p2][-1]
        if (A_[0] == pa).all(): A_ = A_[::-1]
        elif not (A_[-1] == pa).all(): continue                 # that end is already inside a chain
        if (B_[-1] == pb).all(): B_ = B_[::-1]
        elif not (B_[0] == pb).all(): continue
        chain[a_] = np.vstack([A_, c[None, :], B_]); del chain[b_]; where[b_] = a_
    return list(chain.values())


def plen(p): return float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0.0


def resample(p, step=1.0):
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    if s[-1] < step: return p
    t = np.linspace(0, s[-1], max(2, int(round(s[-1] / step)) + 1))
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1).astype(np.float32)


def smooth(p, sig):                                             # a confident hand: no pixel jitter, ends stay put
    if len(p) < 5: return p
    if np.hypot(*(p[0] - p[-1])) < 1.5 and len(p) > 12:
        b = np.stack([nd.gaussian_filter1d(p[:-1, k], sig, mode='wrap') for k in (0, 1)], 1)
        return np.vstack([b, b[:1]]).astype(np.float32)
    k = min(int(3 * sig) + 1, len(p) - 1)
    e = np.vstack([2 * p[0] - p[1:k + 1][::-1], p, 2 * p[-1] - p[-k - 1:-1][::-1]])
    return np.stack([nd.gaussian_filter1d(e[:, c], sig, mode='nearest') for c in (0, 1)], 1)[k:k + len(p)].astype(np.float32)


def split_corners(p, win=6, ang=66):                            # the pencil lifts at a sharp corner
    if len(p) < 3 * win: return [p]
    v1 = p[win:-win] - p[:-2 * win]; v2 = p[2 * win:] - p[win:-win]
    turn = np.degrees(np.arccos(np.clip((v1 * v2).sum(1) / (np.hypot(*v1.T) * np.hypot(*v2.T) + 1e-6), -1, 1)))
    cand = np.nonzero(turn > ang)[0]; idx = []
    while len(cand):
        i = cand[np.argmax(turn[cand])]; idx.append(i + win); cand = cand[np.abs(cand - i) > win * 1.5]
    out = []; s = 0
    for i in sorted(idx): out.append(p[s:i + 1]); s = i
    out.append(p[s:])
    return [o for o in out if len(o) >= 2]


def inside(mask, pts):
    return mask[np.clip(pts[:, 1].round().astype(int), 0, H - 1), np.clip(pts[:, 0].round().astype(int), 0, W - 1)].mean()


# hand-marked zones on the 1600x900 picture (this tool serves one painting)
Z_FINE = pm([(750,50),(1100,50),(1165,200),(1165,420),(1050,485),(885,485),(885,512),(690,512),(680,280),(750,250)]) | pm([(450,290),(575,290),(575,465),(450,465)])   # heads + raised hand: finer edges
Z_BLOT = (pm([(1190,0),(1600,0),(1600,470),(1532,470),(1527,340),(1402,158),(1290,138),(1215,163),(1190,140)])      # sky and shadow blots: nobody pencils those
          | pm([(495,0),(830,0),(815,55),(775,120),(760,215),(730,240),(722,135),(665,72),(570,66),(515,30)])
          | pm([(90,0),(290,0),(280,60),(200,112),(170,126),(95,122)]) | pm([(0,55),(96,130),(102,345),(0,350)])
          | pm([(0,520),(100,520),(100,742),(330,742),(292,900),(0,900)]) | pm([(775,705),(912,705),(900,900),(690,900),(750,790)])
          | pm([(1450,560),(1600,560),(1600,900),(1470,900)]))
Z_BUSH = pm([(100,490),(372,490),(372,738),(100,738)])
Z_BUILD = pm([(200,130),(300,0),(495,0),(520,40),(600,70),(560,200),(690,300),(700,560),(560,650),(430,650),(300,560),(210,330)])
Z_FIG = pm([(760,40),(1110,40),(1190,160),(1300,140),(1530,330),(1600,430),(1600,900),(820,900),(960,560),(900,500),(690,512),(660,300)]) | pm([(600,440),(900,440),(960,640),(780,900),(300,900),(400,640)])
Z_SHIRT = pm([(940,450),(1140,250),(1230,250),(1330,330),(1510,420),(1300,470),(1340,640),(1390,770),(1200,670),(1080,570),(990,600),(940,520)])   # stripes are detail, not big shapes


def contours(medn, sig, lo, hi, minlen, sm_sig):
    out = []
    for p in trace(edge_map(smh, medn, sig, lo, hi)):
        if plen(p) < minlen: continue
        for q in split_corners(resample(p, 1.0)):
            if plen(q) >= minlen * 0.8: out.append(smooth(q, sm_sig)[:, ::-1] * 2.0)      # -> (x, y) in full-res px
    return out


labh = color.rgb2lab(np.stack([nd.median_filter(smh[..., c], size=7) for c in range(3)], -1)).astype(np.float32)


def paint_edge(s, off=7.0, dl=22.0):                            # an edge between two tones of the same warm wash is paint, not drawing
    d = np.gradient(s, axis=0); n = np.stack([-d[:, 1], d[:, 0]], 1); n /= (np.hypot(*n.T)[:, None] + 1e-6)
    cs = []
    for sg in (1, -1):
        q = (s + sg * off * n) / 2.0
        cs.append(np.median(labh[np.clip(q[:, 1].round().astype(int), 0, H // 2 - 1), np.clip(q[:, 0].round().astype(int), 0, W // 2 - 1)], axis=0))
    warm = lambda c: np.hypot(c[1], c[2]) >= 8.5 and 30 < (np.degrees(np.arctan2(c[2], c[1])) % 360) < 95
    return warm(cs[0]) and warm(cs[1]) and abs(cs[0][0] - cs[1][0]) < dl


cont = [s for s in contours(7, 2.2, 1.0, 2.6, 12, 2.6) if inside(Z_FINE, s) < 0.5] + [s for s in contours(5, 1.5, 1.6, 3.6, 9, 1.4) if inside(Z_FINE, s) >= 0.5]
cont = [s for s in cont if inside(Z_BLOT, s) < 0.45 and (inside(Z_FINE, s) >= 0.5 or not paint_edge(s))]   # faces keep every line: eyes, brows, the laughing mouths
bush = sorted([s for s in cont if inside(Z_BUSH, s) > 0.6], key=lambda s: -plen(s))
cont = [s for s in cont if inside(Z_BUSH, s) <= 0.6] + bush[:4]
Z_FACES = Z_FACE_M | Z_FACE_C
nF0 = len(cont)
cont = [s for s in cont if inside(Z_FACES, s) < 0.2]            # faces: no traced creases, folds or mouth detail; hand strokes below
print('pencil: %d traced strokes dropped inside the faces' % (nF0 - len(cont)))


def hand(pts, n=None, closed=False):
    P = np.array(pts, np.float32)
    if closed: P = np.vstack([P, P[:1]])
    t = np.arange(len(P)); n = n or max(24, int(plen(P) / 1.5))
    return CubicSpline(t, P, bc_type='periodic' if closed else 'natural')(np.linspace(0, len(P) - 1, n)).astype(np.float32)


# the essentials only: head / jaw outline, ear, brows, eye arcs, a hint of nose, the outline of the open mouth
FACE_M = [hand([(840,252),(858,208),(895,177),(950,158),(1010,157),(1052,168),(1078,190)]),           # hairline
          hand([(840,256),(845,292),(864,334),(890,368),(922,393),(957,414),(992,430)]),              # cheek
          hand([(1125,254),(1140,287),(1155,330),(1164,370),(1155,405),(1130,430),(1090,445),(1045,446),(1008,436)]),   # jaw
          hand([(1088,160),(1110,154),(1132,174),(1142,205),(1140,234),(1129,251),(1116,246)]),       # ear
          hand([(962,238),(985,219),(1010,209),(1031,211)]), hand([(879,337),(910,322),(946,317)]),   # brows
          hand([(979,276),(996,259),(1023,249)]), hand([(911,353),(930,340),(951,333)]),              # eye arcs
          hand([(986,366),(1001,379),(1021,377),(1037,362)]),                                         # nose
          hand([(1020,407),(1040,385),(1070,365),(1100,350),(1113,358),(1116,386),(1104,411),(1078,425),(1049,422),(1026,413)], closed=True)]   # mouth
FACE_C = [hand([(693,403),(697,447),(710,477),(733,492),(767,495),(797,487),(820,470),(833,452)]),    # cheek and chin
          hand([(838,434),(858,430),(872,443),(867,461),(852,470),(837,467)]),                        # ear
          hand([(721,367),(737,362),(751,365)]), hand([(779,370),(800,373),(820,383)]),               # brows
          hand([(718,384),(731,377),(746,382)]), hand([(782,400),(797,396),(813,403)]),               # eye arcs
          hand([(738,415),(750,422),(765,420)]),                                                      # nose
          hand([(715,440),(737,434),(757,440),(763,453),(751,467),(730,467),(717,452)], closed=True)] # mouth
# the forearm's lit edge is only a dashed pencil line in the painting: one hand-placed sweep
cont.append(CubicSpline(np.arange(6), np.array([(1092,622),(1165,655),(1240,715),(1295,780),(1332,835),(1354,897)], np.float32), bc_type='natural')(np.linspace(0, 5, 160)).astype(np.float32))


def straighten(s):
    """a nearly straight stroke becomes a ruled line with a little overshoot; the others get a small follow-through"""
    L = plen(s); p0, p1 = s[0], s[-1]; ch = p1 - p0; cl = np.hypot(*ch)
    if cl > 24:
        n = np.array([-ch[1], ch[0]]) / cl
        if np.abs((s - p0) @ n).max() < 1.6 + 0.012 * L:
            u = ch / cl; ov = np.clip(0.06 * cl, 3, 11)
            return np.stack([p0 - u * ov * rs.uniform(0.4, 1), p1 + u * ov * rs.uniform(0.5, 1.2)])
    k = min(len(s) - 1, 5)
    u0 = s[0] - s[k]; u1 = s[-1] - s[-1 - k]; u0 /= np.hypot(*u0) + 1e-6; u1 /= np.hypot(*u1) + 1e-6
    return np.vstack([s[0] + u0 * rs.uniform(0.5, 2.5), s, s[-1] + u1 * rs.uniform(1.0, 4.0)])


# ruled construction lines of the building: Hough on the painting's own thin pencil lines
Lm = nd.gaussian_filter(im.min(-1), 0.7); clo = nd.grey_closing(Lm, size=(7, 7))
ridge = ((clo - Lm) > 0.085) & (clo > 0.5)
l_, n_ = nd.label(ridge, structure=np.ones((3, 3))); keep = np.zeros(n_ + 1, bool); keep[1:] = nd.sum(ridge, l_, range(1, n_ + 1)) >= 4; ridge = keep[l_]


def merge(lines, ang_tol=6.0, off_tol=8.0):                     # near-collinear overlapping segments -> one line
    segs = sorted([np.array(l, np.float32).reshape(2, 2) for l in lines], key=lambda s: -np.hypot(*(s[1] - s[0])))
    out = []
    for s in segs:
        v = s[1] - s[0]; u = v / np.hypot(*v); done = False
        for o in out:
            ov = o[1] - o[0]; ol = np.hypot(*ov); ou = ov / ol; on = np.array([-ou[1], ou[0]])
            if np.degrees(np.arcsin(np.clip(abs(u[0] * ou[1] - u[1] * ou[0]), 0, 1))) > ang_tol: continue
            if max(abs((s[0] - o[0]) @ on), abs((s[1] - o[0]) @ on)) > off_tol: continue
            a0, a1 = sorted([(s[0] - o[0]) @ ou, (s[1] - o[0]) @ ou])
            if a1 < -14 or a0 > ol + 14: continue
            o[:] = np.stack([o[0] + ou * min(0, a0), o[0] + ou * max(ol, a1)]); done = True; break
        if not done: out.append(s.copy())
    return out


rules = merge(probabilistic_hough_line(ridge & Z_BUILD, threshold=22, line_length=64, line_gap=10, rng=3))
rules = sorted([s for s in rules if np.hypot(*(s[1] - s[0])) >= 78], key=lambda s: -np.hypot(*(s[1] - s[0])))[:34]

# hair flicks: short strokes that follow the local direction of the dark hair
labF = color.rgb2lab(im).astype(np.float32)
g = nd.gaussian_filter(labF[..., 0], 1.1); gx = nd.sobel(g, axis=1); gy = nd.sobel(g, axis=0)
ori = 0.5 * np.arctan2(2 * nd.gaussian_filter(gx * gy, 3.5), nd.gaussian_filter(gx * gx, 3.5) - nd.gaussian_filter(gy * gy, 3.5)) + np.pi / 2
hair = nd.binary_opening((nd.gaussian_filter(labF[..., 0], 2.0) < 40) & (np.hypot(labF[..., 1], labF[..., 2]) < 26) & Z_FINE, iterations=2)
l_, n_ = nd.label(hair); keep = np.zeros(n_ + 1, bool); keep[1:] = nd.sum(hair, l_, range(1, n_ + 1)) > 2500; hair = keep[l_]
flicks = []
for gy_ in range(0, H, 15):
    for gx_ in range(0, W, 15):
        x, y = gx_ + rs.uniform(0, 15), gy_ + rs.uniform(0, 15)
        if not (int(y) < H and int(x) < W) or not hair[int(y), int(x)] or rs.rand() < 0.38: continue
        pts = [[x, y]]
        for sgn in (1, -1):
            px, py = x, y; v0 = None; seg = []
            for i in range(int(rs.uniform(16, 30))):
                a_ = ori[int(np.clip(py, 0, H - 1)), int(np.clip(px, 0, W - 1))]; v = np.array([np.cos(a_), np.sin(a_)]) * sgn
                if v0 is not None and v @ v0 < 0: v = -v
                v0 = v; px += v[0]; py += v[1]
                if not (0 <= px < W and 0 <= py < H): break
                seg.append([px, py])
                if not hair[int(py), int(px)] and rs.rand() < 0.22: break
            pts = (seg[::-1] + pts) if sgn == -1 else (pts + seg)
        p = np.array(pts, np.float32)
        if plen(p) > 18: flicks.append(smooth(p, 2.0))

# order: big shapes first, then the contours around them, then details and hair; each line is drawn from one end
near_of = lambda p: 1 - min(np.hypot(*(p - FOC[0])), np.hypot(*(p - FOC[1]))) / 900.0
St = []
for s in cont:
    q = straighten(s); L = plen(q)
    imp = L * (0.55 + 0.9 * inside(Z_FIG, s)) * (0.6 + near_of(s[len(s) // 2])) * (0.22 if inside(Z_SHIRT, s) > 0.6 else 1.0)
    St.append(dict(pts=q, kind='line', L=L, imp=imp))
for s in rules:
    u = s[1] - s[0]; u = u / np.hypot(*u); q = np.stack([s[0] - u * rs.uniform(4, 12), s[1] + u * rs.uniform(5, 14)])
    St.append(dict(pts=q, kind='rule', L=plen(q), imp=0))
flicks = [s for s in flicks if inside(Z_FACES, s) < 0.2]
for s in flicks: St.append(dict(pts=s, kind='flick', L=plen(s), imp=0))
ROLE_M = ['out', 'out', 'out', 'out', 'brow', 'brow', 'eye', 'eye', 'nose', 'mouth']
ROLE_C = ['out', 'out', 'brow', 'brow', 'eye', 'eye', 'nose', 'mouth']
F = [dict(pts=q, kind='face', role=r, k=1.0, L=plen(q), imp=0) for q, r in zip(FACE_M, ROLE_M)] + [dict(pts=q, kind='face', role=r, k=0.88, L=plen(q), imp=0) for q, r in zip(FACE_C, ROLE_C)]
lines = sorted([s for s in St if s['kind'] == 'line'], key=lambda s: -s['imp'])
nA = 26; nB = int(len(lines) * 0.42)
A, B, C = lines[:nA], lines[nA:nA + nB], lines[nA + nB:]


def chain(strokes, start):                                      # the pencil goes to the nearest next line and starts at its nearer end
    left = list(strokes); cur = np.array(start, np.float32); out = []
    while left:
        i = int(np.argmin([min(np.hypot(*(s['pts'][0] - cur)), np.hypot(*(s['pts'][-1] - cur))) for s in left])); s = left.pop(i)
        if np.hypot(*(s['pts'][-1] - cur)) < np.hypot(*(s['pts'][0] - cur)): s['pts'] = s['pts'][::-1]
        out.append(s); cur = s['pts'][-1]
    return out


for s in A:                                                     # big strokes are pulled downwards / to the right
    if (s['pts'][-1][1] - s['pts'][0][1]) + 0.5 * (s['pts'][-1][0] - s['pts'][0][0]) < 0: s['pts'] = s['pts'][::-1]
B = chain(B, FOC[0]); C = chain(C + [s for s in St if s['kind'] == 'flick'], (800, 80)); R = chain([s for s in St if s['kind'] == 'rule'], (300, 100))


def spread(strokes, t0, t1, dmin, dmax, lref):
    for i, s in enumerate(strokes):
        s['dur'] = float(np.clip(dmin + (dmax - dmin) * s['L'] / lref, dmin, dmax))
        s['t0'] = t0 + (t1 - t0) * (i / max(1, len(strokes) - 1)) + rs.uniform(-0.006, 0.006)


spread(A, 0.0, 0.27, 0.085, 0.20, 520.0); spread(R, 0.06, 0.36, 0.035, 0.07, 300.0)
spread(B, 0.24, 0.66, 0.05, 0.11, 260.0); spread(C, 0.52, 0.90, 0.025, 0.06, 120.0)
spread(F, 0.20, 0.58, 0.05, 0.10, 260.0)                      # the faces: drawn lightly while the contours go round them
for s in A: s['w'], s['a'] = 2.6, 0.84
for s in B: s['w'], s['a'] = 2.2, 0.74
for s in C: s['w'], s['a'] = (1.9, 0.56) if s['kind'] == 'flick' else (2.0, 0.66)
for s in R: s['w'], s['a'] = 1.6, 0.42
FW = dict(out=(2.0, 0.60), brow=(2.2, 0.74), eye=(2.4, 0.86), nose=(1.8, 0.48), mouth=(2.2, 0.80))   # the outline stays light; the laughing eyes and mouth are firm, so the face is never blank
for s in F: s['w'], s['a'] = FW[s['role']][0] * s['k'], FW[s['role']][1]
ALL = A + R + B + C + F
tmax = max(s['t0'] + s['dur'] for s in ALL)

# rasterise: graphite builds up where strokes cross; every pixel remembers the earliest moment a stroke reaches it
PD = np.zeros((H, W), np.float32); PT = np.full((H, W), np.inf, np.float32)
offs = [(dy, dx) for dy in range(-2, 3) for dx in range(-2, 3)]
for si, s in enumerate(ALL):
    p = resample(s['pts'].astype(np.float32), 0.5); n = len(p)
    if n < 3: continue
    u = np.linspace(0, 1, n); Lp = s['L']; ph = rs.uniform(0, 100)
    tin = np.clip(u * Lp / max(5.0, 0.07 * Lp), 0, 1); tout = np.clip((1 - u) * Lp / max(8.0, 0.16 * Lp), 0, 1)
    slow = 0.80 + 0.40 * np.interp(u * Lp / 55.0 + ph, np.arange(0, 400), np.random.RandomState(si).rand(400))   # pressure wanders
    if s['kind'] == 'flick': pr = np.clip(u / 0.3, 0, 1) * np.clip((1 - u) / 0.55, 0, 1) * slow
    elif s['kind'] == 'rule': pr = (0.6 + 0.4 * tin) * (0.5 + 0.5 * tout) * slow
    else: pr = (0.38 + 0.62 * tin) * (0.30 + 0.70 * tout) * slow                                                 # lands, presses, lifts off
    px = p[:, 0]; py = p[:, 1] + (0.5 * np.sin(u * Lp / 40.0 + ph) if s['kind'] == 'rule' else 0)
    r = 0.5 * s['w'] * (0.72 + 0.4 * pr); al = s['a'] * np.clip(pr, 0, 1.1); tt = s['t0'] + s['dur'] * u ** 0.92
    x0, x1 = int(max(0, px.min() - 4)), int(min(W, px.max() + 5)); y0, y1 = int(max(0, py.min() - 4)), int(min(H, py.max() + 5))
    if x1 <= x0 or y1 <= y0: continue
    loc = np.zeros((y1 - y0, x1 - x0), np.float32); lt = np.full((y1 - y0, x1 - x0), np.inf, np.float32)
    ix = np.floor(px).astype(int); iy = np.floor(py).astype(int)
    for dy, dx in offs:
        cx, cy = ix + dx, iy + dy
        cov = np.clip(r + 0.5 - np.hypot(cx + 0.5 - px, cy + 0.5 - py), 0, 1) * al
        ok = (cx >= x0) & (cx < x1) & (cy >= y0) & (cy < y1) & (cov > 0.01)
        np.maximum.at(loc, (cy[ok] - y0, cx[ok] - x0), cov[ok]); np.minimum.at(lt, (cy[ok] - y0, cx[ok] - x0), tt[ok])
    PD[y0:y1, x0:x1] = 1 - (1 - PD[y0:y1, x0:x1]) * (1 - loc)
    PT[y0:y1, x0:x1] = np.minimum(PT[y0:y1, x0:x1], lt)
PT /= tmax
tooth = vnoise(H, W, 2, 71) * 0.62 + vnoise(H, W, 5, 72) * 0.38                 # paper tooth: light lines break up, firm ones speckle
PD = PD * np.clip(0.22 + 1.9 * (tooth - 0.5) + 1.15 * PD, 0.12, 1.0)
TP = np.full((TH, TW), np.inf, np.float32)                                      # earliest stroke in each map cell, nearest fill
ys, xs = np.nonzero(np.isfinite(PT) & (PD > 0.05))
np.minimum.at(TP, (np.minimum((ys * sy).astype(int), TH - 1), np.minimum((xs * sx).astype(int), TW - 1)), PT[ys, xs])
idx = nd.distance_transform_edt(~np.isfinite(TP), return_distances=False, return_indices=True)
TP = np.clip(TP[idx[0], idx[1]], 0, 1)
print('pencil: %d big shapes, %d ruled, %d contours, %d details and flicks, %.0f px of line  (%.1fs)' % (len(A), len(R), len(B), len(C), sum(s['L'] for s in ALL), time.time() - t00))
for nm, Z in (('man', Z_FACE_M), ('child', Z_FACE_C)):
    inz = [s for s in ALL if inside(Z, resample(s['pts'].astype(np.float32), 2.0)) > 0.1]
    print('  strokes inside the %s\'s face zone: %d  (%d hand-placed, %d crossing its edge)' % (nm, len(inz), sum(s['kind'] == 'face' for s in inz), sum(s['kind'] != 'face' for s in inz)))

# ═══════════════════════════ 3. save ═══════════════════════════
pen = np.zeros((H, W, 4), np.uint8); pen[..., 0], pen[..., 1], pen[..., 2] = GRAPH
pen[..., 3] = (np.round(np.clip(PD, 0, 1) * 15) * 17).astype(np.uint8)          # 16 alpha levels: plenty for graphite, half the bytes
Image.fromarray(pen, 'RGBA').save(OUT % 'pencil', lossless=True, quality=100, method=6, exact=False)
for name, Wl in (('wash1', W1), ('wash2', W2)):
    Image.fromarray((np.clip(Wl, 0, 1) * 255).round().astype(np.uint8), 'RGB').resize((1280, 720), Image.LANCZOS).save(OUT % name, quality=80, method=6)
q8 = lambda t: np.clip(np.round(t * 255), 0, 255).astype(np.uint8)
tm = np.zeros((TH * 2, TW, 3), np.uint8)
tm[:TH, :, 0], tm[:TH, :, 1], tm[:TH, :, 2] = q8(TP), q8(T1), q8(T2); tm[TH:] = q8(TD)[..., None]
Image.fromarray(tm, 'RGB').save(OUT % 'time', lossless=True, quality=100, method=6)
tot = 0
for f in ('pencil', 'wash1', 'wash2', 'time'):
    n = os.path.getsize(OUT % f); tot += n; print('  %-7s %7d bytes' % (f, n))
print('  total   %7d bytes  (%.1fs)' % (tot, time.time() - t00))

# ═══════════════════════════ 4. --sim: the same compositing as app.js, from the saved files ═══════════════════════════
if '--sim' in sys.argv:
    CW, CH = 1100, 619
    Lp = np.asarray(Image.open(OUT % 'pencil').convert('RGBA').resize((CW, CH), Image.LANCZOS)).astype(np.float32) / 255
    Lw = [np.asarray(Image.open(OUT % n).convert('RGB').resize((CW, CH), Image.LANCZOS)).astype(np.float32) / 255 for n in ('wash1', 'wash2')]
    Li = np.clip(resize(im, (CW, CH), Image.LANCZOS), 0, 1)
    t8 = np.asarray(Image.open(OUT % 'time').convert('RGB')).astype(np.float32) / 255
    Tm = dict(pen=t8[:TH, :, 0], w1=t8[:TH, :, 1], w2=t8[:TH, :, 2], det=t8[TH:, :, 0])
    cl = lambda x: np.clip(x, 0, 1)
    up = lambda m: cl(resize(m, (CW, CH), Image.BILINEAR))[..., None]

    def frame(p):
        u = {k: float(cl((p - a_) / (b_ - a_))) for k, (a_, b_) in PH.items()}
        if u['det'] >= 1: return Li
        c = np.broadcast_to(PAPER, (CH, CW, 3)).copy()
        if u['pen'] > 0:
            al = (up(cl((u['pen'] * 1.012 - Tm['pen']) / 0.012)) if u['pen'] < 1 else 1.0) * Lp[..., 3:4]
            c = c * (1 - al) + Lp[..., :3] * al
        for key, Wl in (('w1', Lw[0]), ('w2', Lw[1])):
            if u[key] <= 0: continue
            if u[key] >= 1: c = c * Wl; continue
            s = u[key] * (1 + 0.016 + 0.04) - Tm[key]
            a_ = up(cl(s / 0.016)); c = c * (1 - a_ + a_ * Wl)
            x = s / 0.05; e = up(np.where(x < 0, 0, np.where(x < 0.25, x / 0.25, cl((1 - x) / 0.75))) * 0.5)   # wet edge behind the front
            c = c * (1 - e + e * Wl)
        if u['det'] > 0:
            s = u['det'] * (1 + 0.08 + 0.07) - Tm['det']
            a_ = up(cl(s / 0.05)); c = c * (1 - a_) + np.minimum(c, Li) * a_                                   # the darker paint first
            b_ = up(cl((s - 0.08) / 0.07)); c = c * (1 - b_) + Li * b_                                         # then it settles to the picture
        return c
    ps = [0.04, 0.09, 0.15, 0.21, 0.27, 0.33, 0.39, 0.45, 0.51, 0.58, 0.66, 0.74, 0.80, 0.85, 0.90]
    tw, th, cols = 530, 298, 3
    sheet = Image.new('RGB', (cols * tw + (cols + 1) * 4, ((len(ps) + cols - 1) // cols) * (th + 4) + 4), (60, 60, 60))
    os.makedirs('shots/lf-sim', exist_ok=True)
    for i, p in enumerate(ps):
        fr = Image.fromarray((cl(frame(p)) * 255).astype(np.uint8)); fr.save('shots/lf-sim/p%03d.jpg' % round(p * 100), quality=88)
        sheet.paste(fr.resize((tw, th), Image.LANCZOS), (4 + (i % cols) * (tw + 4), 4 + (i // cols) * (th + 4)))
    sheet.save('shots/lf-sim-sheet.jpg', quality=86)
    print('  shots/lf-sim-sheet.jpg  (%.1fs)' % (time.time() - t00))
