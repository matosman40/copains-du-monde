import json,urllib.request,urllib.parse,re,time,subprocess,os
F={'elephant':'Elephant voice - trumpeting.ogg','tigre':'439280 schots angry-tiger.wav','loup':'Wolf howls.ogg','cheval':'Wiehern.ogg','singe':'Howler monkey.ogg','ane':'157763 felix-blume a-donkey-is-braying-in-his-enclosure-in-south-of-france.wav','dauphin':'161691 felixblume dolphin-screaming-underwater-in-caribbean-sea-mexico.wav','baleine':'Humpbackwhale2.ogg','serpent':'Rattlesnake.ogg','manchot':'King Penguin Rookery Audio.oga','cigogne':'Ciconia ciconia bill-clattering.ogg','hirondelle':'Hirundo rustica - Barn Swallow - XC83449.ogg','crocodile':'Alligatorbellowedit.ogg','hibou':'Tawny Owl (Strix aluco).ogg','abeille':'Bee buzzing sound (animal noises).opus','flamant':'Phoenicopterus roseus - Greater Flamingo XC432217.mp3','orque':'Killer whale simple.ogg','aigle':'White-bellied Sea Eagle (Haliaeetus leucogaster) flight call from Ezhimala, Kerala.wav','perroquet':'Amazona oratrix - Yellow-headed Amazon XC463757.mp3'}
UA={'User-Agent':'copains-du-monde/1.0 (https://github.com/matosman40/copains-du-monde)'}
def get(u):
    for a in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
        except Exception as e: print('…',e,flush=True); time.sleep(12*(a+1))
os.makedirs('cris',exist_ok=True); C={}
for k,t in F.items():
    r=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','titles':'File:'+t,'prop':'imageinfo','iiprop':'url|extmetadata'})) or '{}')
    try: i=list(r['query']['pages'].values())[0]['imageinfo'][0]
    except Exception: print(k,'absent'); continue
    m=i['extmetadata']; g=lambda x:re.sub('<[^>]+>','',m.get(x,{}).get('value','')).strip().replace('\n',' '); d=get(i['url'])
    if not d: print(k,'KO'); continue
    open('/tmp/s','wb').write(d); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/s','-t','60','-ac','1','-ar','32000','-b:a','96k',f'cris/{k}.mp3'],check=True); C[k]={'f':t,'a':g('Artist')[:60],'l':g('LicenseShortName'),'u':i['descriptionurl']}; print(k,'ok',C[k]['l'],flush=True); time.sleep(5)
json.dump(C,open('cris/credits.json','w'),ensure_ascii=False,indent=1)
