import asyncio,sys,io
from PIL import Image
from playwright.async_api import async_playwright
# vignettes : l'étape la plus parlante de chaque jeu, au milieu du geste
V=dict(chateau=1,village=5,renaissance=5,eglise=1,mosquee=1,dino=5,cheval=1,miel=1,pain=5,veto=1,dents=2,volcan=3,pompier=4,velo=5,fusee=3,chocolat=4,fromage=5,recyclage=1,batik=1,digestion=4,carie=2,mains=3,sport=1,dodo=5,patience=3,politesse=2,parler=1,bebe=1,rue=4,riziere=4,eau=4,emotions=1,chambre=2,repas=3,ranger=1,menage=5,pret=3,travail=2,saisons=1,ciel=2,perdu=1,alerte=1,zen=1,concentre=2,pchien=5,ptulipe=4,pbaleine=5,pavion=5,pchapeau=5,ombres=2,siffler=5,champi=2,sosies=3,traces=1,feuilles=2,collier=3,guirlande=4,frottage=2,collage=4,maracas=3,ecouter=1,forces=4,matiere=3,energie=3)
async def main():
    G=sys.argv[1].split(',') if len(sys.argv)>1 else list(V)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':900,'height':720}); await pg.add_init_script("localStorage.setItem('copains-droits','non');localStorage.setItem('copains-ecran',JSON.stringify({detail:'moyen'}))"); await pg.goto((sys.argv[2] if len(sys.argv)>2 and sys.argv[2].startswith('http') else 'http://localhost:8105/')); await pg.wait_for_timeout(1500)
        if await pg.query_selector('.kid.add'): await pg.click('.kid.add',force=True); await pg.wait_for_timeout(400)
        await pg.fill('.name','V'); await pg.click('.ages .chip >> nth=2',force=True); await pg.click('.go',force=True); await pg.wait_for_timeout(2500)
        await pg.add_style_tag(content='.s-metier .bar,.gpill,.gauge,.ghand,.gaide,#fx,.gload,.gveil,.nxs{display:none!important}')
        for g in G:
            await pg.evaluate("""async([g,n])=>{window.__vite=1;window.__lite=1.5;window.__S=null;const [c,m,q]=await Promise.all([import('/js/core.js'),import('/js/gestes.js'),0]);const L={metiers1:['dino','cheval','miel','pain','veto','dents','volcan'],metiers2:['pompier','velo','fusee','chocolat','fromage','recyclage','batik'],metiers3:['eau','riziere','bebe','rue','emotions'],ciel:['ciel','perdu','alerte'],zen:['zen','concentre'],passe:['chateau','village','renaissance','eglise','mosquee'],malin:['pchien','ptulipe','pbaleine','pavion','pchapeau','ombres','siffler'],foret:['champi','sosies','traces','feuilles'],fabrique:['collier','guirlande','frottage','collage','maracas','ecouter'],sciences:['forces','matiere','energie'],maison:['chambre','repas','ranger','menage','pret','travail','saisons']};const f=Object.keys(L).find(k=>L[k].includes(g))||'corps';c.routes.vign=async ctx=>{const PP=await import('/js/perso.js').catch(()=>null);if(PP)await PP.charge(PP.BESOIN[g]||[]);const S=await m.studio(ctx),M=await import('/js/'+f+'.js');const T2=k=>({fr:''});const st=await M[g](S,{quiz:()=>new Promise(()=>{}),choix:()=>new Promise(()=>{}),T2});window.__n=0;for(let i=0;i<n;i++){window.__n=i+1;if(i===n-1){window.__last=1;st[i]();}else{const p=st[i]();const iv=setInterval(()=>S.g?.auto?.(),350);await p;clearInterval(iv);}}};window.__last=0;c.go('vign')}""",[g,V[g]])
            for _ in range(200):
                if await pg.evaluate("window.__last&&(window.__S?.g||%d)"%(1 if g in('politesse',) else 0)): break
                await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(500)
            if g=='dino': await pg.evaluate("window.__S.help()"); await pg.wait_for_timeout(2500)
            elif g not in('politesse',):
                k={'parler':1,'patience':1}.get(g); tgt=.6
                if k:
                    if g=='patience': await pg.evaluate('window.__S.help()')
                    await pg.wait_for_timeout(1500 if g=='parler' else 5200)
                else:
                    await pg.evaluate("()=>{const S=window.__S;const h=S.g.hint(S.t)||[450,360];window.__h=h}")
                    h=await pg.evaluate("window.__h"); await pg.mouse.move(h[0],h[1]); await pg.mouse.down()
                    for _ in range(400):
                        r=await pg.evaluate("()=>{const S=window.__S;const h=S.g?.hint?.(S.t);return [parseFloat(document.querySelector('.gauge i')?.style.width||'0'),h]}")
                        if r[0]>{'volcan':85,'fusee':45,'chocolat':60,'dodo':52,'velo':70}.get(g,52) or not r[1]: break
                        await pg.mouse.move(r[1][0],r[1][1]); await pg.wait_for_timeout(12)
            await pg.evaluate("()=>{const S=window.__S;S.r.shadowMap.needsUpdate=true;S.r.render(S.scene,S.cam)}"); d=await pg.screenshot(); await pg.mouse.up()
            Image.open(io.BytesIO(d)).convert('RGB').crop((47,75,853,720)).resize((520,416),Image.LANCZOS).save(f'/home/claude/work/app/public/d/f_{g}.webp',quality=86); print(g,flush=True)
        await b.close()
asyncio.run(main())
