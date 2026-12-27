# Photographie les cinq personnages en relief et range les images dans les planches du jeu : poses, visages, marche.  python bande.py [noms]
import asyncio,sys,base64,os
from playwright.async_api import async_playwright
OUT=os.environ.get('OUT','/home/claude/work/app/public/p/')
JS=r"""
async (qui)=>{
 const P=await import('/js/perso.js'),Gs=await import('/js/gestes.js');const T=await Gs.moteur();await P.charge(['personnage','doudou']);
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setClearColor(0,0);
 const pm=new T.PMREMGenerator(r),env=pm.fromScene(new T.RoomEnvironment(),.04).texture;
 const scene=()=>{const s=new T.Scene();s.environment=env;s.environmentIntensity=.5;s.add(new T.HemisphereLight('#f4f8ff','#c9b79e',1.05));const d=new T.DirectionalLight('#fff6e8',2.3);d.position.set(-2.2,4.2,4);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=4;d.shadow.normalBias=.03;const c=d.shadow.camera;c.left=c.bottom=-2.4;c.right=c.top=2.4;d.target.position.y=1;s.add(d,d.target);const b=new T.DirectionalLight('#bcd4ff',1.2);b.position.set(2.5,3,-3);s.add(b);return s};
 const lg=qui==='shabila'||qui==='nena'?.45:0,dd=qui==='doudou',mk=()=>{const e=P.copain(qui);e.scale.setScalar(1);return e};
 const POSE={repos:e=>e.mine('content'),coucou:e=>{e.mine('parle');e.bg.rotation.set(-.35,0,-2.35+lg);e.bg.os[1].rotation.z=.5},joie:e=>{e.mine('joie');e.bg.rotation.set(-.2,0,-2.3+lg);e.bd.rotation.set(-.2,0,2.3-lg);if(!dd){e.jg.rotation.z=-.16;e.jd.rotation.z=.16}},colere:e=>{e.mine('colere');e.bg.rotation.set(-.3,0,-.55);e.bd.rotation.set(-.3,0,.55);e.bg.os[1].rotation.x=e.bd.os[1].rotation.x=-1.1;if(!dd){e.jg.rotation.z=-.2;e.jd.rotation.z=.2}},triste:e=>{e.mine('pleure');e.tete.rotation.x=.24;e.tete.rotation.z=.08},victoire:e=>{e.mine('joie');for(const[o,s]of[[e.bg,-1],[e.bd,1]]){o.rotation.set(0,0,s*1.45);o.os[1].rotation.z=s*(dd?0:lg?.8:1.35)}if(!dd){e.jg.rotation.z=-.26;e.jd.rotation.z=.26}},defaite:e=>{e.mine('triste');e.tete.rotation.x=.42;e.yeux.forEach(o=>{o.i.visible=false;o.f.visible=true});e.bg.rotation.x=e.bd.rotation.x=-.12},fachee:e=>{e.mine('fache');if(dd){e.bg.rotation.set(-1.0,0,.5);e.bd.rotation.set(-1.0,0,-.5)}else{e.bg.rotation.set(-.62,-.2,.12);e.bd.rotation.set(-.55,.2,-.12);e.bg.os[1].rotation.set(-1.0,0,1.25,'ZXY');e.bd.os[1].rotation.set(-1.15,0,-1.25,'ZXY')}e.tete.rotation.y=.18}};
 const VIS={neutre:'neutre',contente:'content',tres_joyeuse:'joie',fachee:'fache',colere:'colere',triste:'pleure',surprise:'surprise',clin:'clin'};
 const pas=(e,f,cote)=>{const k=[0,1,0,-1][f];e.mine('content');if(dd){e.rotation.z=k*.07;e.jg.position.z=.2+k*.12;e.jd.position.z=.2-k*.12;e.jg.position.y=.05+Math.max(0,k)*.08;e.jd.position.y=.05+Math.max(0,-k)*.08;e.bg.rotation.x=k*.5;e.bd.rotation.x=-k*.5}else{e.jg.os[0].rotation.x=-k*.55;e.jd.os[0].rotation.x=k*.55;e.jg.os[1].rotation.x=k<0?.75:.12*Math.abs(k);e.jd.os[1].rotation.x=k>0?.75:.12*Math.abs(k);e.bg.os[0].rotation.x=k*.6;e.bd.os[0].rotation.x=-k*.6;e.bg.os[1].rotation.x=e.bd.os[1].rotation.x=-.3-.3*Math.abs(k);e.position.y=Math.abs(k)*.02}if(cote)e.rotation.y=Math.PI/2-.18;else e.rotation.y=0};
 const planche=(w,h,n,f,cadre)=>{const R=2,cv=document.createElement('canvas');cv.width=w*4*R;cv.height=h*2*R;const q=cv.getContext('2d');r.setPixelRatio(1);r.setSize(w*R,h*R,false);for(let i=0;i<8;i++){const s=scene(),e=mk();s.add(e);f(e,i);s.updateMatrixWorld(true);const[cy,hh]=cadre,c=new T.PerspectiveCamera(14,w/h,.1,60),d=hh/2/Math.tan(7*Math.PI/180);c.position.set(0,cy+d*.07,d);c.lookAt(0,cy,0);r.shadowMap.needsUpdate=true;r.render(s,c);q.drawImage(r.domElement,(i%4)*w*R,(i>>2)*h*R)}return cv.toDataURL()};
 const top=dd?1.86:qui==='fira'?2.16:1.98,H=top*1.09,cad=[top/2-.03,H];const pk=Object.keys(POSE),vk=Object.values(VIS);
 return {poses:planche(300,360,8,(e,i)=>POSE[pk[i]](e),[top/2-.03,H]),visages:planche(280,280,8,(e,i)=>{e.mine(vk[i])},dd?[1.2,1.42]:[qui==='fira'?1.63:1.5,qui==='fira'?1.42:1.22]),marche:planche(240,300,8,(e,i)=>pas(e,i%4,i>3),cad)};
}"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=await b.new_context(service_workers='block'); g=await c.new_page(); g.on('pageerror',lambda e:print('PE',e)); g.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and print(m.text[:400]))
        await g.add_init_script("localStorage.setItem('copains-droits','non');localStorage.setItem('copains-ecran',JSON.stringify({detail:'haut'}))"); await g.goto('http://localhost:8105/')
        for n in (sys.argv[1:] or ['mathieu','shabila','fira','nena','doudou']):
            d=await g.evaluate(JS,n)
            for k,u in d.items():
                f=f'/tmp/bd_{n}-{k}.png'; open(f,'wb').write(base64.b64decode(u.split(',')[1])); os.system(f"convert {f} -resize 50% -define webp:alpha-quality=90 -quality 86 {OUT}{n}-{k}.webp")
        await b.close()
asyncio.run(m())
