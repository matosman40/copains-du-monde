import numpy as np,os,subprocess,sys,unicodedata,json,re
from voc import *
D='/home/claude/work/dl/'; OUT='/home/claude/work/app/public/a/'
M={'fr':('vits-piper-fr_FR-siwis-medium','fr_FR-siwis-medium',.86),'en':('vits-piper-en_GB-cori-high','en_GB-cori-high',.86),'id':('vits-piper-id_ID-news_tts-medium','id_ID-news_tts-medium',.86),'es':('vits-piper-es_ES-davefx-medium','es_ES-davefx-medium',.86)}
def eng(l):
    from piper import PiperVoice
    d,m,_=M[l]; return PiperVoice.load(f'{D}{d}/{m}.onnx',f'{D}{d}/{m}.onnx.json')
def say(e,t,speed,seed=0):
    from piper import SynthesisConfig
    ch=list(e.synthesize(t,SynthesisConfig(length_scale=1/speed,noise_scale=.5,noise_w_scale=.6)))
    return np.concatenate([c.audio_float_array for c in ch]),ch[0].sample_rate
LG=['fr','en','id','es']
def clips(l):
    k=LG.index(l); c={}
    for t in T:
        c['t_'+t[0]]=t[2+k]
        for ln in t[6].strip().split('\n'):
            f=ln.split('|'); c['w_'+f[0]]=f[2+k]
    for ln in X.split('\n'):
        f=ln.split('|'); c['w_'+f[0]]=f[2+k]
    ws=[w.split('|')[0] for w in L[l].split(',')]
    for i,(n,w) in enumerate(zip(LN[l].split(','),ws)):
        A=chr(65+i); c['l_'+A]=n
        if w:
            c['x_'+A]=w
            inn=(A=='X') or (l=='es' and A=='W')
            c['c_'+A]={'fr':f"{n}, comme {'dans ' if inn else ''}{w}.",'en':f"{A if A!='Z' else 'zed'}, {'as in' if inn else 'is for'} {w}.".replace(',',' ' if not inn else ','),'id':f"{n}, untuk {w}.",'es':f"{n}, {'como en' if inn else 'de'} {w}."}[l]
    for i,n in enumerate(N[l].split(',')): c[f'n_{i}']=n
    for ln in I.strip().split('\n'):
        f=ln.split('|'); c['i_'+f[0]]=f[1+k]
    for a,b in zip(('plus','moins','egal'),OP[l].split('|')): c['o_'+a]=b
    for a,b in CRI.items(): c['r_'+a]=b.split('|')[k]
    if l=='fr':
        for p in PRENOMS:
            s=slug(p); c['p_'+s]=f'Bonjour {p} !'; c['b_'+s]=f'Bravo {p} !'
    return c
def slug(s): return re.sub('[^a-z]','',unicodedata.normalize('NFD',s.lower()))
def save(a,sr,path):
    a=np.array(a,np.float32); w=int(sr*.01); e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same')); th=max(e.max()*.03,1e-4)
    i=np.nonzero(e>th)[0]; a=a[max(0,i[0]-int(.05*sr)):i[-1]+int(.14*sr)]
    e=np.sqrt((a*a).mean()); v=a[np.abs(a)>e*.3]; g=.13/np.sqrt((v*v).mean()); a=np.tanh(a*g*1.1)/1.1 if np.abs(a*g).max()>.95 else a*g
    n=int(.012*sr); a[:n]*=np.linspace(0,1,n); n=int(.05*sr); a[-n:]*=np.linspace(1,0,n)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','56k',path],input=a.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    only=sys.argv[1:]
    for l in LG:
        e=eng(l); c=clips(l)
        for k,t in c.items():
            p=f'{OUT}{l}/{k}.mp3'
            if os.path.exists(p) and f'{l}/{k}' not in only: continue
            t2=t if t[-1] in '.!?' else t+'.'
            sp=M[l][2]*(.92 if k[0] in 'lnwx' else 1.0)
            a,sr=say(e,t2,sp); save(a,sr,p)
        print(l,len(c),flush=True)
