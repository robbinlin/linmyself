# python3 tools/sheet.py <full.jpg> <out.jpg> [chunkH=2000] [cols=4] [scale=0.4] [startChunk=0]
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
ch = int(sys.argv[3]) if len(sys.argv) > 3 else 2000
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 4
sc = float(sys.argv[5]) if len(sys.argv) > 5 else 0.4
start = int(sys.argv[6]) if len(sys.argv) > 6 else 0
im = Image.open(src); W, H = im.size
tiles = []
y = start * ch
while y < H and len(tiles) < cols:
    t = im.crop((0, y, W, min(H, y + ch))); t = t.resize((int(W * sc), int(t.height * sc)), Image.LANCZOS); tiles.append(t); y += ch
bg = Image.new('RGB', (sum(t.width for t in tiles) + 8 * (len(tiles) + 1), max(t.height for t in tiles) + 16), (30, 30, 30))
x = 8
for t in tiles: bg.paste(t, (x, 8)); x += t.width + 8
bg.save(out, quality=84); print(out, bg.size, 'page', (W, H))
