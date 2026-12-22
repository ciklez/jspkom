import miniaudio, numpy as np, json, base64, glob, os, re, sys
sys.path.insert(0,'.')
from script import S
FPS=40
out={}
for f in sorted(glob.glob('audio/*.mp3')):
    k=os.path.basename(f)[:-4]
    d=miniaudio.decode_file(f, output_format=miniaudio.SampleFormat.FLOAT32, nchannels=1, sample_rate=22050)
    x=np.frombuffer(d.samples, dtype=np.float32) if not isinstance(d.samples,np.ndarray) else d.samples
    x=np.array(d.samples,dtype=np.float32)
    hop=22050//FPS
    n=len(x)//hop
    rms=np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,axis=1))
    p=np.percentile(rms,95) or 1
    e=np.clip(rms/p,0,1)
    # smooth
    e=np.convolve(e,[.25,.5,.25],mode='same')
    q=''.join(str(min(9,int(v*9.99))) for v in e)
    out[k]={'d':round(len(x)/22050,3),'e':q,'a':base64.b64encode(open(f,'rb').read()).decode()}
json.dump(out,open('audio.json','w'))
print({k:v['d'] for k,v in out.items()})
