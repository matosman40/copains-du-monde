"""Le jour, le calendrier, le globe, la frise et les examens : textes → données et voix. python monde39.py [part total]"""
import os,sys; H=os.path.dirname(os.path.abspath(__file__)); LG=('fr','en','id','es')
from num2words import num2words as N
JOUR={f[0]:dict(zip(LG,f[1:])) for f in (l.split('|') for l in open(H+'/jour.txt').read().strip().split('\n'))}
PAYS=[]
for l in open(H+'/pays39.txt').read().strip().split('\n'):
    f=l.split('|'); PAYS.append({'i':f[0],**dict(zip(LG,f[1:5])),'cap':f[5],'f':dict(zip(LG,f[6:10]))})
FRISE={'monde':[('trex',-66000000),('lascauxh',-19000),('gauloish',-52),('chateaufort',1200),('montgolfiere',1783),('train',1804),('avion',1903),('astronaute',1961),('station',1998)],
'france':[('lascauxh',-19000),('gauloish',-52),('charlemagne',800),('jeannedarc',1429),('louisxiv',1643),('revolution',1789),('napoleon',1804),('ecoleh',1882),('votefemme',1944)],
'region':[('daxh',50),('montmarsan',1133),('alienor',1152),('guerrerois',1451),('henriquatre',1589),('mariageroi',1660),('foretpins',1857)],
'indo':[('marosh',-45000),('borobudurh',800),('majapahit',1293),('jakartah',1527),('batavia',1619),('krakatau',1883),('transmigrasi',1905),('merdeka',1945),('monas',1975)]}
def an(y): # (écrit, dit) dans chaque langue
    if y==-66000000: return {'fr':('66 millions d’années','Il y a soixante-six millions d\'années.'),'en':('66 million years ago','Sixty-six million years ago.'),'id':('66 juta tahun lalu','Enam puluh enam juta tahun yang lalu.'),'es':('hace 66 millones de años','Hace sesenta y seis millones de años.')}
    if y<-3000: n=round((2000-y)/1000)*1000; return {'fr':(f'il y a {n:,} ans'.replace(',',' '),f"Il y a {N(n,lang='fr')} ans."),'en':(f'{n:,} years ago',N(n,lang='en').capitalize()+' years ago.'),'id':(f'{n:,} tahun lalu'.replace(',','.'),N(n,lang='id').capitalize()+' tahun yang lalu.'),'es':(f'hace {n:,} años'.replace(',','.'),f"Hace {N(n,lang='es')} años.")}
    if y<0: n=-y; return {'fr':(f'{n} avant J.-C.',f"Cinquante-deux ans avant Jésus-Christ."),'en':(f'{n} BC','Fifty-two years before Christ.'),'id':(f'{n} SM','Lima puluh dua tahun sebelum Masehi.'),'es':(f'{n} a. C.','Cincuenta y dos años antes de Cristo.')}
    if y==50: return {'fr':('il y a 2 000 ans','Il y a deux mille ans.'),'en':('2,000 years ago','Two thousand years ago.'),'id':('2.000 tahun lalu','Dua ribu tahun yang lalu.'),'es':('hace 2.000 años','Hace dos mil años.')}
    return {'fr':(str(y),f"En {N(y,lang='fr')}."),'en':(str(y),f"In {N(y,lang='en',to='year')}."),'id':(str(y),f"Tahun {N(y,lang='id')}."),'es':(str(y),f"En {N(y,lang='es')}.")}
ANS=sorted({y for L in FRISE.values() for _,y in L})
def donnees(): return {'z':JOUR,'p39':PAYS,'fri':{k:[[i,y] for i,y in L] for k,L in FRISE.items()},'ans':{str(y):{l:v[0] for l,v in an(y).items()} for y in ANS}}
def phrases():
    for k,v in JOUR.items(): yield 'z_'+k,v,False
    for p in PAYS: yield 'c_'+p['i'],p,True; yield 'cf_'+p['i'],p['f'],False
    for y in ANS: yield f'y{y}',{l:v[1] for l,v in an(y).items()},False
if __name__=='__main__':
    from voix2 import put; from tts import *; from kk import K; from num2words import num2words; globals()['N']=num2words; O=OUT; es=eng('es'); a,b=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1); dot=lambda s:s if s[-1] in '.!?:' else s+'.'
    for n,(k,v,c) in enumerate(phrases()):
        if n%b!=a: continue
        put(v['fr'],'fr','mathieu',f'{O}fr/{k}.mp3',c); put(v['id'],'id','shabila',f'{O}id/{k}.mp3',c)
        p=f'{O}en/{k}.mp3'
        if not os.path.exists(p): x,sr=K.create(dot(v['en']),voice='af_heart',speed=.9,lang='en-us'); save(x,sr,p)
        p=f'{O}es/{k}.mp3'
        if not os.path.exists(p): x,sr=say(es,dot(v['es']),.88); save(x,sr,p)
    print('ok')
