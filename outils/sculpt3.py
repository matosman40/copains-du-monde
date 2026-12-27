# Mains articulées, bébé, doudou, lit, bac, marche de pierre, champignons, petits animaux, pomme de pin
import numpy as np, json, sculpt as K
from sculpt import boites,ell,cap,chain,smin,U,Smax,rbox,ss,part,sph,V,ln
from sculpt2 import bruit
K.OUT.clear(); sx=lambda p:np.concatenate([np.abs(p[...,:1]),p[...,1:]],-1)
# ---------- main droite, paume vers +z, doigts vers +y, pouce vers -x. os : 0 avant-bras, 1 paume, 2.. doigts (3 chacun), 14 pouce ----------
DO=[((-.3,.44,0),(.31,.21,.17),.1),((-.1,.5,0),(.34,.24,.18),.104),((.1,.47,0),(.31,.22,.17),.1),((.285,.38,0),(.25,.17,.15),.088)]
PO=((-.27,-.22,.06),np.array([-.62,.76,.18])/np.linalg.norm([-.62,.76,.18]),(.32,.26,.21),.125)
def fixe(i): return lambda v:(np.tile([i,0,0,0],(len(v),1)),np.tile([1.,0,0,0],(len(v),1)))
def poids(b,B,u,L):
    def f(v):
        h=(v-V(*B))@u; a=ss(-.07,.07,h-L[0]); c=ss(-.06,.06,h-L[0]-L[1]); return np.tile([b,b+1,b+2,0],(len(v),1)),np.c_[1-a,a*(1-c),a*c,np.zeros(len(v))]
    return f
def paume(p):
    d=rbox(p*V(1,1,1),(0,.03,0),(.4,.47,.135),.13); d=smin(d,ell(p,(-.24,-.2,.09),(.2,.3,.14)),.08); d=smin(d,ell(p,(.25,-.18,.07),(.14,.28,.13)),.08); d=smin(d,-ell(p,(0,.05,.33),(.26,.3,.2))*0+9,.01)
    return smin(d,cap(p,(0,-.4,0),(0,-.62,0),.21,.185),.1)
part('main','paume',paume,(-.55,-.85,-.3),(.55,.65,.35),.022,0,1100,None,lambda v:(np.tile([0,1,0,0],(len(v),1)),np.c_[1-ss(-.68,-.48,v[:,1]),ss(-.68,-.48,v[:,1]),np.zeros(len(v)),np.zeros(len(v))]))
part('main','avant',lambda p:cap(p*V(1,1,1),(0,-.6,0),(0,-1.5,0),.185,.225),(-.3,-1.8,-.3),(.3,-.4,.3),.026,0,400,None,fixe(0)); part('main','manche',lambda p:Smax(cap(p,(0,-1.25,0),(0,-2.4,0),.285,.33),-1.22-p[...,1]*-1-0*p[...,1] if False else p[...,1]+1.15,.05),(-.4,-2.8,-.4),(.4,-1.1,.4),.03,1,500,None,fixe(0))
for i,(B,L,r) in enumerate(DO):
    B=V(*B); u=V((-.05,-.012,.03,.075)[i],1,0); u/=np.linalg.norm(u); P=[B-u*.14,B+u*L[0],B+u*(L[0]+L[1]),B+u*sum(L)]
    part('main','doigt%d'%i,lambda p:smin(chain(p,P,[r*1.02,r*.95,r*.86,r*.74]),ell(p,tuple(P[3]-u*.02+V(0,0,.015)),(r*.8,r*1.0,r*.72)),.03),(B[0]-.22,.1,-.2),(B[0]+.24,1.5,.2),.0155,0,420,None,poids(2+3*i,B,u,L))
    part('main','ongle%d'%i,lambda p:ell(p,tuple(P[3]+u*.0+V(0,0,-r*.62)),(r*.5,r*.68,r*.2)),(B[0]-.2,.6,-.2),(B[0]+.26,1.5,.1),.012,2,60,None,poids(2+3*i,B,u,L))
