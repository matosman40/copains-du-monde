import os; from voix2 import put; from tts import *; from kk import K; O=OUT; es=eng('es')
for l in open('amis.txt').read().strip().split('\n'):
    i,fr,en,idn,sp=l.split('|'); s=i[:2]!='i_'; put(fr,'fr','mathieu',f'{O}fr/j_{i}.mp3',s); put(idn,'id','shabila',f'{O}id/j_{i}.mp3',s)
    p=f'{O}en/j_{i}.mp3'
    if not os.path.exists(p): a,sr=K.create(en if en[-1]=='!' else en+'.',voice='af_heart',speed=.9,lang='en-us'); save(a,sr,p)
    p=f'{O}es/j_{i}.mp3'
    if not os.path.exists(p): a,sr=say(es,sp if sp[-1]=='!' else sp+'.',.86); save(a,sr,p)
print('ok')
