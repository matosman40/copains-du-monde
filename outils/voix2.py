# voix des personnages : indonésien et consignes françaises, un timbre par copain
import sys,os,subprocess,numpy as np,time
from sup import *; from tts import clips,OUT,PRENOMS,slug; import scen
#      voix, vitesse, demi-tons
V={'mathieu':(5,.96,0),'budi':(9,.98,0),'shabila':(0,.98,0),'fira':(1,1.08,1.5),'nena':(4,.88,-1.5),'doudou':(3,1.0,4.5),'max':(2,1.03,0),'paco':(8,1.06,2.5)}
def put(t,l,v,path,short=False):
    if os.path.exists(path) and '-f' not in sys.argv: return
    sid,sp,st=V[v]; a,sr=sup(t if t[-1] in '.!?' else t+'.',l,sid,sp*(.88 if short else 1))
    w=int(sr*.01); e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same')); i=np.nonzero(e>max(e.max()*.03,1e-4))[0]; a=a[max(0,i[0]-int(.05*sr)):i[-1]+int(.12*sr)]
    x=np.sqrt((a*a).mean()); g=.13/np.sqrt((a[np.abs(a)>x*.3]**2).mean()); a=np.tanh(a*g*1.1)/1.1; n=int(.012*sr); a[:n]*=np.linspace(0,1,n); n=int(.05*sr); a[-n:]*=np.linspace(1,0,n)
    os.makedirs(os.path.dirname(path),exist_ok=True); af=['-af',f'rubberband=pitch={2**(st/12):.4f}:formant=shifted'] if st else []
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-',*af,'-ar','24000','-b:a','48k',path],input=a.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    t0=time.time(); cid,cfr=clips('id'),clips('fr'); who=[a for a in sys.argv[1:] if a in V] or list(V)
    for v in ('shabila','fira','nena','doudou','mathieu'):
        if v not in who: continue
        for k,(i,f) in scen.CH[v].items(): put(i,'id',v,f'{OUT}{v}-id/h_{k}.mp3'); put(f,'fr',v,f'{OUT}{v}-fr/h_{k}.mp3')
    for s in scen.ST:
        for n,e in enumerate(s[6]):
            if 'id' in e and e['w'] in who: put(e['id'],'id',e['w'],f"{OUT}{e['w']}-id/z_{s[0]}_{n}.mp3"); put(e['fr'],'fr',e['w'],f"{OUT}{e['w']}-fr/z_{s[0]}_{n}.mp3")
    print('histoires',round(time.time()-t0),flush=True)
    for v in who:
        for k,t in cfr.items():
            if k[0]=='i' or (v=='mathieu' and k[0] in 'wnlcx'): put(t,'fr',v,f'{OUT}{v}-fr/{k}.mp3',k[0] in 'wnlx')
        if v in('max','paco'): continue
        if v!='mathieu':
            for k,t in cid.items():
                if k[0] in 'wnc' or (k[0]=='i' and v in('budi','shabila')) or v=='budi': put(t,'id',v,f"{OUT}{'id' if v=='budi' else v+'-id'}/{k}.mp3",k[0] in 'wnlx')
        if v!='budi':
            for p in PRENOMS: put(f'Bonjour {p} !' if v=='mathieu' else f'Halo {p}!','fr' if v=='mathieu' else 'id',v,f"{OUT}{v}-{'fr' if v=='mathieu' else 'id'}/p_{slug(p)}.mp3")
        print(v,round(time.time()-t0),flush=True)