B,u,L,r=V(*PO[0]),PO[1],PO[2],PO[3]; P=[B-u*.08,B+u*L[0],B+u*(L[0]+L[1]),B+u*sum(L)]
part('main','pouce',lambda p:chain(p,P,[r*1.15,r,r*.92,r*.72]),(-1,-.5,-.2),(0,.7,.42),.018,0,460,None,poids(14,B,u,L))
part('main','onglep',lambda p:ell(p,tuple(P[3]+V(-.03,-.02,-r*.6)),(r*.45,r*.6,r*.22)),(-1.,0,-.2),(-.3,.7,.3),.012,2,60,None,poids(14,B,u,L))
# ---------- bébé : pièces souples ----------
def btete(p):
    q=sx(p); d=ell(p,(0,.03,-.02),(.46,.44,.44)); d=smin(d,ell(q,(.2,-.16,.17),(.24,.2,.24)),.12); d=smin(d,ell(p,(0,-.07,.44),(.042,.036,.04)),.03); o=ell(q,(.46,-.05,-.01),(.07,.1,.07)); o=Smax(o,-ell(q,(.51,-.045,.03),(.03,.055,.04)),.02); return smin(d,o,.03)
part('bebe','bb_tete',btete,(-.6,-.52,-.52),(.6,.52,.55),.017,0,1400,K.rougeur)
part('bebe','bb_meche',lambda p:U(chain(p,[(0,.4,.02),(.03,.5,.1),(.0,.53,.2),(-.07,.49,.25)],[.06,.045,.03,.008]),chain(p,[(.02,.41,.0),(.1,.5,.03),(.16,.5,.1)],[.05,.035,.008]),chain(p,[(-.02,.41,0),(-.09,.49,.0),(-.14,.48,.05)],[.05,.035,.008]),k=.03),(-.3,.3,-.1),(.3,.62,.32),.012,0,420)
part('bebe','bb_corps',lambda p:smin(ell(p,(0,-.04,.0),(.36,.36,.31)),ell(p,(0,.24,-.01),(.29,.22,.23)),.12),(-.45,-.5,-.4),(.45,.55,.4),.02,0,700)
part('bebe','bb_bras',lambda p:smin(chain(p,[(0,0,0),(.15,-.09,.08),(.24,-.03,.19)],[.115,.105,.088]),9+0*p[...,0],.01),(-.16,-.25,-.16),(.4,.16,.34),.013,1,420)
def main_(p): d=ell(p,(.27,.0,.245),(.078,.072,.082)); return U(d,*[cap(p,(.255+i*.022,.035,.3),(.262+i*.024,.0+.008*i,.325),.024,.022) for i in(-1,0,1,2)],cap(p,(.2,.03,.25),(.19,.065,.285),.026,.02),k=.012)
part('bebe','bb_main',main_,(.1,-.12,.1),(.42,.16,.4),.0085,0,520)
part('bebe','bb_jambe',lambda p:chain(p,[(0,0,0),(.12,-.11,.16),(.11,-.23,.25)],[.15,.138,.108]),(-.2,-.4,-.2),(.32,.18,.42),.014,1,420)
def piedb(p): d=smin(ell(p,(.11,-.27,.3),(.085,.085,.1)),ell(p,(.11,-.245,.385),(.082,.065,.075)),.04); return U(d,*[sph(p,(.055+i*.03,-.2+(-.004*i*i),.43-.006*i),.026-.0025*i) for i in range(5)],k=.014)
part('bebe','bb_pied',piedb,(-.05,-.42,.14),(.28,-.1,.52),.0095,0,520)
# ---------- doudou, la chatte rose ----------
def dt(p):
    q=sx(p); d=ell(p,(0,0,0),(.56,.47,.45)); d=smin(d,ell(q,(.24,-.14,.14),(.28,.24,.27)),.1); o=Smax(cap(q,(.32,.3,-.03),(.45,.6,-.05),.17,.05),-(p[...,2]+.16),.05); o=Smax(o,-ell(q,(.41,.46,.1),(.09,.15,.09)),.03); return smin(d,o,.05)
