# voix de base pour les nouveaux contenus + syllabes
import os,time
from tts import *; from plus import *; import voc
t0=time.time()
from voix2 import put
from kk import K
for l in LG:
    c=clips2(l); base=clips(l); c.update({k:t for k,t in base.items() if not os.path.exists(f'{OUT}{l}/{k}.mp3')})
    e=None
    for k,t in c.items():
        p=f'{OUT}{l}/{k}.mp3'
        if os.path.exists(p): continue
        t2=t if t[-1] in '.!?' else t+'.'
        if l=='id': put(t2,'id','budi',p,k[0]=='n')
        elif l=='en': a,sr=K.create(t2,voice='af_heart',speed=.9,lang='en-us'); save(a,sr,p)
        else: e=e or eng(l); a,sr=say(e,t2,.8 if k[0] in 'nt' else .86); save(a,sr,p)
    print(l,len(c),round(time.time()-t0),flush=True)
for s in SYL: put(s+'.','fr','mathieu',f'{OUT}fr/syl_{s}.mp3',True)
print('syllabes',round(time.time()-t0),flush=True)
