from pathlib import Path
from PIL import Image
import subprocess as sp
import numpy as np

ff='/opt/homebrew/bin/ffmpeg'
path='ch4_ending_v5.mp4'
sp.run(['/opt/homebrew/bin/ffprobe','-v','error','-show_entries','stream=codec_name,pix_fmt,width,height,r_frame_rate,duration,nb_frames',path],check=True)
dest=Path('review/final')
dest.mkdir(exist_ok=True,parents=True)
grid=Image.new('RGB',(1440,1080))
times=[0,3,6,9,12,15,18,19.5,20,21,24,26]
for n,t in enumerate(times):
    data=sp.check_output([ff,'-v','error','-ss',str(t),'-i',path,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
    im=Image.frombytes('RGB',(1920,1080),data)
    im.save(dest/f'{t}.png',compress_level=2)
    grid.paste(im.resize((480,270),Image.Resampling.LANCZOS),(480*(n%3),270*(n//3)))
grid.save(dest/'proof.jpg',quality=96)
Y,X=np.indices((1080,1920))
Y=Y-539.5
X=X-959.5
r=np.hypot(X,Y)
angle=((np.arctan2(Y,X)+np.pi)*36/np.pi).astype(int)
im=np.asarray(Image.open(dest/'24.png').convert('L'))
mask=im>29
edges=np.full(72,np.inf)
np.minimum.at(edges,angle[mask],r[mask])
a=(np.arange(72)+.5)*np.pi/36
def fit(M):
    ok=np.isfinite(edges)&(edges<np.median(edges)+8)
    return np.linalg.lstsq(M[ok],edges[ok],rcond=None)[0]
R,dx,dy,k,q=fit(np.stack([np.ones(72),np.cos(a),np.sin(a),np.cos(2*a),np.sin(2*a)]).T)
print('radius,center offset,approx axis ratio,p90 error,inner max',R,dx,dy,(R+np.hypot(k,q))/(R-np.hypot(k,q)),np.percentile(abs(edges-R),90),im[r<R*.95].max())
with sp.Popen([ff,'-v','error','-ss','22.5','-i',path,'-pix_fmt','gray','-f','rawvideo','-'],stdout=sp.PIPE) as dec:
    diff=[]
    black=[]
    for i in range(240):
        f=np.frombuffer(dec.stdout.read(1920*1080),np.uint8)
        assert len(f)==1920*1080
        if i==0:base=f.astype(np.int16)
        if i<210:diff.append(np.abs(f-base).mean())
        else:black.append(f.max())
print('hold frames, max mean absolute error, black frames, max black',len(diff),max(diff),len(black),max(black))