part('doudou','dd_tete',dt,(-.7,-.55,-.52),(.7,.76,.55),.019,0,1700); part('doudou','dd_oreille',lambda p:ell(sx(p),(.41,.44,.035),(.085,.14,.04)),(-.55,.25,-.05),(.55,.62,.12),.012,0,240)
def robe(p):
    a=np.arctan2(p[...,2],p[...,0]); r=np.sqrt(p[...,0]**2+(p[...,2]/.8)**2); R=np.interp(p[...,1],[-.05,.0,.2,.45,.62,.7],[.47,.5,.44,.33,.24,.2])+.022*np.sin(a*11)*ss(.5,.0,p[...,1]); return Smax(r-R,np.abs(p[...,1]-.33)-.35,.05)*.75
part('doudou','dd_robe',robe,(-.62,-.1,-.5),(.62,.8,.5),.018,0,1300)
def ruche(p): a=np.arctan2(p[...,2],p[...,0]); r=np.sqrt(p[...,0]**2+(p[...,2]/.85)**2); return (np.sqrt(((r-.27)/1.6)**2+(p[...,1]-.6+.25*(r-.22)+.02*np.sin(a*13))**2)-.05)*.7
part('doudou','dd_col',ruche,(-.5,.4,-.45),(.5,.75,.45),.015,0,1200)
part('doudou','dd_bras',lambda p:chain(p,[(0,0,0),(.07,-.14,.05),(.09,-.26,.09)],[.1,.12,.115]),(-.15,-.42,-.12),(.25,.13,.25),.014,0,400); part('doudou','dd_pied',lambda p:ell(p,(0,0,.06),(.15,.115,.2)),(-.2,-.15,-.2),(.2,.15,.3),.016,0,300)
def noeud(p): q=sx(p); d=ell(q,(.15,0,0),(.15,.115,.06)); d=smin(d,ell(q,(.22,.03,0),(.07,.12,.06)),.05)-.006*np.sin(q[...,1]*60)*ss(.18,.03,q[...,0]); return np.minimum(d,ell(p,(0,0,.02),(.055,.065,.06)))
part('doudou','dd_noeud',noeud,(-.36,-.2,-.12),(.36,.2,.12),.0125,0,700)
# ---------- lit : largeur 1,5 ou 2,6 ; tête en z = -1,25 ----------
def lit(n,w):
    L=2.5; B=((-w/2-.25,-.02,-1.5),(w/2+.25,1.75,1.45)); co=[(s*w/4 if w>2 else 0) for s in ((-1,1) if w>2 else (0,))]
    arc=lambda x:1.5-.16*(x/(w/2))**2
    def bois(p):
        x=np.abs(p[...,0]); tete=Smax(rbox(p,(0,.8,-1.25),(w/2+.06,.8,.075),.05),p[...,1]-arc(p[...,0]),.04); tete=Smax(tete,-rbox(p,(0,.98,-1.13),(w/2-.14,.28,.06),.05),.02)
        q=p.copy(); q[...,0]=x; po=mn(cap(q,(w/2+.02,.06,-1.25),(w/2+.02,1.42,-1.25),.085),ell(q,(w/2+.02,1.55,-1.25),(.11,.11,.11)),cap(q,(w/2+.02,.06,1.24),(w/2+.02,.72,1.24),.085),ell(q,(w/2+.02,.84,1.24),(.105,.1,.105)))
        pi=Smax(rbox(p,(0,.42,1.24),(w/2,.28,.05),.04),p[...,1]-.7+.08*(p[...,0]/(w/2))**2,.03); return mn(tete,po,pi,rbox(p,(0,.32,0),(w/2,.13,1.24),.05))
    mn=lambda *d:np.minimum.reduce(d)
    part(n,'bois',bois,*B,.026,0,1700)
    part(n,'drap',lambda p:rbox(p,(0,.55,0),(w/2-.03,.17,1.19),.12)-.006*bruit(p,6),*B,.032,1,500)
    def couette(p):
        x,y,z=np.abs(p[...,0]),p[...,1],p[...,2]; pli=.02*np.sin(z*5+1.4*np.sin(p[...,0]*2.4))+.016*np.sin(p[...,0]*7+z*3); ext=rbox(p,(0,.62,.42),(w/2+.075,.27,.88),.2)-pli*ss(.5,.85,y)-.018*np.sin(z*13+p[...,0]*2)*ss(.8,.5,y); return Smax(ext,-rbox(p,(0,.3,.4),(w/2-.0,.36,1.2),.08),.02)*.85
    part(n,'couette',couette,*B,.03,2,1500)
    part(n,'revers',lambda p:Smax(rbox(p,(0,.8,-.42),(w/2+.09,.125,.17),.1)-.012*np.sin(p[...,0]*9),-(p[...,1]-.56),.03),*B,.03,3,500)
    part(n,'oreillers',lambda p:mn(*[(lambda q:Smax(ell(q,(0,0,0),(.62,.19,.42)),rbox(q,(0,0,0),(.5,.3,.31),.12),.09)-.012*bruit(q,7))(p-V(c,.86,-.86)) for c in co]),*B,.028,4,700)
