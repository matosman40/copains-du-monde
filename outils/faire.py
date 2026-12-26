"""Les métiers : textes (faire.txt) → données et voix. python faire.py [part total]"""
import os,sys
def lire():
    D={'t':{},'g':[]}; g=None
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'faire.txt')).read().strip().split('\n'):
        if l[0]=='#': f=l[1:].split('|'); assert len(f)==5,l; g={'i':f[0],'t':dict(zip(('fr','en','id','es'),f[1:])),'s':[]}; D['g'].append(g); continue
        f=l.split('|')
        if g is None: assert len(f)==5,l; D['t'][f[0]]=dict(zip(('fr','en','id','es'),f[1:])); continue
        assert len(f)==4,l; g['s'].append(dict(zip(('fr','en','id','es'),f)))
    for g in D['g']: assert len(g['s'])%2==0,g['i']
    return D
def phrases():
    D=lire()
    for k,v in D['t'].items(): yield 'q_'+k,v
    for g in D['g']:
        yield f"q_{g['i']}",g['t']
        for n,v in enumerate(g['s']): yield f"q_{g['i']}{n//2+1}{'ab'[n%2]}",v
if __name__=='__main__':
    from voix2 import put; from tts import *; from kk import K; O=OUT; es=eng('es'); a,b=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1)
    import titres,voyage3; from itertools import chain
    dot=lambda s:s if s[-1] in '.!?' else s+'.'
    for n,(k,v) in enumerate(chain(phrases(),titres.phrases(),voyage3.phrases())):
        if n%b!=a: continue
        put(v['fr'],'fr','mathieu',f'{O}fr/{k}.mp3',False); put(v['id'],'id','shabila',f'{O}id/{k}.mp3',False)
        p=f'{O}en/{k}.mp3'
        if not os.path.exists(p): x,sr=K.create(dot(v['en']),voice='af_heart',speed=.9,lang='en-us'); save(x,sr,p)
        p=f'{O}es/{k}.mp3'
        if not os.path.exists(p): x,sr=say(es,dot(v['es']),.88); save(x,sr,p)
    print('ok')
