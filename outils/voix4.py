# Mathieu (français) et Shabila (indonésien) disent aussi nombres jusqu'à 100, heures, phrases et lieux
from voix2 import *; from tts import *; from plus import *
import shutil
for l,v in (('fr','mathieu'),('id','shabila')):
    c={**clips(l),**clips2(l)}
    for k,t in c.items():
        if k[0] in 'nosty' : put(t,l,v,f'{OUT}{v}-{l}/{k}.mp3',k[0]=='n')
for s in SYL: shutil.copy(f'{OUT}fr/syl_{s}.mp3',f'{OUT}mathieu-fr/syl_{s}.mp3')
print('FINI')