lit('lit1',1.5); lit('lit2',2.6)
# ---------- bac de rangement (1 × .7 × .7), pierre de marche (1 × 1 × 1, dessus plat en y = 0) ----------
def bac(p):
    y=p[...,1]; k=.86+.14*np.clip(y/.7,0,1); q=p/np.stack([k,np.ones_like(k),k],-1); d=Smax(rbox(q,(0,.35,0),(.5,.35,.35),.09),-rbox(q,(0,.5,0),(.44,.45,.29),.07),.02); d=smin(d,Smax(np.maximum(np.abs(rbox(q,(0,.4,0),(.5,.6,.35),.09))-.045,np.abs(y-.66)-.045),y-9,.01),.02); d=smin(d,Smax(np.abs(rbox(q,(0,.4,0),(.5,.6,.35),.09))-.022,np.abs(y-.2)-.025,.01),.015); return Smax(d,-rbox(sx(p),(.5,.5,0),(.2,.045,.12),.04),.02)*.85
part('bac','bac',bac,(-.65,-.05,-.5),(.65,.8,.5),.0165,0,1700)
part('pierre','pierre',lambda p:Smax((rbox(p,(0,-.5,0),(.5,.5,.5),.13)-.035*bruit(p,5)-.012*bruit(p,14)),p[...,1]+.03,.06),(-.65,-1.15,-.65),(.65,.05,.65),.028,0,900); part('pierre','mousse_',lambda p:Smax(rbox(p,(0,-.05,0),(.53,.07,.53),.06)-.022*bruit(p,11)-.03*np.sin(np.arctan2(p[...,2],p[...,0])*9)*ss(-.02,-.12,p[...,1]),p[...,1]-.01,.03),(-.68,-.2,-.68),(.68,.08,.68),.02,1,900)
# ---------- champignons : zones 0 chapeau, 1 dessous, 2 pied, 3 anneau ou écailles, 4 volve ----------
def rev(p): return np.hypot(p[...,0],p[...,2]),np.arctan2(p[...,2],p[...,0])
def ch(nom,cap_,dess,pied,extra=(),h=.02,B=1.2,H=2.2,tri=(1100,2200,700)):
    b=((-B,-.35,-B),(B,H,B)); part(nom,'chapeau',cap_,*b,h,0,tri[0],lambda v,n:np.repeat((.78+.22*ss(-.2,.9,n[:,1]))[:,None],3,1)); part(nom,'dessous',dess,*b,h*.85,1,tri[1],lambda v,n:np.repeat((.7+.3*ss(.0,.5,np.abs(n[:,1])))[:,None],3,1)); part(nom,'pied',pied,*b,h,2,tri[2],lambda v,n:np.repeat((.86+.14*ss(0,.8,v[:,1]))[:,None],3,1))
    for z,f,t in extra: part(nom,'x%d'%z,f,*b,h*.8,z,t)
