import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
S='/tmp/claude-0/-home-user/7159d774-8e4e-5b32-ae9f-db91a85de16c/scratchpad'
full=Image.open('/home/user/lab/source/img/portrait-snow-full.jpg').convert('RGB')
F=np.asarray(full).astype(np.int16)
cut=Image.open('/home/user/lab/cutouts/snow-full.png')
C=np.asarray(cut).astype(np.int16); ca=C[...,3]; crgb=C[...,:3]
h,w=ca.shape
# locate the cut-out in the full photo
best=None
ys,xs=np.where(ca>250); sel=np.random.RandomState(1).choice(len(ys),4000,replace=False); ys=ys[sel]; xs=xs[sel]
for oy in range(600,2000-h+1):
    for ox in range(660,820):
        if ox+w>1500: break
        d=np.abs(F[ys+oy,xs+ox]-crgb[ys,xs]).mean()
        if best is None or d<best[0]: best=(d,ox,oy)
print('offset',best)
_,ox,oy=best
A=np.zeros((2000,1500),np.float32); A[oy:oy+h,ox:ox+w]=ca/255.0
# yellow blade
hsv=np.asarray(full.convert('HSV')).astype(np.int16); H,Sat,V=hsv[...,0],hsv[...,1],hsv[...,2]
box=np.zeros((2000,1500),bool); box[1380:1545,1040:1375]=True
yel=box&(H>=18)&(H<=42)&(Sat>120)&(V>110)
yel=np.pad(yel,20); yel=ndi.binary_closing(yel,iterations=16); yel=yel[20:-20,20:-20]; yel=ndi.binary_fill_holes(yel)
lab,n=ndi.label(yel); 
if n>1:
    sizes=ndi.sum(yel,lab,range(1,n+1)); yel=lab==(1+int(np.argmax(sizes)))
yel=ndi.gaussian_filter(yel.astype(np.float32),2.2)>0.5
print('blade bbox', np.where(yel.any(0))[0][[0,-1]], np.where(yel.any(1))[0][[0,-1]], 'px', int(yel.sum()))
# dark bracket between glove and blade
bb=np.zeros((2000,1500),bool); bb[1385:1500,1095:1185]=True
dark=bb&(V<95)&(Sat<110)
dark=ndi.binary_closing(dark,iterations=2)
lab,n=ndi.label(dark|yel)
keep=np.zeros_like(dark)
if n:
    # keep dark components touching the blade or the person mask
    ids=set(np.unique(lab[ndi.binary_dilation(yel,iterations=3)]))-{0}
    for i in ids: keep|=(lab==i)
bracket=keep&dark
print('bracket px', int(bracket.sum()))
prop=(yel|bracket).astype(np.float32)
prop=np.asarray(Image.fromarray((prop*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)/255
U=np.maximum(A,prop)
def save(alpha,name,pad=4):
    ys=np.where(alpha.max(1)>0.02)[0]; xs=np.where(alpha.max(0)>0.02)[0]
    x0,x1,y0,y1=max(xs[0]-pad,0),min(xs[-1]+pad,1500),max(ys[0]-pad,0),min(ys[-1]+pad,2000)
    rgba=np.dstack([np.asarray(full),(alpha*255).astype(np.uint8)])[y0:y1,x0:x1]
    im=Image.fromarray(rgba,'RGBA'); im.save(name); print(name, im.size, 'origin', (x0,y0)); return im
a=save(U,'/home/user/lab/cutouts/snow-full-shovel.png')
b=save(prop,'/home/user/lab/cutouts/shovel-blade.png')
# preview on yellow + navy
for im,nm in ((a,'pv-a'),(b,'pv-b')):
    bg=Image.new('RGB',(im.width*2+60,im.height+40),(255,194,26)); bg.paste((20,33,61),(im.width+30,0,bg.width,bg.height))
    bg.paste(im,(20,20),im); bg.paste(im,(im.width+40,20),im); bg.save(f'{S}/{nm}.jpg',quality=90)
