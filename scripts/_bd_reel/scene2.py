# Original procedural scenes. usage: scene2.py <sea|peaks> <out_dir> <seed>
import sys,random,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
kind,out,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]);random.seed(seed);np.random.seed(seed)
W,H=1080,1920
def grad(stops):
    ys=np.linspace(0,1,H);a=np.stack([np.interp(ys,[s for s,_ in stops],[c[i] for _,c in stops]) for i in range(3)],-1)
    return Image.fromarray(np.repeat(a[:,None,:],W,1).astype(np.uint8)).convert('RGBA')
def layer():return Image.new('RGBA',(W,H),(0,0,0,0))
def disc(cx,cy,r,col,glow):
    g=layer();ImageDraw.Draw(g).ellipse([cx-r*3,cy-r*3,cx+r*3,cy+r*3],fill=glow+(90,));g=g.filter(ImageFilter.GaussianBlur(r*1.1))
    ImageDraw.Draw(g).ellipse([cx-r,cy-r,cx+r,cy+r],fill=col+(255,));return g
def stars(n,maxy):
    s=layer();d=ImageDraw.Draw(s)
    for _ in range(n):
        x=random.randrange(W);y=random.randrange(maxy);r=random.choice([1,1,2,2,3])
        d.ellipse([x-r,y-r,x+r,y+r],fill=(240,240,255,random.randint(90,240)))
    t=Image.new('RGBA',(W*2,H),(0,0,0,0));t.paste(s,(0,0));t.paste(s,(W,0));return t
def twice(im):
    t=Image.new('RGBA',(W*2,H),(0,0,0,0));t.paste(im,(0,0));t.paste(im,(W,0));return t
if kind=='sea':
    hz=1180
    base=grad([(0,(4,8,24)),(0.45,(16,42,74)),(hz/H,(58,104,128)),(hz/H+0.001,(16,44,66)),(1,(2,8,18))])
    base=Image.alpha_composite(base,disc(830,230,64,(240,244,250),(150,190,230)))
    d=ImageDraw.Draw(base)
    for y in range(hz+8,H,9):
        sp=30+(y-hz)*0.28
        for _ in range(3):
            x=540+random.gauss(0,sp*0.6);l=random.uniform(14,60)
            d.line([x-l/2,y,x+l/2,y],fill=(int(170-80*(y-hz)/(H-hz)),200-int(80*(y-hz)/(H-hz)),220-int(70*(y-hz)/(H-hz))),width=2)
    st=stars(230,900)
    g=layer();gd=ImageDraw.Draw(g)
    for _ in range(420):
        y=random.randrange(hz+6,H-4);x=random.randrange(0,W-70);l=random.uniform(10,26+(y-hz)*0.06)
        gd.line([x,y,x+l,y],fill=(150,200,230,random.randint(25,80)),width=2)
    ov=twice(g.filter(ImageFilter.GaussianBlur(0.8)))
else:
    base=grad([(0,(10,14,40)),(0.3,(54,48,92)),(0.52,(190,112,100)),(0.62,(240,176,120)),(1,(240,176,120))])
    base=Image.alpha_composite(base,disc(760,1170,64,(255,236,200),(255,190,130)))
    def ridge(y0,amp,col):
        global base
        n=17;pts=[y0+random.uniform(-amp,amp) for _ in range(n)]
        for _ in range(5):
            new=[]
            for i in range(len(pts)-1):
                new+=[pts[i],(pts[i]+pts[i+1])/2+random.uniform(-amp,amp)*0.35*(0.55**_)]
            pts=new+[pts[-1]]
        xs=np.linspace(0,W,len(pts));l=layer();ImageDraw.Draw(l).polygon(list(zip(xs,pts))+[(W,H),(0,H)],fill=col+(255,))
        base=Image.alpha_composite(base,l)
    ridge(1150,110,(134,86,112));ridge(1290,130,(92,62,96));ridge(1440,120,(56,42,72));ridge(1610,100,(30,24,48));ridge(1780,70,(12,10,24))
    st=stars(150,620)
    n=np.random.rand(24,27).astype(np.float32)
    m=np.asarray(Image.fromarray((n*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(40))).astype(np.float32)/255
    ys=np.arange(H)[:,None];band=np.exp(-((ys-1420)/170.0)**2)
    ramp=np.ones(W);k=160;ramp2=np.linspace(0,1,k)
    mm=m.copy();mm[:,-k:]=m[:,-k:]*(1-ramp2)+m[:,:1]*ramp2
    a=(np.clip(mm,0,1)*band*120).astype(np.uint8)
    f=np.zeros((H,W,4),np.uint8);f[...,0],f[...,1],f[...,2]=236,206,210;f[...,3]=a
    ov=twice(Image.fromarray(f))
base.convert('RGB').save(f'{out}/base.png');st.save(f'{out}/stars.png');ov.save(f'{out}/haze.png');print('ok',kind)
