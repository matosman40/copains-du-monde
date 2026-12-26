import json,urllib.request,urllib.parse,re,time
Q={'lion':'lion roaring','elephant':'elephant trumpeting','chevre':'goat bleating','canard':'mallard duck quacking','hibou':'tawny owl Strix aluco','aigle':'golden eagle Aquila chrysaetos','ours':'brown bear growling','phoque':'grey seal','perroquet':'parrot Amazona','paon':'peafowl Pavo cristatus','abeille':'honey bee buzzing','grillon':'field cricket Gryllus','picvert':'Picus viridis','renard':'red fox Vulpes','flamant':'Phoenicopterus flamingo','orangoutan':'orangutan long call','girafe':'giraffe','hippo':'hippopotamus','rhino':'rhinoceros','kangourou':'kangaroo','koala':'koala bellow','grenouille':'tree frog croaking','lapin':'rabbit','souris':'mouse squeak','mouette':'gull','coucou':'Cuculus canorus','orque':'killer whale Orcinus','cochon':'pig','dinde':'turkey gobble','panda':'giant panda'}
UA={'User-Agent':'copains-du-monde/1.0 (https://github.com/matosman40/copains-du-monde)'}
for k,q in Q.items():
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:audio','gsrnamespace':6,'gsrlimit':12,'prop':'imageinfo','iiprop':'url|size|extmetadata','iiextmetadatafilter':'LicenseShortName|Artist|ImageDescription'})
    r=None
    for a in range(5):
        try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40)); break
        except Exception as e: time.sleep(12*(a+1))
    if not r: print(k,'| ERR'); continue
    for p in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
        i=p['imageinfo'][0]; m=i['extmetadata']; g=lambda x:re.sub('<[^>]+>','',m.get(x,{}).get('value','')).strip().replace('\n',' ')
        lic=g('LicenseShortName')
        if re.search('NC|ND|GFDL$',lic): continue
        if re.search('pronunc|LL-Q|^File:(En|De|Fr|Pl|Nl|Eo)-|Lingua',p['title']+g('ImageDescription'),re.I): continue
        print(k,'|',p['title'][5:],'|',round(i.get('duration',0),1),'s |',lic,'|',g('Artist')[:40],'|',g('ImageDescription')[:90])
    time.sleep(4)
