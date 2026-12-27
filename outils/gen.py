# assemble data.js, net.js, images, polices, notes
import json,re,os,shutil,glob,subprocess
from voc import *
from tts import slug
P='/home/claude/work/app/public/'; ED='/home/claude/work/dl/emoji/package/assets/'
G=json.load(open('glyphs.json'))
themes=[]
for t in T:
    it=[]
    for ln in t[6].strip().split('\n'):
        f=ln.split('|'); it.append({'i':f[0],'e':f[1],'fr':f[2],'en':f[3],'id':f[4],'es':f[5]})
    themes.append({'i':t[0],'e':t[1],'t':dict(zip(('fr','en','id','es'),t[2:6])),'items':it})
import scen,scen_l,plus,colo
extra=[dict(zip(('i','e','fr','en','id','es'),ln.split('|'))) for ln in X.split('\n')]
stories=[]
for i,w,e,t,b,bag,steps in scen.ST: stories.append({'i':i,'w':w,'e':e,'t':t,'ti':scen.TI[i],'te':scen_l.TE[i][0],'ts':scen_l.TE[i][1],'bg':b,'bag':bag,'steps':steps})
def page(i,e,skip=5):
    P=colo.load(e); return {'i':i,'v':[32,32],'r':[[re.sub(r'(\d+\.\d{2})\d+',r'\1',d),colo.name(c)]+([c] if a<=skip else []) for d,c,a in P]}
PG='papillon:🦋 chat:🐱 poisson:🐠 lion:🦁 perroquet:🦜 elephant:🐘 licorne:🦄 grenouille:🐸 coq:🐓 tortue:🐢 dino:🦖 abeille:🐝 hibou:🦉 coccinelle:🐞 chien:🐶 crabe:🦀 pingouin:🐧 maison:🏠 chateau:🏰 fusee:🚀 train:🚂 voiture:🚗 tracteur:🚜 bateau:⛵ helico:🚁 cerfvolant:🪁 cirque:🎪 volcan:🌋 arcenciel:🌈 tournesol:🌻 champignon:🍄 palmier:🌴 cupcake:🧁 gateau:🎂 glace:🍦 pasteque:🍉 cadeau:🎁 couronne:👑'
pages=[page(*x.split(':')) for x in PG.split()]
def comp(i,w,h2,bg,items): 
    r=[list(b) for b in bg]
    for e,x,y,s in items: r+=[[p[0],p[1],p[2] if len(p)>2 else 0,x,y,s] for p in page('',e,7 if s<.6 else 5)['r']]
    return {'i':i,'v':[w,h2],'r':r}
R4=lambda x,y,w,h2:f'M{x} {y}h{w}v{h2}h{-w}z'
circ=lambda x,y,r:f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0z'
pages=[comp('plagesc',72,50,[(R4(0,0,72,50),'bleu'),(circ(60,10,6),'jaune'),('M0 28q9-4 18 0t18 0 18 0 18 0v22H0z','bleu'),('M0 40Q20 32 40 38T72 36V50H0z','jaune')],[('⛵',30,8,.8),('🌴',0,10,.95),('🦀',42,32,.5),('🐠',14,24,.42)]),
 comp('fermesc',72,50,[(R4(0,0,72,50),'bleu'),(circ(62,9,5.5),'jaune'),('M0 26Q18 14 38 24T72 22V50H0z','vert'),('M0 38Q24 30 48 37T72 36V50H0z','vert')],[('🏠',6,6,.78),('🚜',36,20,.8),('🐓',10,32,.5),('🌻',58,28,.6)]),
 comp('espacesc',72,50,[(R4(0,0,72,50),'violet'),(circ(14,14,8),'orange_c'),(circ(60,38,9),'rouge'),('M58 10l1.6 3.6 4 .4-3 2.6.9 3.9-3.5-2-3.5 2 .9-3.9-3-2.6 4-.4z','jaune'),('M30 40l1.3 3 3.2.3-2.4 2.1.7 3.1-2.8-1.6-2.8 1.6.7-3.1-2.4-2.1 3.2-.3z','jaune')],[('🚀',20,6,1.1)]),
 comp('fetesc',72,50,[(R4(0,0,72,50),'rose'),(R4(0,38,72,12),'marron'),('M0 0h72v3l-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6z','jaune')],[('🎂',22,14,.85),('🎈',2,8,.7),('🎁',50,22,.6),('🎈',54,2,.6)])]+pages
ins={}
for ln in I.strip().split('\n'):
    f=ln.split('|'); ins[f[0]]=dict(zip(('fr','en','id','es'),f[1:]))
