# python3 tools/blur_plate.py  — privacy: blur the red truck's licence plate in every shipped image that shows it.
# Plate in the 1500x2000 source: x 502-573, y 1071-1105. portrait-snow.(jpg|webp) is a 1:1 crop offset (546,584)
# (found by template matching), so the plate sits at x -44..27, y 487..521 there (partly visible at the left edge).
# Soft gaussian restricted to the plate rectangle, feathered edge. portrait-snow-full.webp is regenerated from the
# source; portrait-snow.(jpg|webp) have no separate source and are blurred in place (re-running only blurs more).
from PIL import Image, ImageFilter, ImageDraw
SRC = '/home/user/lab/source/img/portrait-snow-full.jpg'
IMG = '/home/user/lab/builds/a-poster/site/img/'
PLATE = (500, 1068, 576, 1108)

def blur(im, box, radius=7, feather=6):
    x0, y0, x1, y1 = box
    blurred = im.filter(ImageFilter.GaussianBlur(radius))
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((x0, y0, x1, y1), radius=6, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(feather / 2))
    return Image.composite(blurred, im, m)

full = Image.open(SRC).convert('RGB')
full = blur(full, PLATE)
full.save(IMG + 'portrait-snow-full.webp', 'WEBP', quality=80, method=6)

ox, oy = 546, 584
box = (PLATE[0] - ox, PLATE[1] - oy, PLATE[2] - ox, PLATE[3] - oy)
for f, kw in (('portrait-snow.jpg', dict(quality=88, optimize=True, progressive=True)), ('portrait-snow.webp', dict(quality=82, method=6))):
    im = Image.open(IMG + f).convert('RGB')
    im = blur(im, box)
    im.save(IMG + f, **kw)
print('ok')
