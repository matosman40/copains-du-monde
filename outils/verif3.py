# réécoute tout ; ce qui est mal compris est redit autrement et on garde la meilleure version
import sys; sys.argv=['x']
import sherpa_onnx,subprocess,numpy as np,re,unicodedata,difflib,os,shutil
import scen,voix2; from voix2 import sup,V,put; from tts import *; from plus import clips2
O=OUT; T={}
for s in scen.ST:
    for n,e in enumerate(s[6]):
        if 'id' in e:
            for l in('id','fr'): T[f"{e['w']}-{l}/z_{s[0]}_{n}"]=(e[l],l,e['w'])
for v,c in scen.CH.items():
    for k,(i,f) in c.items(): T[f'{v}-id/h_{k}']=(i,'id',v); T[f'{v}-fr/h_{k}']=(f,'fr',v)
for l,b in(('fr',0),('en',0),('id','budi'),('es',0)):
    for k,t in {**clips(l),**clips2(l)}.items():
        if k[0] in 'syi': T[f'{l}/{k}']=(t,l,b)
for w in('mathieu','shabila','fira','nena','doudou','max','paco','budi'):
    l='fr'
    for k,t in clips(l).items():
        if k[0]=='i': T[f'{w}-{l}/{k}']=(t,l,w)
for w,l in(('mathieu','fr'),('shabila','id')):
    for k,t in clips2(l).items():
        if k[0] in 'sy': T[f'{w}-{l}/{k}']=(t,l,w)
for k,t in clips('id').items():
    if k[0]=='i': T[f'shabila-id/{k}']=(t,'id','shabila')
R={}
def rec(l):
    if l not in R: R[l]=sherpa_onnx.OfflineRecognizer.from_whisper(encoder='/tmp/ear/base-encoder.int8.onnx',decoder='/tmp/ear/base-decoder.int8.onnx',tokens='/tmp/ear/base-tokens.txt',language=l,num_threads=2)
    return R[l]
NB={'fr':'zéro un deux trois quatre cinq six sept huit neuf dix'.split(),'id':'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh'.split(),'es':'cero uno dos tres cuatro cinco seis siete ocho nueve diez'.split(),'en':'zero one two three four five six seven eight nine ten'.split()}
def nz(s,l): s=re.sub(r'\d+',lambda m:NB[l][int(m[0])] if int(m[0])<11 else m[0],s.lower()); return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.replace('œ','oe')).encode('ascii','ignore').decode())
def score(f,t,l):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s=rec(l).create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(3200,np.float32),a,np.zeros(8000,np.float32)])); rec(l).decode_stream(s); h=s.result.text; return difflib.SequenceMatcher(None,nz(h,l),nz(t,l)).ratio(),h.strip()
os.makedirs('/tmp/alt',exist_ok=True); N=B=F=0
for k,(t,l,w) in sorted(T.items()):
    f=O+k+'.mp3'
    if not os.path.exists(f): continue
    N+=1; r,h=score(f,t,l)
    if r>=.74: continue
    B+=1; best=(r,None,h); alts=[]
    who=w or {'fr':'mathieu','es':'paco','en':'max'}[l]; sid,sp,st=V[who]
    for i,m in enumerate((.86,.76,.94,.8)):
        V[who]=(sid,sp*m,st*(1 if i<2 else .5)); p=f'/tmp/alt/{i}.mp3'
        if os.path.exists(p): os.remove(p)
        if not w and i<3 and l!='en': a,sr=say(eng(l),t if t[-1] in '.!?' else t+'.',(1.0,1.15,.92)[i]); save(a,sr,p)
        else: put(t,l,who,p)
        r2,h2=score(p,t,l)
        if r2>best[0]+.04: best=(r2,i,h2); shutil.copy(p,'/tmp/alt/best.mp3')
        if r2>.88: break
    V[who]=(sid,sp,st)
    if best[1] is not None and best[0]>r+.08: shutil.copy('/tmp/alt/best.mp3',f); F+=1
    print(round(r,2),'→',round(best[0],2),k,'|',t,'|',best[2],flush=True)
print('FINI',N,B,F)
