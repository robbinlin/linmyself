import sys, glob, os
from PIL import Image
src, prefix, out, cols, w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
per = int(sys.argv[6]) if len(sys.argv) > 6 else 9
files = sorted(glob.glob(os.path.join(src, prefix + '*.jpg')))
k = 0
for i in range(0, len(files), per):
    chunk = files[i:i+per]; ims = []
    for f in chunk:
        im = Image.open(f).convert('RGB'); h = round(im.height * w / im.width); ims.append(im.resize((w, h), Image.LANCZOS))
    rows = (len(ims) + cols - 1) // cols; h = max(im.height for im in ims); g = 6
    sheet = Image.new('RGB', (cols * w + (cols + 1) * g, rows * h + (rows + 1) * g), (40, 40, 40))
    for j, im in enumerate(ims): sheet.paste(im, (g + (j % cols) * (w + g), g + (j // cols) * (h + g)))
    k += 1; p = f'{out}-{k}.jpg'; sheet.save(p, quality=80); print(p, sheet.size, len(ims))
