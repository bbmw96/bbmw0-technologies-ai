# Original procedural scenes. usage: scene6.py <hills|road> <out_dir> <seed>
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
def wave(y0,amp,ph,per,col):
    l=layer();d=ImageDraw.Draw(l);f=lambda x:y0+amp*math.sin(x/per+ph)
    d.polygon([(x,f(x)) for x in range(0,W+8,8)]+[(W,H),(0,H)],fill=col+(255,));add(l);return f
if kind=='hills':
    base=grad([(0,(20,30,70)),(0.4,(86,100,150)),(0.6,(226,160,128)),(0.7,(250,208,150)),(1,(250,208,150))])
    add(disc(300,1090,70,(255,240,200),(255,196,130)))
    for i,(y0,col) in enumerate([(1190,(112,128,128)),(1330,(72,108,92)),(1480,(46,86,66)),(1650,(28,60,44)),(1810,(12,34,26))]):
        f=wave(y0,60+i*8,i*1.9,240,col)
        l=layer();d=ImageDraw.Draw(l)
        for k in range(1,6):
            d.line([(x,f(x)+k*24+6*math.sin(x/110+k)) for x in range(0,W+8,8)],fill=tuple(min(255,c+30) for c in col)+(95,),width=4)
        add(l)
    st=stars(90,500);ov=mist([(1260,55.0),(1410,60.0)],(248,214,184),80)
else:
    base=grad([(0,(12,10,34)),(0.4,(52,34,82)),(0.6,(170,80,100)),(0.68,(236,142,100)),(1,(236,142,100))])
    add(disc(540,1200,60,(255,222,170),(255,160,110)))
    wave(1270,30,0.4,170,(60,36,64));wave(1310,14,2.0,300,(40,26,44))
    l=layer();d=ImageDraw.Draw(l)
    def cx(t):return 540+150*math.sin(t*5.2)*(1-t*0.4)
    ts=[i/200 for i in range(201)]
    y=lambda t:1318+(H-1318)*t**1.4
    wd=lambda t:5+330*t**1.5
    d.polygon([(cx(t)-wd(t),y(t)) for t in ts]+[(cx(t)+wd(t),y(t)) for t in ts[::-1]],fill=(112,80,88,255))
    for i in range(8,196,12):
        d.line([(cx(i/200),y(i/200)),(cx((i+6)/200),y((i+6)/200))],fill=(232,190,150,190),width=max(2,int(wd(i/200)*0.05)))
    add(l)
    st=stars(200,720);ov=mist([(1300,45.0)],(232,160,140),90)
base.convert('RGB').save(f'{out}/base.png');st.save(f'{out}/stars.png');ov.save(f'{out}/haze.png');print('ok',kind)