let={l:[(dict(zip('we',w.split('|'))) if w.split('|')[0] else None) for w in v.split(',')] for l,v in L.items()}
import ency,faire,titres,voyage3
AMIS={a[0]:dict(zip(('fr','en','id','es'),a[1:])) for a in (l.split('|') for l in open('amis.txt').read().strip().split('\n'))}
for p in voyage3.P: p['l'][:]=[x for x in p['l'] if x in ency.BY]
D={'faire':faire.lire(),'tit':titres.lire(),'des':titres.lire('dessiner.txt'),'tps':titres.lire('temps.txt'),'cod':titres.lire('codes.txt'),'amis':AMIS,'enct':[dict(zip(('i','e','fr','en','id','es','bg'),x)) for x in ency.TH],'enc':[{k:v for k,v in x.items() if k!='w'} for x in ency.ENC],'themes':themes,'ins':ins,'let':let,'num':{l:v.split(',') for l,v in N.items()},'cri':{k:dict(zip(('fr','en','id','es'),v.split('|'))) for k,v in CRI.items()},'crf':[x['i'] for x in ency.ENC if os.path.exists(P+'s/c_'+x['i']+'.mp3')],'names':[slug(p) for p in PRENOMS],'extra':extra,'stories':stories,'chars':{w:{k:[*v,*scen_l.CH[w][k]] for k,v in c.items()} for w,c in scen.CH.items()},'colo':pages,'syc':plus.SYC,'split':{l:{x.split(':')[0]:x.split(':')[1].split('-') for x in v.split()} for l,v in plus.SPLIT.items()},'phr':[dict(zip(('a','b','fr','en','id','es'),r)) for r in plus.rows(plus.PHR)],'places':[{**dict(zip(('c','i','fr','en','id','es'),r)),**ency.VOY[r[1]]} for r in plus.rows(plus.LIEUX)]+[{k:v for k,v in {**p,'n':1}.items() if k!='w'} for p in voyage3.P],'pays':{k[1:]:v for k,v in ency.VOY.items() if k[0]=='@'},'G':G['G'],'S':G['S']}
open(P+'js/data.js','w').write('// Fichier généré : vocabulaire, consignes, tracés\nexport const D='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
for p in voyage3.P: p['l'][:]=[x for x in p['l'] if x in ency.BY]
json.dump({p['i']:p['w'] for p in voyage3.P},open(P+'lieux.json','w'),ensure_ascii=False)
import monde39
open(P+'js/data2.js','w').write('// Fichier généré : le jour, les pays, la frise, les examens\nexport const Z='+json.dumps(monde39.donnees(),ensure_ascii=False,separators=(',',':'))+';\n')
open(P+'js/net.js','w').write('// Fichier généré : poids du réseau de lecture des chiffres\nexport const NET='+open('digits.json').read()+';\n')
fs={re.sub('-fe0f','',f[:-5]):f for f in sorted(os.listdir(ED),reverse=True)}
src='🏠🥚🍅🍚🥕'+''.join(open(f).read() for f in glob.glob(P+'js/*.js')+[P+'index.html'] if os.path.exists(f))
used=set(re.findall('[\U0001F0CF\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF](?:\u200d[\U0001F300-\U0001FAFF\u2600-\u27BF])*',src))
os.makedirs(P+'e',exist_ok=True); n=0;miss=[]
for e in used:
    c='-'.join('%04x'%ord(x) for x in e if ord(x)!=0xfe0f)
    if c in fs: shutil.copy(ED+fs[c],P+'e/'+c+'.webp'); n+=1
    else: miss.append(e)
print(n,'images ; sans image :',miss)
F='/home/claude/work/dl/fonts/'
os.makedirs(P+'f',exist_ok=True)
for a,b in {'baloo-2/package/files/baloo-2-latin-600-normal':'baloo6','baloo-2/package/files/baloo-2-latin-800-normal':'baloo8','andika/package/files/andika-latin-400-normal':'andika4','andika/package/files/andika-latin-700-normal':'andika7','playwrite-fr-trad/package/files/playwrite-fr-trad-latin-400-normal':'cursive'}.items(): shutil.copy(F+a+'.woff2',P+f'f/{b}.woff2')
K='/home/claude/work/dl/kenney/'
for a,b in {'jingles_STEEL02':'win','jingles_STEEL10':'small'}.items(): subprocess.run(['ffmpeg','-y','-v','error','-i',K+a+'.ogg','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-ac','1','-b:a','80k',P+f's/{b}.mp3'],check=True)