def dome(p,y0,R,ep,bord=.06): r,_=rev(p); return Smax(ell(p,(0,y0,0),(R,ep,R)),-(p[...,1]-y0+bord*(r/R)**2*0),.05)
def lames(p,y0,R,n,pr,ri): r,a=rev(p); f=np.abs(np.sin(a*n/2))*r*2/n; hb=y0+.02-pr*np.sin(np.clip((r-ri)/(R-ri),0,1)*np.pi*.92+.12); d=np.maximum(np.maximum(hb-p[...,1],p[...,1]-y0-.03),r-R*.97); return Smax(d,(f-.012-.006*(p[...,1]<hb+.03)),.006)*.6
def pores(p,y0,R,ep): r,_=rev(p); return (Smax(ell(p,(0,y0+.03,0),(R*.93,ep,R*.93)),p[...,1]-y0-.03,.03)+.012*np.sin(p[...,0]*46)*np.sin(p[...,2]*46))*.7
tige=lambda p,*q:chain(p,*q)
ch('cepe',lambda p:dome(p,1.02,.86,.56)-.012*bruit(p,4),lambda p:pores(p,1.02,.86,.16),lambda p:ell(p,(0,.42,0),(.4,.55,.4))*.9+0 if False else smin(ell(p,(0,.3,0),(.41,.42,.41)),cap(p,(0,.3,0),(0,1.0,0),.33,.25),.15),tri=(900,1300,600))
ch('satan',lambda p:dome(p,.98,.9,.5)-.014*bruit(p,4),lambda p:pores(p,.98,.9,.15),lambda p:smin(ell(p,(0,.32,0),(.48,.42,.48)),cap(p,(0,.4,0),(0,.95,0),.34,.24),.12),tri=(900,1300,600))
def gir(p,ep=0): r,a=rev(p); y=p[...,1]; rr=np.interp(y,[-.1,0,.45,.8,1.02,1.15],[.13,.15,.17,.36,.72,.86])*(1+.07*np.sin(a*4+1)+.04*np.sin(a*7)); ent=np.interp(r,[0,.3,.7,.95],[.86,.95,1.12,1.12])+.04*np.sin(a*4+1); return r,a,y,rr,ent
def gch(p): r,a,y,rr,e=gir(p); return Smax(Smax((r-rr-.012)*.7,(y-e)*.8,.03),(e-.1-y)*.8,.02)
def gpl(p): r,a,y,rr,e=gir(p); pl=.024*np.sin(a*15+1.5*np.sin(y*5)+np.sin(a*3))*ss(.35,.6,y); return Smax((r-rr-.012-pl)*.6,Smax((y-e+.05)*.8,.32-y,.03),.03)
ch('girolle',gch,gpl,lambda p:tige(p,[(0,-.08,0),(.02,.25,0),(0,.5,0)],[.12,.15,.17]),tri=(700,2200,300))
def bouq(f): 
    T=[((0,0,0),1,0),((.62,-.0,.18),.72,-.22),((-.58,-.0,.1),.78,.2),((.12,-.0,.55),.6,.0)]
    def g(p):
        d=[]
        for c,k,t in T: q=(p-V(*c))/k; x,y=q[...,0].copy(),q[...,1].copy(); q[...,0]=x*np.cos(t)+y*np.sin(t); q[...,1]=y*np.cos(t)-x*np.sin(t); d.append(f(q)*k)
        return np.minimum.reduce(d)
    return g
