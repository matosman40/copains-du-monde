import asyncio,sys,base64,os
from playwright.async_api import async_playwright
D='/home/claude/work/app/public/d/'; os.makedirs(D,exist_ok=True)
def sv(n,u): open(D+n+'.webp','wb').write(base64.b64decode(u.split(',')[1]))
AN=['cow','sheep','horse','pig','shiba','donkey','alpaca','whitehorse','bull','fox','deer','stag','wolf','husky','trice','raptor','para','stego','apato','trex','clownfish','bluetang','puffer','parrotfish','butterflyfish','koi','lionfish','shark','zebra','snowman']
OB={'carrot_crop':'o_carrot_crop','apple_crop':'o_apple_crop','corn_crop':'o_corn_crop','pumpkin_crop':'o_pumpkin_crop','watermelon_crop':'o_watermelon_crop','tomato_crop':'o_tomato_crop','carrot4':'o_carrot','tomato4':'o_tomato','corn4':'o_corn','pumpkin4':'o_pumpkin','watermelon4':'o_watermelon','flower4':'o_flower'}
ISL=[('mots','#8fd866','#6bbd4a'),('lettres','#b9a2f5','#9880e0'),('ecriture','#ffd76a','#f0b83a'),('nombres','#ffab8c','#f08663'),('puzzles','#7dd0f0','#53add6'),('code','#a9e58f','#7fcb69'),('village','#98dc72','#74c053'),('parler','#7adcbc','#53bf9e'),('musique','#ffa3c2','#f078a4'),('dessin','#9acdff','#6fb0f5'),('voyage','#ffdf9a','#f5c566'),('jardin','#95e173','#71c451')]
IS2=[('globe','#8fd866','#5fb98a'),('savoir','#ffd76a','#f0b83a'),('frises','#ffb79a','#ec8d6b'),('journal','#cfe3f2','#9dbfd8'),('calendrier','#ffa9b4','#ee7f92'),('examens','#ffe08a','#efb93f'),('faire','#8fe0a8','#5cc083'),('jeux','#9fb8ff','#7391ee'),('fete','#d5a6ff','#ae7bef'),('photo','#ffb3d6','#ee86b6'),('famille','#a5e6c0','#74c99a'),('tete','#b9a2f5','#9880e0')]
async def main():
    what=sys.argv[1:]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':1700,'height':1100}); pg.on('pageerror',lambda e:print('ERR',str(e)[:300])); pg.set_default_timeout(400000)
        await pg.goto('http://localhost:8400/decors.html'); await pg.wait_for_function('window.ready')
        ev=lambda f,*a: pg.evaluate(f"a=>window.{f}(...a)",list(a))
        if 'p' in what:
            for n,u in (await ev('portraits',[[n,.75] for n in AN])).items(): sv('a_'+n,u)
            for n,u in (await ev('portraits',[[n,.4] for n in OB])).items(): sv(OB[n],u)
        if 'm' in what:
            for n,an in (('ferme',['cow','sheep','horse']),('foret',['fox','deer','stag']),('lagon',['clownfish','bluetang','lionfish','shark']),('dinos',['trice','trex','para','apato']),('neige',['husky','fox','stag'])): sv('m_'+n,await ev('world',n,False,900,675,0,{'an':an,'v':{'d':15}}))
        S={'prairie':('ferme',False,{'v':{'d':21,'x':2,'z':-2}}),'jungle':('jungle',False,{'v':{'d':19}}),'plage':('plage',False,{'v':{'d':17,'y':2.2}}),'nuit':('ferme',True,{'v':{'d':21,'x':2,'z':-2}}),'ciel':('foret',True,{'v':{'d':20,'y':3.4}}),'village':('jungle',False,{'huts':1,'v':{'d':21,'y':2.2}}),'marche':('jungle',False,{'stalls':1,'v':{'d':18,'y':2}})}
        if 's' in what:
            for n,(w,nt,o) in S.items(): sv('s_'+n,await ev('world',w,nt,1600,1000,2.2,o)); print(n,flush=True)
        if 'r' in what:
            for n in ('atelier','ecole','cuisine','concert'): sv('s_'+n,await ev('room',n,1600,1000,1.6)); print(n,flush=True)
        if 'i' in what:
            for i,(n,a,c) in enumerate(ISL): sv('i_'+n,await ev('isle',i,a,c))
        if 'g' in what:
            G={'jour':{},'soir':{'c1':'#6a7fd0','c2':'#ffc7a0','m1':'#ffc09a','m2':'#6fa0c4','m3':'#34629c','nu':'#ffe6d2','no':'#e79a94','il':'#7d86a8','il2':'#d9a9a4','sol':'#fff0b8','so':[.7,.765]},'nuit':{'c1':'#0f1c4d','c2':'#34509a','m1':'#3f66b0','m2':'#1f4488','m3':'#10285f','nu':'#8fa3d8','no':'#4a5f9e','il':'#1f3c6a','il2':'#35568c','ca':'#9fc0ff','sol':'#fff3c4','nuit':1,'so':[.7,.88]},'neige':{'c1':'#8fc3e6','c2':'#eef7fd','m1':'#d3ecf6','m2':'#8cc6de','m3':'#4b94bd','nu':'#ffffff','no':'#d3e2ee','il':'#dfeaf2','il2':'#f4f9fc','sol':'#ffffff'},'corail':{'c1':'#ff9fb6','c2':'#ffe3d6','m1':'#ffd0c4','m2':'#ff9fae','m3':'#d9668f','nu':'#fff6f2','no':'#ffc4c4','il':'#c97b9a','il2':'#f2b3ba','sol':'#fff2c9'},'or':{'c1':'#f5b63c','c2':'#fff1bf','m1':'#ffe9a3','m2':'#f2c04a','m3':'#c98a1e','nu':'#fffdf2','no':'#f7d58a','il':'#c99a3e','il2':'#eacb7c','sol':'#fffbe0'}}
            for n,o in G.items(): sv('g_'+n,await ev('large',1600,1100,o)); print(n,flush=True)
        if 'j' in what:
            for i,(n,a,c) in enumerate(IS2): sv('i_'+n,await ev('isle',i+12,a,c))
        if 'e' in what: sv('mer',await ev('sea',1600,1100,False))
        await b.close()
asyncio.run(main())
