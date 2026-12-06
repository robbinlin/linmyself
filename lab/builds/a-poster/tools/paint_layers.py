# python3 tools/paint_layers.py
# Offline layers for the #life self-painting watercolour (pin 3 / touch one-shot), all made from the real picture:
#   site/img/life-wc-pencil.webp  RGBA  graphite lines (XDoG edges, broken by pressure noise) on transparent, true position
#   site/img/life-wc-wash.webp    RGB   large soft colour areas (flattened + quantised), offset a little, bleeding past the
#                                       lines, pigment pooled at the edges; white = no paint (drawn with multiply)
#   site/img/life-wc-time.webp    RGB   lossless 640x360 brush time maps, R = pencil, G = wash, B = photo; value = the
#                                       moment (0..237/255 of that phase) a brush stroke reaches the pixel. Rough edges.
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = 'site/img/life-watercolor.webp'
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32) / 255.0
H, W, _ = im.shape
rs = np.random.RandomState(20261206)


def vnoise(h, w, cell, seed):
    r = np.random.RandomState(seed)
    g = r.rand(h // cell + 3, w // cell + 3).astype(np.float32)
    z = nd.zoom(g, cell, order=3)[:h, :w]
    return (z - z.min()) / (z.max() - z.min() + 1e-6)


# ---------- pencil ----------
L = 0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]
Ls = nd.median_filter(L, size=7)
g1 = nd.gaussian_filter(Ls, 1.5)
g2 = nd.gaussian_filter(Ls, 3.0)
D = g1 - 0.985 * g2  # XDoG-ish
e = np.clip((-D - 0.008) / 0.030, 0, 1)           # dark side of an edge = a line
lab, n = nd.label(e > 0.15)                         # drop specks: a pencil draws lines, not dust
sizes = nd.sum(np.ones_like(e), lab, range(1, n + 1))
keep = np.zeros(n + 1, bool); keep[1:] = sizes >= 70
e = e * keep[lab]
e = nd.gaussian_filter(e, 0.7)
press = vnoise(H, W, 60, 1) * 0.75 + vnoise(H, W, 22, 2) * 0.25   # pencil pressure: lines break and fade
brk = np.clip((press - 0.24) / 0.22, 0, 1)
a = np.clip(e * 1.35, 0, 1) * (0.2 + 0.8 * brk)
a[a < 0.07] = 0
grain = vnoise(H, W, 2, 3)
a = a * (0.8 + 0.2 * grain)
pen = np.zeros((H, W, 4), np.uint8)
pen[..., 0], pen[..., 1], pen[..., 2] = 72, 70, 80
pen[..., 3] = np.clip(a * 200, 0, 255).astype(np.uint8)
Image.fromarray(pen, 'RGBA').resize((1280, 720), Image.LANCZOS).save('site/img/life-wc-pencil.webp', quality=62, method=6)