ch('omphalote',bouq(lambda p:Smax(dome(p,1.05,.62,.24),-ell(p,(0,1.38,0),(.34,.16,.34)),.04)),bouq(lambda p:lames(p,1.05,.6,34,.16,.09)),bouq(lambda p:tige(p,[(0,-.1,0),(.02,.5,0),(0,1.05,0)],[.07,.085,.11])),h=.018,H=1.6,tri=(1100,3200,500))
def ec(p): r,a=rev(p); d=ell(p,(0,1.72,0),(.93,.33,.93)); n=np.floor(r*9); f=np.sin(a*(4+n*3)+n*1.7)*np.sin(r*56); return Smax(np.abs(d)-.022,.25-f+.0*(r>.16),.03)*.6
ch('coulemelle',lambda p:smin(dome(p,1.7,.92,.32),ell(p,(0,2.0,0),(.2,.1,.2)),.06),lambda p:lames(p,1.7,.9,46,.17,.14),lambda p:smin(tige(p,[(0,0,0),(0,.8,0),(0,1.72,0)],[.1,.085,.08]),ell(p,(0,.05,0),(.18,.15,.18)),.06),((3,lambda p:np.minimum(ec(p),(np.sqrt(((rev(p)[0]-.15)/1.6)**2+(p[...,1]-1.22)**2)-.045)*.7),1500),),H=2.3)
vol=lambda p:(lambda r,a:Smax(Smax(np.abs(ell(p,(0,.06,0),(.27,.3,.27)))-.028,p[...,1]-.2-.05*np.sin(a*4),.02),9*0-9+0*r,.01))(*rev(p))
jupe=lambda y0:lambda p:(lambda r,a:Smax(np.abs(r-(.1+(y0-p[...,1])*.62)-.012*np.sin(a*9))-.016,np.abs(p[...,1]-y0+.11)-.11,.012)*.7)(*rev(p))
ch('phalloide',lambda p:dome(p,1.38,.78,.36),lambda p:lames(p,1.38,.76,44,.15,.12),lambda p:smin(tige(p,[(0,0,0),(0,.7,0),(0,1.4,0)],[.12,.1,.085]),ell(p,(0,.04,0),(.19,.17,.19)),.06),((3,jupe(1.16),500),(4,vol,700)),H=1.95)
ch('mouche',lambda p:dome(p,1.3,.86,.44),lambda p:lames(p,1.3,.84,44,.15,.12),lambda p:smin(tige(p,[(0,0,0),(0,.7,0),(0,1.32,0)],[.13,.115,.1]),ell(p,(0,.06,0),(.23,.18,.23))-.012*np.sin(p[...,1]*50),.05),((3,jupe(1.08),500),),H=1.95)
rg=np.random.default_rng(3); PT=[(np.pi*(3-5**.5)*i,(.06+i/30*.92)**.55*.8,rg.uniform(.035,.075)) for i in range(26)]
part('mouche_p','points',lambda p:np.minimum.reduce([ell(p,(np.cos(a)*r,1.3+.44*np.sqrt(max(0,1-(r/.86)**2)),np.sin(a)*r),(s,s*.6,s)) for a,r,s in PT]),(-.95,1.25,-.95),(.95,1.85,.95),.016,0,1500)
# ---------- petits animaux ----------
def oiseau(p): q=sx(p); d=smin(ell(p,(0,.42,0),(.34,.36,.42)),ell(p,(0,.78,.14),(.25,.24,.25)),.12); return smin(d,cap(p,(0,.4,-.35),(0,.46,-.8),.12,.05)*1.0+.0,.08)
part('oiseau','corps',oiseau,(-.5,-.05,-1),(.5,1.15,.6),.021,0,1100); part('oiseau','ventre',lambda p:smin(ell(p,(0,.44,.1),(.29,.3,.35)),ell(p,(0,.72,.22),(.2,.19,.2)),.1),(-.5,0,-.4),(.5,1,.6),.02,1,600); part('oiseau','ailes',lambda p:Smax(ell(sx(p),(.33,.46,-.1),(.07,.2,.36)),-9+0*p[...,0],.01),(-.5,.15,-.6),(.5,.8,.4),.016,2,500); part('oiseau','bec',lambda p:np.minimum(cap(p,(0,.77,.36),(0,.755,.5),.05,.008),np.minimum.reduce([cap(sx(p),(.11,.1,.02),(.11,-.0,.03),.018),cap(sx(p),(.11,.0,-.02),(.11,.0,.12),.018)])),(-.25,-.05,-.1),(.25,.9,.58),.011,3,320); part('oiseau','yeux',lambda p:ell(sx(p),(.185,.83,.3),(.035,.042,.035)),(-.26,.75,.2),(.26,.92,.38),.008,4,120)
def canard(p): return smin(smin(ell(p,(0,.5,0),(.4,.34,.62)),cap(p,(0,.55,.42),(0,1.05,.5),.17,.15),.12),smin(ell(p,(0,1.16,.54),(.22,.21,.24)),cap(p,(0,.62,-.5),(0,.8,-.78),.14,.04),.0001),.1)
part('canard','corps',canard,(-.55,.0,-1),(.55,1.5,.95),.024,0,1300); part('canard','ailes',lambda p:ell(sx(p),(.38,.56,-.08),(.075,.21,.42)),(-.5,.25,-.6),(.5,.85,.45),.018,2,500); part('canard','bec',lambda p:np.minimum(ell(p,(0,1.1,.84),(.12,.045,.17)),np.minimum(cap(sx(p),(.15,.25,.02),(.15,.05,.02),.03),Smax(ell(sx(p),(.15,.03,.13),(.12,.03,.17)),-p[...,1],.01))),(-.35,-.02,-.12),(.35,1.25,1.05),.013,3,700); part('canard','yeux',lambda p:ell(sx(p),(.175,1.22,.64),(.034,.042,.036)),(-.25,1.14,.55),(.25,1.3,.72),.008,4,120)
def chat(p):
    q=sx(p); d=smin(ell(p,(0,.62,-.02),(.25,.26,.55)),ell(p,(0,.6,-.42),(.25,.27,.25)),.1); t=smin(ell(p,(0,1.02,.62),(.29,.25,.25)),ell(q,(.08,.94,.83),(.09,.07,.08)),.05); t=smin(t,Smax(cap(q,(.17,1.2,.58),(.22,1.38,.56),.09,.02),-ell(q,(.2,1.27,.65),(.045,.08,.04)),.015),.03); d=smin(d,cap(p,(0,.72,.35),(0,.92,.52),.17,.17),.08); d=smin(d,t,.05)
    for z in(.38,-.42): d=smin(d,chain(q,[(.13,.55,z),(.14,.28,z-.02),(.14,.08,z+.02)],[.12,.08,.075]),.05); d=smin(d,ell(q,(.14,.055,z+.07),(.085,.055,.12)),.03)
    return smin(d,chain(p,[(0,.7,-.62),(.02,.82,-.9),(.06,1.15,-1.0),(.03,1.4,-.88)],[.08,.07,.065,.04]),.05)-.006*bruit(p,16)
