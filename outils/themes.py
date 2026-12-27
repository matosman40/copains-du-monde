# nom des thèmes de l'encyclopédie, dans les quatre langues
import os; from ency import TH; from voix2 import put; from tts import *; from kk import K; O=OUT; es=eng('es')
for i,_,fr,en,id_,e,_ in TH:
    put(fr+'.','fr','mathieu',f"{O}fr/kt_{i}.mp3",True); put(id_+'.','id','shabila',f"{O}id/kt_{i}.mp3",True)
    p=f"{O}en/kt_{i}.mp3"
    if not os.path.exists(p): a,sr=K.create(en+'.',voice='af_heart',speed=.9,lang='en-us'); save(a,sr,p)
    p=f"{O}es/kt_{i}.mp3"
    if not os.path.exists(p): a,sr=say(es,e+'.',.86); save(a,sr,p)
print('ok')
