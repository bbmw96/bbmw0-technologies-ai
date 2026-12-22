# Original procedural night scenes (no stock footage). usage: scene.py <dunes|skyline> <out_dir> <seed>
import sys,random,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
kind,out,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]);random.seed(seed);np.random.seed(seed)
W,H=1080,1920
def grad(top,bot,hz=0.62):
    a=np.zeros((H,W,3),np.float32)
    for y in range(H):
        t=min(1,y/(H*hz));t=t**1.6
        a[y,:,:]=[top[i]*(1-t)+bot[i]*t for i in range(3)]
    return Image.fromarray(a.astype(np.uint8))
def stars(w,n,alpha=255):
    im=Image.new('RGBA',(w,H),(0,0,0,0));d=ImageDraw.Draw(im)
    for _ in range(n):
        x=random.randrange(w);y=int(random.random()**1.5*H*0.7);r=random.choice([1,1,1,2,2,3]);c=random.choice([(255,255,240),(255,235,200),(210,225,255)])
        d.ellipse([x-r,y-r,x+r,y+r],fill=c+(random.randint(120,alpha),))
    g=im.filter(ImageFilter.GaussianBlur(1.2));return Image.alpha_composite(g,im)
def tile_stars(n):
    base=stars(W,n)  # tile: duplicate for seamless horizontal scroll
    t=Image.new('RGBA',(W*2,H));t.paste(base,(0,0));t.paste(base,(W,0));return t
def haze(col):
    n=np.random.rand(H//8,W//8*3).astype(np.float32)
    im=Image.fromarray((n*255).astype(np.uint8)).resize((W*3,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(90))
    a=np.asarray(im).astype(np.float32);a=(a-a.min())/(a.max()-a.min());a=np.clip((a-0.45)*1.6,0,1)*70
    mid=a[:,W:W*2]  # roughly tile-able crop after heavy blur: blend edges
    full=np.zeros((H,W*2,4),np.uint8);full[...,0],full[...,1],full[...,2]=col
    two=np.concatenate([mid,mid],axis=1)
    # cross-fade seam
    k=120;ramp=np.linspace(0,1,k)[None,:]
    two[:,W-k:W]=mid[:,-k:]*(1-ramp)+mid[:,:k]*ramp
    two[:,W:W+k]=two[:,W-k:W] if False else two[:,W:W+k]
    full[...,3]=two.astype(np.uint8);return Image.fromarray(full)
def moon(cx,cy,r,glow):
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    g=Image.new('RGBA',(W,H),(0,0,0,0));gd=ImageDraw.Draw(g)
    gd.ellipse([cx-r*3,cy-r*3,cx+r*3,cy+r*3],fill=glow+(70,));g=g.filter(ImageFilter.GaussianBlur(r*1.2))
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(250,244,225,255))
    d.ellipse([cx-r+r*0.55,cy-r-r*0.1,cx+r+r*0.55,cy+r-r*0.1],fill=(0,0,0,0))
    # carve crescent
    m=Image.new('L',(W,H),0);md=ImageDraw.Draw(m);md.ellipse([cx-r,cy-r,cx+r,cy+r],fill=255);md.ellipse([cx-r+r*0.5,cy-r*1.05,cx+r+r*0.5,cy+r*0.95],fill=0)
    cres=Image.new('RGBA',(W,H),(250,244,225,255));cres.putalpha(m)
    return Image.alpha_composite(g,cres.filter(ImageFilter.GaussianBlur(0.8)))
if kind=='dunes':
    sky=grad((6,10,28),(34,42,84)).convert('RGBA')
    sky=Image.alpha_composite(sky,moon(780,420,95,(150,170,255)))
    sc=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(sc)
    layers=[(1180,(18,24,50),0.0014,70,5),(1350,(11,15,34),0.0019,95,9),(1560,(5,7,18),0.0025,120,13)]
    for base,col,fr,amp,ph in layers:
        pts=[(x,base-amp*math.sin(x*fr*math.pi*2+ph)-amp*0.5*math.sin(x*fr*5+ph*2)) for x in range(0,W+1,6)]
        d.polygon(pts+[(W,H),(0,H)],fill=col+(255,))
    fg=sc;haze_col=(120,140,200);stars_n=260
else:
    sky=grad((10,12,40),(176,96,70),0.70).convert('RGBA')
    sky=Image.alpha_composite(sky,moon(250,330,70,(255,220,170)))
    sc=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(sc)
    gy=1500;col=(8,8,20,255)
    d.rectangle([0,gy,W,H],fill=col)
    def dome(cx,w,h,base):
        d.pieslice([cx-w//2,base-h,cx+w//2,base+h],180,360,fill=col);d.rectangle([cx-w//2,base,cx+w//2,gy],fill=col)
        d.rectangle([cx-4,base-h-38,cx+4,base-h+4],fill=col);d.ellipse([cx-9,base-h-52,cx+9,base-h-34],fill=col)
    def minaret(cx,w,top):
        d.rectangle([cx-w//2,top,cx+w//2,gy],fill=col);d.rectangle([cx-w//2-9,top+110,cx+w//2+9,top+128],fill=col)
        d.polygon([(cx-w//2-4,top),(cx+w//2+4,top),(cx,top-95)],fill=col);d.ellipse([cx-6,top-118,cx+6,top-100],fill=col)
    dome(540,420,230,1370);dome(300,200,110,1420);dome(780,200,110,1420);dome(140,130,70,1440);dome(940,130,70,1440)
    minaret(120,40,1000);minaret(960,40,1000);minaret(430,26,1130);minaret(650,26,1130)
    d.rectangle([0,1440,W,gy],fill=col)
    wd=ImageDraw.Draw(sc)
    for _ in range(46):
        x=random.randrange(60,W-60);y=random.randrange(1400,1480)
        if sc.getpixel((x,y))[3]>0 and random.random()<0.55: wd.rectangle([x,y,x+8,y+16],fill=(255,200,110,255))
    for x0,top in [(120,1000),(960,1000),(430,1130),(650,1130)]:
        for k in range(3): wd.rectangle([x0-4,top+170+k*90,x0+4,top+196+k*90],fill=(255,200,110,255))
    wd.rectangle([524,1250,556,1310],fill=(255,200,110,255))
    fg=sc;haze_col=(230,160,130);stars_n=170
base=Image.alpha_composite(sky,fg)
base.convert('RGB').save(f'{out}/base.png')
tile_stars(stars_n).save(f'{out}/stars.png')
haze(haze_col).save(f'{out}/haze.png')
print('scene',kind,'ok')
