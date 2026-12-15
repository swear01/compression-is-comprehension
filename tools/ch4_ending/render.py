from PIL import Image
import subprocess as sp,sys,time
def frame(i):
    return Image.frombytes('RGB',(1920,1080),sp.check_output(['node','ending.mjs',str(i),str(i+1)]))
def sheet(times):
    grid=Image.new('RGB',(1440,405*((len(times)+1)//2)))
    for n,t in enumerate(times):
        im=frame(round(t*60))
        im.save(f'review/{t}.png',compress_level=1)
        grid.paste(im.resize((720,405),Image.Resampling.LANCZOS),(720*(n%2),405*(n//2)))
    grid.save('review/grid.jpg',quality=94)
if __name__=='__main__' and 'preview' in sys.argv:sheet([0,5.8,7,9,12,16,19,20,21,23])

def movie():
    from pathlib import Path
    ff='/opt/homebrew/bin/ffmpeg'
    workers=5
    readers=[sp.Popen(['node','ending.mjs',str(i),str(1351),str(workers)],stdout=sp.PIPE,bufsize=6220800) for i in range(workers)]
    cmd=[ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','60','-i','-','-vf','scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-c:v','libx264','-threads','5','-preset','fast','-crf','13','-x264-params','aq-mode=3:keyint=180','-movflags','+faststart','ch4_ending_v5.mp4']
    start=time.time()
    with sp.Popen(cmd,stdin=sp.PIPE) as encoder:
        for i in range(1590):
            if i<=1350:
                data=readers[i%workers].stdout.read(6220800)
                if len(data)!=6220800:raise RuntimeError(i)
            if i==1560:data=bytes(6220800)
            encoder.stdin.write(data)
            if i%180==0:print(i,round(time.time()-start,1),flush=True)
    assert encoder.returncode==0 and all(p.wait()==0 for p in readers)
if __name__=='__main__' and 'preview' not in sys.argv:movie()
