# python3 tools/slices.py shots/full.jpg prefix [sliceH] [scale] -> shots/<prefix>-NN.jpg
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src,prefix=sys.argv[1],sys.argv[2]
sh=int(sys.argv[3]) if len(sys.argv)>3 else 1800
sc=float(sys.argv[4]) if len(sys.argv)>4 else 0.6
start=int(sys.argv[5]) if len(sys.argv)>5 else 0
im=Image.open(src); W,H=im.size; n=0
for y in range(start,H,sh):
    c=im.crop((0,y,W,min(H,y+sh))); c=c.resize((int(c.width*sc),int(c.height*sc)),Image.LANCZOS)
    c.save(f'shots/{prefix}-{n:02d}.jpg',quality=80); n+=1
print(n,'slices',W,H)
