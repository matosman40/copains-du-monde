import shutil,numpy as np
import fin; from fin import *
M['es']=('vits-piper-es_MX-claude-high','es_MX-claude-high',1); e=eng('es'); r=rec('es'); c=clips('es')
for k in 'w_mangue w_papa x_A x_C x_J x_S x_U'.split():
    t=c[k]; p=f'{OUT}es/{k}.mp3'; best=q(t,hear(r,p)); s0=best
    for mode in (0,1,0,1,0,1):
        a,sr=say(e,CAR['es'][0].format(t) if mode else t+'.',.82)
        if mode:
            g,a=gapcut(a,sr)
            if g<.13: continue
        save(a,sr,'/tmp/z.mp3'); s=q(t,hear(r,'/tmp/z.mp3'))
        if s>best: best=s; shutil.copy('/tmp/z.mp3',p)
        if s>.95: break
    print(k,t,round(s0,2),round(best,2),flush=True)
