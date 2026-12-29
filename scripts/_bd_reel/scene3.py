# Original procedural scenes. usage: scene3.py <forest|aurora> <out_dir> <seed>
import sys,random,math,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
exec(open('scene2.py').read().split("if kind=='sea':")[0])
os.makedirs(out,exist_ok=True)
def add(l):
    global base;base=Image.alpha_composite(base,l)
if kind=='forest':
    base=grad([(0,(3,10,16)),(0.45,(14,44,50)),(0.68,(62,104,100)),(1,(20,40,40))])
    add(disc(950,105,46,(232,240,226),(140,200,180)))
    def pines(y0,h,step,col):
        l=layer();d=ImageDraw.Draw(l);x=-40
        while x<W+40:
            th=h*random.uniform(0.6,1.25);y=y0+random.uniform(-30,30);hw=th*0.2
            for i in range(9):
                t=y-th+th*i/10;w=hw*(i+1.5)/9
                d.polygon([(x,t-th*0.06),(x-w,t+th*0.16),(x+w,t+th*0.16)],fill=col+(255,))
            d.rectangle([x-4,y-th*0.1,x+4,y+40],fill=col+(255,));x+=random.uniform(step*0.6,step*1.3)
        d.rectangle([0,y0+25,W,H],fill=col+(255,));add(l)
    for y0,h,step,col in [(1230,250,48,(46,82,82)),(1390,330,66,(32,62,64)),(1580,420,88,(19,42,46)),(1830,520,120,(7,20,24))]:
        pines(y0,h,step,col)
    st=stars(190,760)
    n=(np.random.rand(20,18)*255).astype(np.uint8);n=np.concatenate([n,n,n],1)
    m=np.asarray(Image.fromarray(n).resize((W*3,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(35))).astype(np.float32)[:,W:W*2]/255
    ys=np.arange(H)[:,None];a=(m*(np.exp(-((ys-1330)/90.0)**2)+np.exp(-((ys-1560)/110.0)**2))*105).clip(0,255).astype(np.uint8)
    f=np.zeros((H,W,4),np.uint8);f[...,:3]=(190,220,214);f[...,3]=a
    ov=twice(Image.fromarray(f))
else:
    hz=1360
    base=grad([(0,(3,6,20)),(0.5,(10,26,48)),(hz/H,(30,66,78)),(hz/H+0.001,(12,30,44)),(1,(3,8,16))])
    l=layer();d=ImageDraw.Draw(l);x=0;pts=[(0,hz)]
    while x<W:
        x+=random.randint(70,170);pts.append((x,hz-random.randint(40,230)))
    d.polygon(pts+[(W,hz)],fill=(8,16,30,255));add(l)
    d=ImageDraw.Draw(base)
    for _ in range(520):
        y=random.randrange(hz+8,H);x=random.randrange(W-60);d.line([x,y,x+random.uniform(12,55),y],fill=(36,92,96),width=2)
    st=stars(260,1000)
    X=np.arange(W)/W*2*math.pi;ys=np.arange(H)[:,None].astype(np.float32)
    f=np.zeros((H,W,4),np.float32)
    for y0,amp,k,ph,col,al in [(520,110,1,0.3,(90,230,160),135),(700,90,2,2.1,(80,190,200),95),(380,80,3,4.0,(150,130,220),70)]:
        c=y0+amp*np.sin(k*X+ph)+30*np.sin(5*X+ph*2)
        dy=ys-c[None,:]
        band=np.where(dy<0,np.exp(-(dy/190.0)**2),np.exp(-(dy/45.0)**2))
        rays=0.7+0.3*np.sin(37*X+ph)*np.sin(13*X)
        a=band*rays[None,:]*al
        f[...,:3]+=a[...,None]*np.array(col,np.float32);f[...,3]+=a
    f[...,:3]/=np.maximum(f[...,3:],1e-3);f[...,3]=f[...,3].clip(0,190)
    ov=twice(Image.fromarray(f.clip(0,255).astype(np.uint8)))
base.convert('RGB').save(f'{out}/base.png');st.save(f'{out}/stars.png');ov.save(f'{out}/haze.png');print('ok',kind)
