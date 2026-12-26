"""Découpe le meilleur passage de chaque cri (cris/*.mp3) et l'égalise → public/s/c_*.mp3"""
import sys,os,subprocess,numpy as np
S=sys.argv[1]; O='/home/claude/work/app/public/s/'; DUR={'loup':5,'baleine':5,'orque':4,'crocodile':4.5,'elephant':1.4,'cheval':2.3,'manchot':4,'serpent':3}
def ld(p,r=32000): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(r),'-'],capture_output=True).stdout,np.float32)
for f in sorted(os.listdir(S)):
    if not f.endswith('.mp3') or f in('singe.mp3',): continue
    k=f[:-4]; a=ld(S+'/'+f); r=32000; h=r//20; e=np.sqrt(np.array([(a[i:i+h]**2).mean() for i in range(0,len(a)-h,h)])+1e-12); n=int(DUR.get(k,3.5)*20)
    if len(e)>n:
        c=np.convolve(np.minimum(e,np.percentile(e,98)),np.ones(n),'valid'); s=int(c.argmax()); lo=max(0,s-10); s=lo+int(e[lo:s+6].argmin()); x=a[s*h:(s+n)*h].copy()
    else: x=a.copy()
    fl=np.percentile(e,10); x-=x.mean(); act=np.abs(x)>.2*np.abs(x).max(); x*=.16/np.sqrt((x[act]**2).mean()); x=np.tanh(x*1.05); q=int(.04*r); x[:q]*=np.linspace(0,1,q); q=int(.3*r); x[-q:]*=np.linspace(1,0,q)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-b:a','80k',O+f'c_{k}.mp3'],input=x.astype(np.float32).tobytes(),check=True); sp=np.abs(np.fft.rfft(x)); fr=np.fft.rfftfreq(len(x),1/r); print(f'{k:11s} {len(x)/r:.1f}s contraste {20*np.log10(e.max()/fl):.0f} dB  centre {(sp*fr).sum()/sp.sum():.0f} Hz')
