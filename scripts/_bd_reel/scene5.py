# Original procedural scenes. usage: scene4.py <canyon|snow> <out_dir> <seed>
import sys,random,math,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'scene2.py')).read().split("if kind=='sea':")[0])
os.makedirs(out,exist_ok=True)
def add(l):
    global base;base=Image.alpha_composite(base,l)
def mist(bands,col,al):
    n=(np.random.rand(20,18)*255).astype(np.uint8);n=np.concatenate([n,n,n],1)
    m=np.asarray(Image.fromarray(n).resize((W*3,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(35))).astype(np.float32)[:,W:W*2]/255
    ys=np.arange(H)[:,None];e=sum(np.exp(-((ys-y)/s)**2) for y,s in bands)
    f=np.zeros((H,W,4),np.uint8);f[...,:3]=col;f[...,3]=(m*e*al).clip(0,255).astype(np.uint8)
    return twice(Image.fromarray(f))
def dune(y0,amp,ph,col):
    l=layer();d=ImageDraw.Draw(l)
    d.polygon([(x,y0+amp*math.sin(x/260+ph)) for x in range(0,W+10,10)]+[(W,H),(0,H)],fill=col+(255,));add(l)
if kind=='canyon':
    base=grad([(0,(18,16,48)),(0.38,(74,52,100)),(0.6,(200,112,96)),(0.72,(242,180,120)),(1,(242,180,120))])
    add(disc(760,1080,66,(255,232,190),(255,180,130)))
    def mesa(y0,col,n,seed):
        l=layer();d=ImageDraw.Draw(l);r=random.Random(seed);x=0;pts=[(0,H)]
        while x<W:
            w=r.randrange(90,220);y=y0+r.randrange(-110,90);pts+=[(x,y+40),(x+18,y),(x+w-18,y),(x+w,y+40)];x+=w
        pts+=[(W,H)];d.polygon(pts,fill=col+(255,))
        for k in range(1,9): d.line([(0,y0+60+k*34),(W,y0+60+k*34+r.randrange(-8,8))],fill=tuple(min(255,c+18) for c in col)+(70,),width=5)
        add(l)
    mesa(1200,(150,80,92),1,3);mesa(1370,(108,52,66),1,11);mesa(1560,(70,32,46),1,23);mesa(1770,(30,14,24),1,31)
    st=stars(120,600);ov=mist([(1290,60.0),(1470,70.0)],(244,196,168),85)
else:
    base=grad([(0,(4,8,24)),(0.45,(20,34,70)),(0.66,(76,100,140)),(1,(150,168,196))])
    add(disc(190,120,50,(236,240,250),(150,170,220)))
    for y0,amp,ph,col in [(1230,80,0.9,(96,118,156)),(1390,95,3.2,(130,150,184)),(1560,80,5.0,(168,186,214)),(1760,60,1.9,(204,216,236))]:
        l=layer();d=ImageDraw.Draw(l)
        d.polygon([(x,y0+amp*math.sin(x/280+ph)+amp*0.3*math.sin(x/90+ph*2)) for x in range(0,W+8,8)]+[(W,H),(0,H)],fill=col+(255,));add(l)
    st=stars(240,900)
    l=layer();d=ImageDraw.Draw(l)
    for _ in range(620):
        x=random.randrange(W);y=random.randrange(H);r=random.choice([1,2,2,3,4]);d.ellipse([x-r,y-r,x+r,y+r],fill=(240,245,255,random.randrange(70,170)))
    ov=twice(l)
base.convert('RGB').save(f'{out}/base.png');st.save(f'{out}/stars.png');ov.save(f'{out}/haze.png');print('ok',kind)