# ---------- wash ----------
small = np.asarray(Image.fromarray((im * 255).astype(np.uint8)).resize((W // 8, H // 8), Image.LANCZOS)).astype(np.float32) / 255
small = np.stack([nd.median_filter(small[..., c], size=5) for c in range(3)], -1)
import colorsys
hsv = np.asarray(Image.fromarray((small * 255).astype(np.uint8)).convert('HSV')).astype(np.float32) / 255
hsv[..., 1] = np.clip(hsv[..., 1] * 1.55 + 0.04, 0, 1)            # washes are cleaner colour than the finish
hsv[..., 2] = np.clip(0.18 + hsv[..., 2] * 0.86, 0, 1)            # and never dark
small = np.asarray(Image.fromarray((hsv * 255).astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32) / 255
big = np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
paint = 1 - big                                    # "how much pigment" per channel
paint = np.stack([nd.gaussian_filter(paint[..., c], 10) for c in range(3)], -1)
dens = paint.max(-1)
bleed = nd.gaussian_filter(nd.grey_dilation(dens, size=(21, 21)), 7)   # bleed past the lines
k = np.clip(bleed / (dens + 1e-3), 1, 1.5)[..., None]
paint = np.clip(paint * k, 0, 1)
edge = np.clip(nd.gaussian_gradient_magnitude(dens, 4) / 0.02, 0, 1)
paint = paint * (0.86 + 0.18 * edge[..., None])    # a little pigment pools at the edge of a wash
gran = vnoise(H, W, 3, 4)[..., None]
paint = paint * (0.88 + 0.2 * gran) * 0.8          # paler than the finished painting
paint = nd.shift(paint, (11, 16, 0), order=1, mode='nearest')   # sits a little off the lines
wash = np.clip(1 - paint, 0, 1)
Image.fromarray((wash * 255).astype(np.uint8), 'RGB').resize((1280, 720), Image.LANCZOS).save('site/img/life-wc-wash.webp', quality=70, method=6)

# ---------- brush time maps (800x450) ----------
MW, MH = 640, 360
yy, xx = np.mgrid[0:MH, 0:MW].astype(np.float32)
rough = vnoise(MH, MW, 4, 5) * 0.6 + vnoise(MH, MW, 13, 6) * 0.4
FACE = np.array([356.0, 132.0])
dmax = np.hypot(MW, MH) * 0.62


def strokes(n, rad, length, ang_mu, ang_sd, order, seed, wob=0.25):
    r = np.random.RandomState(seed)
    T = np.full((MH, MW), np.inf, np.float32)
    for s in range(n):
        p = np.array([r.rand() * (MW + 100) - 50, r.rand() * (MH + 100) - 50])
        t0 = order(p, r)
        ang = ang_mu + r.randn() * ang_sd
        L = length * (0.6 + 0.8 * r.rand())
        R = rad * (0.7 + 0.6 * r.rand())
        dur = 0.06 + 0.05 * r.rand()
        steps = max(4, int(L / (R * 0.45)))
        for i in range(steps):
            u = i / (steps - 1)
            ang += r.randn() * wob * 0.3
            q = p + np.array([np.cos(ang), np.sin(ang)]) * L * (u - 0.5)
            rr = R * (1 - 0.35 * abs(u - 0.5) * 2) if u > 0.85 or u < 0.05 else R
            x0, x1 = int(max(0, q[0] - rr * 1.5)), int(min(MW, q[0] + rr * 1.5 + 1))
            y0, y1 = int(max(0, q[1] - rr * 1.5)), int(min(MH, q[1] + rr * 1.5 + 1))
            if x0 >= x1 or y0 >= y1:
                continue
            d = np.hypot(xx[y0:y1, x0:x1] - q[0], yy[y0:y1, x0:x1] - q[1])
            m = d < rr * (0.62 + 0.62 * rough[y0:y1, x0:x1])
            tv = t0 + dur * u
            sub = T[y0:y1, x0:x1]
            sub[m] = np.minimum(sub[m], tv)
    miss = ~np.isfinite(T)
    if miss.any():
        idx = nd.distance_transform_edt(miss, return_distances=False, return_indices=True)
        T = T[idx[0], idx[1]] + 0.04 * miss
    T = T + 0.025 * (vnoise(MH, MW, 2, seed + 9) - 0.5)          # grain inside a stroke
    T -= T.min()
    T /= T.max()
    return np.clip(T * 0.93, 0, 0.93)


def face_out(p, r):  # pencil: from the faces outwards
    return 0.62 * min(1, np.hypot(*(p - FACE)) / dmax) + 0.28 * r.rand()


def sweep(p, r):     # wash: loose diagonal order with plenty of jumping about
    return 0.5 * ((p[0] / MW) * 0.55 + (p[1] / MH) * 0.45) + 0.4 * r.rand()


def face_last(p, r):  # photo: the edges first, the two faces last
    return 0.62 * (1 - min(1, np.hypot(*(p - FACE)) / dmax)) + 0.3 * r.rand()


Tp = strokes(300, 12, 96, 0.4, 1.3, face_out, 11, wob=0.6)
Tw = strokes(120, 37, 264, -0.15, 0.35, sweep, 12, wob=0.25)
Tf = strokes(170, 27, 192, 0.25, 0.6, face_last, 13, wob=0.35)
tm = np.stack([Tp, Tw, Tf], -1)
Image.fromarray((tm * 255).round().astype(np.uint8), 'RGB').save('site/img/life-wc-time.webp', lossless=True, quality=100, method=6)

for f in ('pencil', 'wash', 'time'):
    import os
    print(f, os.path.getsize('site/img/life-wc-%s.webp' % f))
