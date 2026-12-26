import json,urllib.request,urllib.parse,re,time
Q={'lion':'lion roar','tigre':'tiger','loup':'wolf howl','elephant':'elephant trumpet','cheval':'horse neigh','ane':'donkey bray','chevre':'goat','canard':'duck quack mallard','hibou':'owl call','aigle':'eagle call','corbeau':'crow call','dauphin':'dolphin','baleine':'humpback whale song','singe':'monkey howler','orangoutan':'orangutan','ours':'bear growl','phoque':'seal','perroquet':'parrot','paon':'peacock','abeille':'bee buzzing','moustique':'mosquito','grillon':'cricket insect','serpent':'rattlesnake','manchot':'penguin','picvert':'green woodpecker','cigogne':'white stork','hirondelle':'barn swallow','renard':'fox','oursbrun':'brown bear','crocodile':'alligator bellow','zebre':'zebra','dromadaire':'camel','colibri':'hummingbird','flamant':'flamingo','autruche':'ostrich','chauvesouris':'bat echolocation'}
UA={'User-Agent':'copains-du-monde/1.0 (https://github.com/matosman40/copains-du-monde)'}
for k,q in Q.items():
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:audio','gsrnamespace':6,'gsrlimit':12,'prop':'imageinfo','iiprop':'url|size|extmetadata','iiextmetadatafilter':'LicenseShortName|Artist|ImageDescription'})
    try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40))
    except Exception as e: print(k,'ERR',e); continue
    for p in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
        i=p['imageinfo'][0]; m=i['extmetadata']; g=lambda x:re.sub('<[^>]+>','',m.get(x,{}).get('value','')).strip().replace('\n',' ')
        lic=g('LicenseShortName')
        if re.search('NC|ND|GFDL$',lic): continue
        print(k,'|',p['title'][5:],'|',round(i.get('duration',0),1),'s |',lic,'|',g('Artist')[:40],'|',g('ImageDescription')[:90])
    time.sleep(1)
