"""Precise lip-sync: forced alignment of the real script to the recorded voice.
Learns one acoustic model per phoneme from Muthusamy's own clips (start: Vosk word times, then
Viterbi re-estimation) and writes phones.json: clip -> [[start_ms, phone], ...]. No network, no GPU."""
import json, re, os, difflib, sys
import numpy as np, miniaudio, pronouncing
from script import S, spoken
SR=16000; FP=100; HOP=SR//FP
OOV={'lyve':'L AY V','hq':'EY CH K Y UW','inductions':'IH N D AH K SH AH N Z','onboarding':'AA N B AO R D IH NG','syncs':'S IH NG K S','muthusamy':'M UW TH UW S AA M IY','jaya':'JH AA Y AH',"jaya's":'JH AA Y AH Z','deepavali':'D IY P AA V AH L IY','raya':'R AY AA','kanban':'K AE N B AE N','ahem':'AH HH EH M','speakup':'S P IY K AH P','charty':'CH AA R T IY','eyecop':'AY K AA P','finalise':'F AY N AH L AY Z','licence':'L AY S AH N S','fam':'F AE M','hahahahahaha':'HH AA HH AA HH AA HH AA HH AA HH AA','2027':'T W EH N T IY T W EH N T IY S EH V AH N','2026':'T W EH N T IY T W EH N T IY S IH K S','staff':'S T AE F','linkedin':'L IH NG K T IH N','handbook':'HH AE N D B UH K','hmm':'HH AH M','audit':'AO D IH T','highrack':'HH AY R AE K','freight':'F R EY T','unmute':'AH N M Y UW T'}
LET=dict(zip('abcdefghijklmnopqrstuvwxyz',['EY','B IY','S IY','D IY','IY','EH F','JH IY','EY CH','AY','JH EY','K EY','EH L','EH M','EH N','OW','P IY','K Y UW','AA R','EH S','T IY','Y UW','V IY','D AH B AH L Y UW','EH K S','W AY','Z IY']))
def words(t):
    t=re.sub(r'\[[^\]]*\]',' ',spoken(t)).replace('’',"'")
    t=re.sub(r"(?:\b[A-Z]\.){2,}",lambda m:' '.join('@'+c.lower() for c in m.group().replace('.',''))+' ',t)
    t=t.replace('High-Rack','highrack').replace('eye-cop','eyecop').replace('Q-three','@q three').replace('chart-y','charty').replace('-',' ')
    return [w.strip("'").lower() for w in re.findall(r"@?[A-Za-z0-9']+",t) if w.strip("'")]
def phon(w):
    if w[0]=='@': return LET[w[1]].split()
    if w in OOV: return OOV[w].split()
    p=pronouncing.phones_for_word(w)
    if p: return [re.sub(r'\d','',x) for x in p[0].split()]
    if w.endswith("'s"): return phon(w[:-2])+['Z']
    print('  no dictionary entry:',w); return [re.sub(r'\d','',x) for c in w if c.isalpha() for x in LET[c].split()][:4]
# ---- features
def mel(f): return 1127*np.log(1+f/700)
NF=512; mpt=700*(np.exp(np.linspace(mel(60),mel(7600),28))/1**0) if False else 700*(np.exp(np.linspace(mel(60),mel(7600),28)/1127)-1)
bins=np.fft.rfftfreq(NF,1/SR); FB=np.array([np.clip(np.minimum((bins-mpt[i])/(mpt[i+1]-mpt[i]),(mpt[i+2]-bins)/(mpt[i+2]-mpt[i+1])),0,None) for i in range(26)])
DCT=np.cos(np.pi/26*(np.arange(26)+.5)[None]*np.arange(13)[:,None]); WIN=np.hamming(400)
def feats(x):
    n=len(x)//HOP; xp=np.pad(x,(200,600)); xp=np.append(xp[0],xp[1:]-.97*xp[:-1])
    fr=np.stack([xp[i*HOP:i*HOP+400]*WIN for i in range(n)]); P=np.abs(np.fft.rfft(fr,NF))**2
    L=np.log(P@FB.T+1e-6); C=L@DCT.T; C[:,1:]-=C[:,1:].mean(0); C[:,0]-=np.percentile(C[:,0],95)
    d=np.gradient(C,axis=0); hf=np.log(P[:,bins>3500].sum(1)+1e-6)-np.log(P[:,(bins>100)&(bins<1500)].sum(1)+1e-6)
    return np.hstack([C/np.array([8]+[4]*12),d/2.,hf[:,None]/2]),L
norm=lambda w:re.sub('[^a-z0-9]','',w)
clips={}; vis=json.load(open('visemes.json',encoding='utf-8'))
for k,t in S:
    d=miniaudio.decode_file(f'audio/{k}.mp3',output_format=miniaudio.SampleFormat.SIGNED16,nchannels=1,sample_rate=SR)
    x=np.frombuffer(d.samples,dtype=np.int16).astype(np.float64)/32768; X,L=feats(x)
    W=words(t); rec=vis[k]['w']; anc=[None]*len(W)
    for a,b,n in difflib.SequenceMatcher(None,[norm(w) for w in W],[norm(r[2]) for r in rec],autojunk=False).get_matching_blocks():
        for i in range(n): anc[a+i]=(rec[b+i][0],rec[b+i][1])
    st=[];w_of=[]                                        # state list: optional silence before every word, 3 sub-states per phone
    for wi,w in enumerate(W):
        st.append(('SIL',-1,wi));
        for p in phon(w): st+= [(p,s,wi) for s in range(3)]
    st.append(('SIL',-1,len(W)))
    clips[k]=dict(X=X,W=W,anc=anc,st=st,T=len(X),rms=np.sqrt(np.convolve(x**2,np.ones(400)/400,'same')[::HOP][:len(X)]))
