import re,io
p='/home/user/lab/builds/a-poster/site/style.css'
s=open(p,encoding='utf8').read()

def between(s,a,b,new):
    i=s.index(a); j=s.index(b,i)
    return s[:i]+new+s[j:]

career='''/* ───────────── 一路走來 career ───────────── */
.sec--career{background:var(--cream2)}
.road{--span:calc(var(--y1) - var(--y0));--H:clamp(430px,56vh,520px);--rr:clamp(16px,2vw,30px);position:relative;margin-right:calc(var(--pad) * -1)}
.road__bars{position:relative;height:var(--H)}
.glaze{--x:calc((var(--s) - var(--y0)) / var(--span) * 100%);--w:calc((var(--e) - var(--s)) / var(--span) * 100%)}
.glaze__bar{position:absolute;left:var(--x);width:var(--w);top:calc(var(--H) * var(--t));height:calc(var(--H) * var(--h));border-radius:var(--rr);background:var(--col);mix-blend-mode:multiply}
.glaze[data-open] .glaze__bar{border-radius:var(--rr) 0 0 var(--rr)}
.glaze__label{position:absolute;left:var(--x);top:calc(var(--H) * .735);max-width:var(--lw,17em);display:flex;flex-direction:column;align-items:flex-start;line-height:1.3}
.glaze__label b{font-size:clamp(20px,2.1vw,34px);font-weight:900;line-height:1.15}
.glaze__when{font-weight:900;font-size:.92em;font-variant-numeric:tabular-nums;margin-top:.2em}
.glaze__org{font-weight:600;font-size:.86em;line-height:1.4;margin-top:.25em}
/* three lanes that overlap: upper .22–.46, middle .34–.60, lower .50–.65 */
.glaze--consultctr{--col:var(--pink);--t:.22;--h:.24}
.glaze--bigdata{--col:#79C3EE;--t:.22;--h:.24}
.glaze--fellow{--col:var(--shovel);--t:.34;--h:.26}
.glaze--now{--col:var(--amber);--t:.34;--h:.26}
.glaze--visit{--col:var(--apricot);--t:.50;--h:.15}
.glaze--consult{--col:var(--ink);--t:.955;--h:.016}
.glaze--consult .glaze__bar{mix-blend-mode:normal;height:7px;border-radius:4px 0 0 4px}
/* labels above their bar: a leader runs from the words down into the glaze */
.glaze--consultctr .glaze__label,.glaze--bigdata .glaze__label{top:0;left:calc(var(--x) + var(--rr));height:calc(var(--H) * .22 + 14px);padding-left:14px;border-left:5px solid var(--ink);border-radius:3px;--lw:15.5em}
/* labels under their bar */
.glaze--fellow .glaze__label,.glaze--visit .glaze__label{left:calc(var(--x) + var(--rr));padding-left:14px;border-left:5px solid var(--ink);border-radius:3px}
.glaze--fellow .glaze__label{top:calc(var(--H) * .60 - 14px);padding-top:calc(var(--H) * .135 + 14px);--lw:14.5em}
.glaze--visit .glaze__label{top:calc(var(--H) * .65 - 14px);padding-top:calc(var(--H) * .085 + 14px);--lw:19em}
.glaze--consult .glaze__label{max-width:calc(20% - 8px)}
/* the present: the words stand in the open years and point at the glaze that runs off the edge */
.glaze--now .glaze__label{left:auto;right:calc(100% - var(--x) + 16px);top:calc(var(--H) * .34);height:calc(var(--H) * .26);justify-content:center;align-items:flex-end;text-align:right;max-width:none;white-space:nowrap}
.glaze--now .glaze__label b{font-size:clamp(24px,2.7vw,44px)}
.road__years{position:relative;height:2em;margin-top:10px}
.road__years span{position:absolute;left:calc((var(--s) - var(--y0)) / var(--span) * 100%);font-weight:900;font-size:clamp(13px,1.1vw,17px);font-variant-numeric:tabular-nums;line-height:1}
.career__notes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(18px,3vw,56px);margin-top:clamp(36px,7vh,80px);max-width:1180px}
.career__notes p{font-weight:700;font-size:1.04em}
.career__notes .quiet{font-weight:500;font-size:.96em}

'''
s=between(s,'/* ───────────── 一路走來 career','/* ───────────── 講台之外 life',career)

