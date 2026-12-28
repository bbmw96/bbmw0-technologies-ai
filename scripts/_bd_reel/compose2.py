# usage: compose.py <cfg.json> <cards_dir> <scene_dir> <out.mp4>
import json,sys,subprocess
cfg=json.load(open(sys.argv[1]));cd,sd,out=sys.argv[2:5]
order=['cover']+['card-'+k for k in ['ar','en','zh','ko','ja','ms','th','es']]+['sources']
dur=[3.2]+[5.5]*8+[4.5];T=sum(dur);start=[sum(dur[:i]) for i in range(len(dur))]
ins=['-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/base.png','-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/stars.png','-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/haze.png']
for n,d in zip(order,dur): ins+=['-loop','1','-framerate','24','-t',f'{d}','-i',f'{cd}/{n}.png']
ins+=['-i','rainsrc.mp4']
f=[f"[0:v]scale=w='trunc(1080*(1+0.07*t/{T})/2)*2':h='trunc(1920*(1+0.07*t/{T})/2)*2':eval=frame,crop=1080:1920,format=yuv420p[b0]",
   "[b0][1:v]overlay=x='-mod(t*14,1080)':y=0:format=auto[b1]","[b1][2:v]overlay=x='-mod(t*9,1080)':y=0:format=auto[b2]",
   "[b2]drawbox=x=0:y=0:w=iw:h=ih:color=black@SCR:t=fill[bg]"]
prev='bg'
for i,(n,d,s) in enumerate(zip(order,dur,start)):
    k=3+i;fi='' if i==0 else f"fade=t=in:st=0:d=0.45:alpha=1,"
    f.append(f"[{k}:v]format=rgba,{fi}fade=t=out:st={d-0.45}:d=0.45:alpha=1,setpts=PTS+{s}/TB[c{i}]")
    f.append(f"[{prev}][c{i}]overlay=enable='between(t,{s},{s+d})':format=auto[o{i}]");prev=f'o{i}'
f.append(f"[{prev}]format=yuv420p[v]")
na=3+len(order)
vol='0';scr='0.5'
fg=json.load(open(sys.argv[1]));cd,sd,out=sys.argv[2:5]
order=['cover']+['card-'+k for k in ['ar','en','zh','ko','ja','ms','th','es']]+['sources']
dur=[3.2]+[5.5]*8+[4.5];T=sum(dur);start=[sum(dur[:i]) for i in range(len(dur))]
ins=['-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/base.png','-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/stars.png','-loop','1','-framerate','24','-t',f'{T}','-i',f'{sd}/haze.png']
for n,d in zip(order,dur): ins+=['-loop','1','-framerate','24','-t',f'{d}','-i',f'{cd}/{n}.png']
ins+=['-i','rainsrc.mp4']
f=[f"[0:v]scale=w='trunc(1080*(1+0.07*t/{T})/2)*2':h='trunc(1920*(1+0.07*t/{T})/2)*2':eval=frame,crop=1080:1920,format=yuv420p[b0]",
   "[b0][1:v]overlay=x='-mod(t*14,1080)':y=0:format=auto[b1]","[b1][2:v]overlay=x='-mod(t*9,1080)':y=0:format=auto[b2]",
   "[b2]drawbox=x=0:y=0:w=iw:h=ih:color=black@SCR:t=fill[bg]"]
prev='bg'
for i,(n,d,s) in enumerate(zip(order,dur,start)):
    k=3+i;fi='' if i==0 else f"fade=t=in:st=0:d=0.45:alpha=1,"
    f.append(f"[{k}:v]format=rgba,{fi}fade=t=out:st={d-0.45}:d=0.45:alpha=1,setpts=PTS+{s}/TB[c{i}]")
    f.append(f"[{prev}][c{i}]overlay=enable='between(t,{s},{s+d})':format=auto[o{i}]");prev=f'o{i}'
f.append(f"[{prev}]format=yuv420p[v]")
na=3+len(order)
vol=sys.argv[5] if len(sys.argv)>5 else '0.12'
scr=sys.argv[6] if len(sys.argv)>6 else '0.5'
fg=';'.join(f).replace('VOL',vol).replace('SCR',scr)
cmd=['ffmpeg','-v','error','-y']+ins+['-filter_complex',fg,'-map','[v]','-map',f'{na}:a','-t',f'{T}','-r','24','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',out]
print('total',T);r=subprocess.run(cmd);print('rc',r.returncode)