PH=sorted({s[0] for c in clips.values() for s in c['st']}); PI={p:i for i,p in enumerate(PH)}
# ---- flat start from Vosk word windows
def flat(c):
    lab=np.full(c['T'],PI['SIL'])
    for wi,(w,a) in enumerate(zip(c['W'],c['anc'])):
        if not a: continue
        p=phon(w); e=np.linspace(a[0]*FP,a[1]*FP,len(p)+1).astype(int)
        for q,i,j in zip(p,e,e[1:]): lab[i:max(i+1,j)]=PI[q]
    return lab
def train(labs):
    A=np.vstack([c['X'] for c in clips.values()]); y=np.concatenate(labs); gm,gv=A.mean(0),A.var(0); mu,va=[],[]
    for p in range(len(PH)):
        Z=A[y==p]; n=len(Z); m=(Z.sum(0)+gm*6)/(n+6); v=(((Z-m)**2).sum(0)+gv*12)/(n+12); mu.append(m); va.append(np.maximum(v,gv*.12))
    return np.array(mu),np.array(va)
def viterbi(c,mu,va):
    X=c['X']; ll=np.stack([-.5*(((X-m)**2/v)+np.log(v)).sum(1) for m,v in zip(mu,va)],1); si=PI['SIL']
    ll[:,si]=np.maximum(ll[:,si],np.percentile(ll.max(1),12))         # silence also soaks up coughs, laughs, breaths
    st=c['st']; N=len(st); T=c['T']; em=ll[:,[PI[s[0]] for s in st]]*.35
    pen=np.zeros((T,N)); tt=np.arange(T)/FP
    for j,(p,s,wi) in enumerate(st):
        if p!='SIL' and c['anc'][wi]: a,b=c['anc'][wi]; pen[:,j]=-60*np.clip(np.maximum(a-.09-tt,tt-b-.09),0,None)
        elif p=='SIL' and 0<wi<len(c['W']) and c['anc'][wi-1] and c['anc'][wi]: a,b=c['anc'][wi-1][1],c['anc'][wi][0]; pen[:,j]=-60*np.clip(np.maximum(a-.12-tt,tt-b-.12),0,None)
    em=em+pen; sil=np.array([s[0]=='SIL' for s in st]); D=np.full(N,-1e9); D[0]=em[0,0]; D[1]=em[0,1]; bk=np.zeros((T,N),int)
    for t in range(1,T):
        a=D; b=np.r_[-1e9,D[:-1]]; s2=np.r_[-1e9,-1e9,np.where(sil[1:-1],D[:-2],-1e9)]-.2
        M=np.stack([a,b,s2]); q=M.argmax(0); bk[t]=q; D=M[q,np.arange(N)]+em[t]
    j=N-1 if D[N-1]>D[N-2] else N-2; path=np.zeros(T,int)
    for t in range(T-1,-1,-1): path[t]=j; j-=bk[t,j]
    return path
labs=[flat(c) for c in clips.values()]
for it in range(10):
    mu,va=train(labs); paths=[viterbi(c,mu,va) for c in clips.values()]; new=[np.array([PI[c['st'][j][0]] for j in p]) for c,p in zip(clips.values(),paths)]
    print('pass',it+1,'frames changed %.1f%%'%(100*np.mean(np.concatenate(new)!=np.concatenate(labs)))); labs=new
out={}
for (k,c),p in zip(clips.items(),paths):
    seg=[];last=None
    for t,j in enumerate(p):
        s=c['st'][j]; key=(s[0],j-(s[1] if s[1]>=0 else 0))
        if key!=last: seg.append([t*10,'_' if s[0]=='SIL' else s[0]]); last=key
    seg.append([c['T']*10,'_']); out[k]=seg
json.dump(out,open('phones.json','w'),separators=(',',':'))
# ---- does the timing agree with the sound? compare the old even spread with the new alignment
def score(labs):
    r=[];HF=[];LO=[]
    for c,l in zip(clips.values(),labs):
        n=np.array([PH[i] for i in l]); q=c['rms']/np.percentile(c['rms'],95); hf=c['X'][:,-1]
        v=np.isin(n,['AA','AE','AH','AO','AY','EH','EY','IY','OW','AW','UW','IH']); m=np.isin(n,['P','B','T','K']); f=np.isin(n,['S','SH','CH','Z']); r.append((q[v].mean(),q[m].mean(),hf[f].mean() if f.any() else 0,hf[v].mean()))
    return np.mean(r,0).round(2)
print('               vowel loudness | p/b/t/k loudness | hiss in s/sh | hiss in vowels'); print('old even spread',score([flat(c) for c in clips.values()])); print('new alignment  ',score(labs))
print('clips',len(out),'phones',sum(len(v) for v in out.values()))
