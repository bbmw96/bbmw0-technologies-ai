# Original procedural scenes. usage: scene4.py <oasis|valley> <out_dir> <seed>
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
if kind=='oasis':
    hz=1330
    base=grad([(0,(8,8,30)),(0.4,(40,34,78)),(0.62,(120,76,104)),(hz/H,(206,130,104)),(hz/H+0.001,(40,30,56)),(1,(8,8,20))])
    add(disc(250,240,52,(248,236,214),(214,170,190)))
    dune(1250,45,0.6,(74,46,72));dune(1300,30,3.1,(48,30,52))
    l=layer();d=ImageDraw.Draw(l);d.rectangle([0,1345,W,H],fill=(22,24,48,255));add(l)
    d=ImageDraw.Draw(base)
    for _ in range(480):
        y=random.randrange(1355,1720);x=random.randrange(W-60);d.line([x,y,x+random.uniform(12,50),y],fill=(92,70,104),width=2)
    dune(1760,35,1.7,(12,9,20))
    def palm(x,y,h,lean,col=(14,10,22)):
        l=layer();d=ImageDraw.Draw(l);pts=[(x+lean*(t/30)**2,y-h*t/30) for t in range(31)]
        for i in range(30): d.line([pts[i],pts[i+1]],fill=col+(255,),width=int(22-12*i/30))
        tx,ty=pts[-1]
        for a in [-170,-140,-112,-80,-52,-22,8,192]:
            r=math.radians(a);L=h*0.42*random.uniform(0.8,1.1)
            sp=[(tx+math.cos(r)*L*s,ty+math.sin(r)*L*s+L*0.6*s*s) for s in np.linspace(0,1,24)]
            for i in range(23):
                d.line([sp[i],sp[i+1]],fill=col+(255,),width=6)
                w=L*0.2*math.sin(math.pi*(i+1)/25)
                d.line([sp[i],(sp[i][0]-w*0.45,sp[i][1]+w)],fill=col+(255,),width=4)
                d.line([sp[i],(sp[i][0]+w*0.45,sp[i][1]+w)],fill=col+(255,),width=4)
        add(l)
    for x,y,h,lean in [(130,1380,420,60),(235,1370,300,-40),(935,1390,470,-80),(830,1360,270,40),(60,1800,520,110),(1010,1830,600,-120)]:
        palm(x,y,h,lean)
    st=stars(220,850);ov=mist([(1270,70.0),(1420,80.0)],(226,188,200),80)
else:
    base=grad([(0,(12,22,46)),(0.35,(44,76,104)),(0.55,(150,160,156)),(0.64,(232,196,150)),(1,(232,196,150))])
    add(disc(330,1010,58,(255,240,210),(255,205,150)))
    for y0,amp,ph,col in [(1150,90,0.4,(112,134,134)),(1270,110,2.6,(80,108,106)),(1420,120,4.4,(52,82,78)),(1590,110,1.3,(30,56,52)),(1780,80,5.2,(14,30,30))]:
        l=layer();d=ImageDraw.Draw(l)
        pts=[(x,y0+amp*math.sin(x/230+ph)+amp*0.35*math.sin(x/71+ph*3)) for x in range(0,W+8,8)]
        d.polygon(pts+[(W,H),(0,H)],fill=col+(255,))
        for k in range(1,6):
            d.line([(x,y+k*24+4*math.sin(x/90+k)) for x,y in pts],fill=tuple(min(255,c+14) for c in col)+(120,),width=3)
        add(l)
    l=layer();d=ImageDraw.Draw(l)
    left=[];right=[]
    for i in range(61):
        t=i/60;y=1430+(H-1430)*t;x=600+math.sin(t*7.5)*150*(0.3+t);w=6+190*t**2;left.append((x-w/2,y));right.append((x+w/2,y))
    d.polygon(left+right[::-1],fill=(150,178,176,235));add(l)
    st=stars(110,560);ov=mist([(1230,80.0),(1400,90.0),(1570,70.0)],(232,226,214),115)
base.convert('RGB').save(f'{out}/base.png');st.save(f'{out}/stars.png');ov.save(f'{out}/haze.png');print('ok',kind)
