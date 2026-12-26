"""Histoires en anglais et en espagnol : textes (scen_l.txt) ajoutés aux étapes, et voix de chaque personnage"""
import os,sys,scen
B={}; k=None
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'scen_l.txt')).read().strip().split('\n'):
    if l[0]=='#': f=l[1:].split('|'); k=f[0]; B[k]={'t':f[1:],'l':[]}
    else: a=l.split('|'); assert len(a)==2,l; B[k]['l'].append(a)
TE={}
for i,w,e,t,b,bag,steps in scen.ST:
    S=[s for s in steps if 'id' in s]; assert len(S)==len(B[i]['l']),(i,len(S),len(B[i]['l'])); TE[i]=B[i]['t']
    for s,(en,es) in zip(S,B[i]['l']): s['en'],s['es']=en,es
CH={w:{k:B[w]['l'][n] for n,k in enumerate(('moi','b1','b2','b3','e1','e2'))} for w in scen.CH}
# une voix par personnage : (voix, demi-tons, vitesse)
V={'en':{'shabila':('af_bella',0,.9),'fira':('af_nova',2,.97),'nena':('bf_emma',-1,.86),'doudou':('af_sky',5,.98),'mathieu':('am_michael',0,.9)},'es':{'shabila':('ef_dora',0,.9),'fira':('ef_dora',2.5,.97),'nena':('ef_dora',-2.5,.85),'doudou':('ef_dora',5.5,.98),'mathieu':('em_alex',0,.9)}}
if __name__=='__main__':
    import subprocess,numpy as np; from tts import OUT; from kk import K
    def dire(t,l,w,p):
        if os.path.exists(p): return
        os.makedirs(os.path.dirname(p),exist_ok=True); v,st,sp=V[l][w]; a,sr=K.create(t,voice=v,speed=sp,lang='es' if l=='es' else 'en-gb' if v[0]=='b' else 'en-us'); a=np.asarray(a,np.float32)
        i=np.nonzero(np.abs(a)>.01)[0]; a=a[max(0,i[0]-600):i[-1]+2400]; x=np.sqrt((a*a).mean()); g=.13/np.sqrt((a[np.abs(a)>x*.3]**2).mean()); a=np.tanh(a*g*1.1)/1.1; a[-1200:]*=np.linspace(1,0,1200)
        af=['-af',f'rubberband=pitch={2**(st/12):.4f}:formant=shifted'] if st else []; subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-',*af,'-ar','24000','-b:a','48k',p],input=a.astype(np.float32).tobytes(),check=True)
    for w in CH:
        for k,(en,es) in CH[w].items(): dire(en,'en',w,f'{OUT}{w}-en/h_{k}.mp3'); dire(es,'es',w,f'{OUT}{w}-es/h_{k}.mp3')
    for i,w,e,t,b,bag,steps in scen.ST:
        for n,s in enumerate(steps):
            if 'en' in s: dire(s['en'],'en',s['w'],f"{OUT}{s['w']}-en/z_{i}_{n}.mp3"); dire(s['es'],'es',s['w'],f"{OUT}{s['w']}-es/z_{i}_{n}.mp3")
    print('ok')