part('chat','corps',chat,(-.42,-.02,-1.2),(.42,1.55,1.05),.021,0,2600); part('chat','museau',lambda p:np.minimum(ell(sx(p),(.055,.93,.89),(.065,.05,.04)),ell(p,(0,.62,.42),(.15,.16,.16))),(-.25,.4,.2),(.25,1.05,.98),.013,1,400); part('chat','nez',lambda p:np.minimum(ell(p,(0,.985,.925),(.032,.024,.022)),ell(sx(p),(.2,1.27,.635),(.04,.075,.03))),(-.3,.94,.58),(.3,1.38,.97),.008,2,260); part('chat','yeux',lambda p:ell(sx(p),(.115,1.05,.835),(.042,.05,.035)),(-.2,.97,.78),(.2,1.13,.89),.008,4,160)
# ---------- pomme de pin (hauteur 1), ----------
def pin(p):
    d=ell(p,(0,.5,0),(.27,.44,.27)); G=np.pi*(3-5**.5); N=64; e=[]
    for i in range(N): t=(i+.5)/N; y=.08+.84*t; R=.36*np.sin(np.pi*(.16+.8*t))**.8; a=i*G; c=V(np.cos(a)*R,y,np.sin(a)*R); q=p-c; u=q[...,0]*np.cos(a)+q[...,2]*np.sin(a); w=-q[...,0]*np.sin(a)+q[...,2]*np.cos(a); z=q[...,1]-u*.35; e.append(ell(np.stack([u,z,w],-1),(0,0,0),(.115,.035,.085)))
    return np.minimum(d,np.minimum.reduce(e))*.85
part('pin','pomme',pin,(-.55,-.02,-.55),(.55,1.08,.55),.0165,0,3000,lambda v,n:np.repeat((.55+.5*ss(.2,.46,np.hypot(v[:,0],v[:,2])))[:,None],3,1))
json.dump(K.OUT,open('m3/sculpt3.json','w'))