src='''.source{--pw:min(34vw,calc(var(--vh) * 66));display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:clamp(20px,4vw,72px);margin-top:clamp(72px,14vh,170px);padding-top:clamp(20px,3vh,32px);border-top:5px solid var(--ink);border-radius:3px}
.source__title{font-size:clamp(30px,5.2vw,92px);font-weight:900;line-height:1.14;letter-spacing:-.012em;align-self:start}
.source__title span{display:block;white-space:nowrap}
.source__photo{position:relative;width:var(--pw);margin-right:clamp(150px,17vw,260px)}
.source__photo img{border-radius:var(--r);width:100%}
.source__photo figcaption{position:absolute;inset:0;pointer-events:none}
.swatch{position:absolute;left:calc(var(--px) * 100%);top:calc(var(--py) * 100%);display:flex;align-items:center;font-weight:900;font-size:clamp(13px,1.3vw,20px);line-height:1;white-space:nowrap;transform:translateY(-50%)}
.swatch i{flex:none;width:clamp(16px,1.5vw,22px);aspect-ratio:1;border-radius:50%;background:var(--sw);box-shadow:0 0 0 3px var(--cream);margin-left:calc(clamp(16px,1.5vw,22px) / -2)}
.swatch::before{content:"";order:1;flex:none;height:3px;border-radius:3px;background:var(--cream);width:calc(var(--pw) * (1 - var(--px)) + var(--out,14px));margin:0 10px 0 4px}
.swatch--shovel{--sw:var(--shovel)}
.swatch--ink{--sw:var(--ink)}
.swatch--verm{--sw:var(--verm)}
.swatch--cobalt{--sw:var(--cobalt)}
'''
s=between(s,'.source{display:grid','.foot{display:flex',src)

mob_c='''  /* career: glazes on top, the labels become a keyed list underneath */
  .road__bars{height:auto;padding-top:150px;display:flex;flex-direction:column;gap:16px}
  .glaze__bar,.glaze--consult .glaze__bar{top:calc(var(--mt) * 1px);height:calc(var(--mh) * 1px);border-radius:14px}
  .glaze[data-open] .glaze__bar{border-radius:14px 0 0 14px}
  .glaze--fellow{--mt:34;--mh:54}.glaze--consultctr{--mt:16;--mh:54}.glaze--bigdata{--mt:16;--mh:54}.glaze--visit{--mt:66;--mh:34}.glaze--now{--mt:34;--mh:54}.glaze--consult{--mt:116;--mh:7}
  .glaze .glaze__label{position:relative;left:auto;right:auto;top:auto;height:auto;max-width:none;padding:0 0 0 34px;border:0;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;white-space:normal}
  .glaze .glaze__label b{font-size:22px}
  .glaze__label::before{content:"";position:absolute;left:0;top:.2em;width:22px;height:22px;border-radius:8px;background:var(--col)}
  .road__years{position:absolute;left:0;right:0;top:128px;margin:0}
  .road__years span:nth-child(2n){display:none}
  .career__notes{grid-template-columns:1fr}

'''
s=between(s,'  /* career: glazes on top','  .life{grid-template-columns:repeat(6',mob_c)
s=s.replace('''  .source{grid-template-columns:1fr}
  .source__photo{width:78%;margin:0 auto}''','''  .source{--pw:56vw;grid-template-columns:1fr}
  .source__photo{margin:0}
  .swatch{font-size:13px;--out:8px}
  .swatch::before{margin:0 6px 0 3px}''')
open(p,'w',encoding='utf8').write(s)

p='/home/user/lab/builds/a-poster/site/index.html'
h=open(p,encoding='utf8').read()
h=h.replace('<p class="source__title">原來都在這張照片裡</p>','<p class="source__title"><span>原來都在</span><span>這張照片裡</span></p>')
for a,b in [('--px:79%;--py:73.5%','--px:.79;--py:.735'),('--px:62.5%;--py:35.5%','--px:.625;--py:.355'),('--px:63%;--py:69%','--px:.63;--py:.69'),('--px:62%;--py:85%','--px:.62;--py:.85')]:
    assert a in h; h=h.replace(a,b)
open(p,'w',encoding='utf8').write(h)
print('ok')
