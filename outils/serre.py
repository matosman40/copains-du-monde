"""Voix : maîtres mp3 (voix/) → Opus 24 kbit/s, silences coupés (app/public/a/). Ne refait que ce qui a changé."""
import os,sys,av,numpy as np
from multiprocessing import Pool
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); I=W+'/voix/'; O=W+'/app/public/a/'
def un(k):
    s,o=I+k,O+k[:-4]+'.ogg'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(s): return 0
    try:
        with av.open(s) as c:
            r=av.AudioResampler(format='flt',layout='mono',rate=48000); L=[]
            for f in c.decode(audio=0): L+=[g.to_ndarray()[0] for g in r.resample(f)]
            L+=[g.to_ndarray()[0] for g in r.resample(None)]
        x=np.concatenate(L); e=np.sqrt(np.convolve(x*x,np.ones(480)/480,'same')); q=np.nonzero(e>.0025)[0]
        if len(q): x=x[max(0,q[0]-2400):q[-1]+7200].copy()
        n=min(480,len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
        with av.open(o+'.t','w',format='ogg') as c:
            st=c.add_stream('libopus',rate=48000); st.layout='mono'; st.bit_rate=24000; st.options={'vbr':'on','application':'voip','frame_duration':'60'}; f=av.AudioFrame.from_ndarray(x[None].astype(np.float32),format='flt',layout='mono'); f.sample_rate=48000
            for g in av.AudioResampler(format='s16',layout='mono',rate=48000).resample(f): 
                for p in st.encode(g): c.mux(p)
            for p in st.encode(None): c.mux(p)
        os.replace(o+'.t',o); return 1
    except Exception as x: print('KO',k,x); return 0
if __name__=='__main__':
    K=[os.path.join(d,f)[len(I):] for d,_,F in os.walk(I) for f in F if f.endswith('.mp3')]; [os.makedirs(O+d,exist_ok=True) for d in {os.path.dirname(k) for k in K}]
    with Pool(4) as p: print(sum(p.imap_unordered(un,K,32)),'voix refaites sur',len(K))
