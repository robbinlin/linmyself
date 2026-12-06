# usage: python3 facecrop.py <imgdir> <out.jpg>   -- same maths as --sim, crops of the faces at several p
import sys, numpy as np
from PIL import Image
D, OUTF = sys.argv[1], sys.argv[2]
PH = dict(pen=(0.0, 0.27), w1=(0.18, 0.45), w2=(0.33, 0.60), det=(0.48, 0.90))
PAPER = np.array([251, 250, 244], np.float32) / 255
CW, CH = 1600, 900; TW, TH = 640, 360
L = lambda n, m='RGB': np.asarray(Image.open('%s/life-wc-%s.webp' % (D, n)).convert(m).resize((CW, CH), Image.LANCZOS)).astype(np.float32) / 255
Lp = L('pencil', 'RGBA'); Lw = [L('wash1'), L('wash2')]
Li = np.asarray(Image.open('/home/user/lab/builds/a-poster/site/img/life-watercolor.webp').convert('RGB')).astype(np.float32) / 255
t8 = np.asarray(Image.open('%s/life-wc-time.webp' % D).convert('RGB')).astype(np.float32) / 255
Tm = dict(pen=t8[:TH, :, 0], w1=t8[:TH, :, 1], w2=t8[:TH, :, 2], det=t8[TH:, :, 0])
cl = lambda x: np.clip(x, 0, 1)
def up(m): return cl(np.asarray(Image.fromarray(m.astype(np.float32), 'F').resize((CW, CH), Image.BILINEAR)))[..., None]
def frame(p):
    u = {k: float(cl((p - a) / (b - a))) for k, (a, b) in PH.items()}
    if u['det'] >= 1: return Li
    c = np.broadcast_to(PAPER, (CH, CW, 3)).copy()
    if u['pen'] > 0:
        al = (up(cl((u['pen'] * 1.012 - Tm['pen']) / 0.012)) if u['pen'] < 1 else 1.0) * Lp[..., 3:4]
        c = c * (1 - al) + Lp[..., :3] * al
    for key, Wl in (('w1', Lw[0]), ('w2', Lw[1])):
        if u[key] <= 0: continue
        if u[key] >= 1: c = c * Wl; continue
        s = u[key] * (1 + 0.016 + 0.04) - Tm[key]
        a = up(cl(s / 0.016)); c = c * (1 - a + a * Wl)
        x = s / 0.05; e = up(np.where(x < 0, 0, np.where(x < 0.25, x / 0.25, cl((1 - x) / 0.75))) * 0.5)
        c = c * (1 - e + e * Wl)
    if u['det'] > 0:
        s = u['det'] * (1 + 0.08 + 0.07) - Tm['det']
        a = up(cl(s / 0.05)); c = c * (1 - a) + np.minimum(c, Li) * a
        b = up(cl((s - 0.08) / 0.07)); c = c * (1 - b) + Li * b
    return c
ps = [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0.2,0.3,0.45,0.6,0.75,0.85').split(',')]
box = tuple(int(v) for v in (sys.argv[4] if len(sys.argv) > 4 else "660,60,1200,520").split(","))
tiles = []
for p in ps:
    f = Image.fromarray((cl(frame(p)) * 255).astype(np.uint8)).crop(box)
    tiles.append(f)
w, h = tiles[0].size; cols = 3
sh = Image.new('RGB', (cols * (w + 4) + 4, ((len(tiles) + cols - 1) // cols) * (h + 4) + 4), (60, 60, 60))
for i, t in enumerate(tiles): sh.paste(t, (4 + (i % cols) * (w + 4), 4 + (i // cols) * (h + 4)))
sh.save(OUTF, quality=85); print(OUTF, ps)
