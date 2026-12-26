import re,sys,shutil,numpy as np,difflib
from car import *; from kk import K,rec,hear; from verif import nz
J=lambda t:''.join(nz(t)).replace('mie','mi').replace('coklat','cokelat').replace('perancis','prancis')
def q(t,h):
    x,y=J(t),J(h)
    if x and y and re.fullmatch('('+x+')+',y): return 1
    return max(difflib.SequenceMatcher(None,x*n,y).ratio() for n in (1,2))
def en_all():
    r=rec('en'); c=clips('en'); c['l_Z']='Z'; c['c_Z']='Z is for zebra.'
    for k,t in c.items():
        p=f'{OUT}en/{k}.mp3'; short=k[0] in 'wlxno' or (k[0]=='c' and False); cand=[]
        if short:
            w=t.rstrip('!.')
            for car,sp in (('Listen to the word: {}.',.85),('Repeat the word: {}.',.85),('Listen to the word: {}!',.8),('And the word is: {}.',.9)):
                if k[0]=='l': car=car.replace('word','letter')
                a,sr=K.create(car.format(w),voice='af_heart',speed=sp,lang='en-us',trim=False); g,b=gapcut(a,sr)
                if g<.14: continue
                save(b,sr,'/tmp/e.mp3'); s=1 if k[0]=='l' else q(t,hear(r,'/tmp/e.mp3')); shutil.copy('/tmp/e.mp3',f'/tmp/e{len(cand)}.mp3'); cand.append(s)
                if s>=.95: break
            if cand: i=int(np.argmax(cand)); shutil.copy(f'/tmp/e{i}.mp3',p); 
            if not cand or max(cand)<.95: print('en',k,t,cand,flush=True)
        else:
            a,sr=K.create(t if t[-1] in '.!?' else t+'.',voice='af_heart',speed=.92,lang='en-us'); save(a,sr,p)
    print('== en',len(c),flush=True)
def fix(l,keys):
    r=rec(l); c=clips(l); e=eng(l)
    for k in keys:
        t=c[k]; p=f'{OUT}{l}/{k}.mp3'; s0=best=q(t,hear(r,p)); w=t.rstrip('!.').lstrip('¡')
        if best<.95:
            for mode,sp in ((0,.8),(1,.85),(0,.7),(1,.78),(2,.85),(0,.8),(1,.85)):
                if mode: 
                    a,sr=say(e,CAR[l][mode-1].format(w),sp); g,a=gapcut(a,sr)
                    if g<.13: continue
                else: a,sr=say(e,t if t[-1] in '.!?' else t+'.',sp)
                save(a,sr,'/tmp/f.mp3'); s=q(t,hear(r,'/tmp/f.mp3'))
                if s>best: best=s; shutil.copy('/tmp/f.mp3',p)
                if s>=.95: break
        if best<.95: print(l,k,t,round(s0,2),round(best,2),flush=True)
    print('==',l,len(keys),flush=True)
if __name__=='__main__':
    bad={}
    for ln in open('verif.log'):
        p=ln.split(' | ')
        if len(p)==3 and re.match(r'(id|es) [wipt]_',p[0]): l,k=p[0].split(); bad.setdefault(l,{})[k]=1
    en_all()
    for l in ('es','id'): fix(l,[*bad[l]]+[k for k in clips(l) if k[0]=='x'])

