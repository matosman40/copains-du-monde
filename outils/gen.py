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
ins={}
for ln in I.strip().split('\n'):
    f=ln.split('|'); ins[f[0]]=dict(zip(('fr','en','id','es'),f[1:]))
let={l:[(dict(zip('we',w.split('|'))) if w.split('|')[0] else None) for w in v.split(',')] for l,v in L.items()}
D={'themes':themes,'ins':ins,'let':let,'num':{l:v.split(',') for l,v in N.items()},'cri':{k:dict(zip(('fr','en','id','es'),v.split('|'))) for k,v in CRI.items()},'names':[slug(p) for p in PRENOMS],'G':G['G'],'S':G['S']}
open(P+'js/data.js','w').write('// Fichier généré : vocabulaire, consignes, tracés\nexport const D='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
open(P+'js/net.js','w').write('// Fichier généré : poids du réseau de lecture des chiffres\nexport const NET='+open('digits.json').read()+';\n')
fs={re.sub('-fe0f','',f[:-5]):f for f in sorted(os.listdir(ED),reverse=True)}
src=''.join(open(f).read() for f in glob.glob(P+'js/*.js')+[P+'index.html'] if os.path.exists(f))
used=set(re.findall('[\U0001F0CF\u2190-\u21FF\u25A0-\u25FF\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF](?:\u200d[\U0001F300-\U0001FAFF\u2600-\u27BF])*',src))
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
