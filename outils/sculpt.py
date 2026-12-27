# Sculpte les personnages et la voiture en surfaces continues (champs de distance), puis les confie à sculpt.mjs qui en fait des GLB légers.
import numpy as np, json, sys
from skimage.measure import marching_cubes
def ln(p): return np.sqrt((p*p).sum(-1))
def V(*a): return np.array(a,float)
def ell(p,c,r): q=(p-V(*c))/V(*r); k0=ln(q); k1=ln(q/V(*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def sph(p,c,r): return ln(p-V(*c))-r
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a,b=V(*a),V(*b); ba=b-a; h=np.clip(((p-a)@ba)/(ba@ba),0,1); return ln(p-a-h[...,None]*ba)-(ra+(rb-ra)*h)
def chain(p,P,R): return U(*[cap(p,P[i],P[i+1],R[i],R[i+1]) for i in range(len(P)-1)],k=.012)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def U(*d,k=.03):
    r=d[0]
    for x in d[1:]: r=smin(r,x,k)
    return r
def Smax(a,b,k): return -smin(-a,-b,k)
def rbox(p,c,h,r): q=np.abs(p-V(*c))-(V(*h)-r); return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=f(P); assert (D<0).any(),'vide'
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+V(*lo); e=h*.7; n=np.stack([f(v+V(*d))-f(v-V(*d)) for d in np.eye(3)*e],-1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); return v,n,t[:,::-1] if False else t
OUT={}
def boites(obj,name,zone,L):
    v=[];n=[];t=[]
    for c,h in L:
        for a in range(3):
            for s in(-1,1):
                b,d=(a+1)%3,(a+2)%3; k=len(v); N=[0,0,0]; N[a]=s
                for x,y in((-1,-1),(1,-1),(1,1),(-1,1)): q=list(c); q[a]+=s*h[a]; q[b]+=x*h[b]; q[d]+=y*h[d]; v.append(q); n.append(N)
                t+=[k,k+1,k+2,k,k+2,k+3] if s>0 else [k,k+2,k+1,k,k+3,k+2]
    OUT.setdefault(obj,[]).append(dict(name=name,zone=zone,tri=len(t)//3,v=np.array(v,float).ravel().tolist(),n=np.array(n,float).ravel().tolist(),t=t,c=None,j=None))
IMPORT=__name__!='__main__'
def part(obj,name,f,lo,hi,h,zone,tri,col=None,w=None):
    if IMPORT and globals().get('CHUT',1): return
    v,n,t=mesh(f,lo,hi,h); a=v[t]; vol=np.einsum('ij,ij->i',a[:,0],np.cross(a[:,1],a[:,2])).sum()
    if vol<0: t=t[:,::-1]
    OUT.setdefault(obj,[]).append(dict(name=name,zone=zone,tri=tri,v=v.round(5).ravel().tolist(),n=n.round(4).ravel().tolist(),t=t.ravel().tolist(),c=None if col is None else col(v,n).round(3).ravel().tolist(),j=None if w is None else [x.tolist() for x in w(v)])); print(obj,name,len(v),len(t))
sx=lambda p:np.concatenate([np.abs(p[...,:1]),p[...,1:]],-1)
def rot(p,c,ax,a): c=V(*c); q=p-c; i,j=[(1,2),(2,0),(0,1)][ax]; s,k=np.sin(a),np.cos(a); r=q.copy(); r[...,i]=k*q[...,i]+s*q[...,j]; r[...,j]=-s*q[...,i]+k*q[...,j]; return r+c
# ---------- tête ----------
def tete(p):
    q=sx(p); d=ell(p,(0,.02,-.01),(.49,.475,.465)); d=smin(d,ell(q,(.2,-.2,.17),(.25,.21,.25)),.12); d=smin(d,ell(p,(0,-.33,.2),(.17,.13,.17)),.12); d=smin(d,ell(p,(0,-.085,.475),(.052,.042,.045)),.035)
    o=ell(q,(.5,-.04,-.01),(.075,.115,.075)); o=Smax(o,-ell(q,(.555,-.035,.035),(.035,.065,.045)),.02); return smin(d,o,.03)
def rougeur(v,n):
    c=np.ones((len(v),3)); q=np.c_[np.abs(v[:,0]),v[:,1:]]
    for ctr,r,f in [((.29,-.15,.36),.15,1),((0,-.085,.52),.07,.45),((.54,-.03,.04),.09,.6)]: k=np.exp(-(np.linalg.norm((q-V(*ctr))/V(1.15,.85,1),axis=1)/r)**2*1.6)*f; c*=1-k[:,None]*V(.0,.36,.34)
    b=ss(-.25,-.5,v[:,1])*.12; return c*(1-b[:,None])
part('personnage','tete',tete,(-.62,-.56,-.55),(.62,.56,.6),.017,0,1500,rougeur)
# ---------- cheveux ----------
def meches(p,f,a,cx=0): th=np.arctan2(p[...,0]-cx,p[...,2]+.05); return a*np.sin(th*f+p[...,1]*4)*np.clip(1.15-np.abs(p[...,1])*0,0,1)
def ligne(p,av,cote,arr): # hauteur du bord des cheveux selon l'angle
    th=np.abs(np.arctan2(p[...,0],p[...,2])); return np.interp(th,[0,.5,.95,1.35,1.7,2.4,3.15],[av+.03,av,av-.04,cote,cote-.02,arr,arr])
def court(p):
    d=ell(p,(0,.055,-.03),(.545,.53,.52))+meches(p,22,.007); d=Smax(d,-(p[...,1]-ligne(p,.235,-.02,-.3))*.8,.05); d=Smax(d,-tete(p)-.03,.01)
    for a,b,r0,r1 in [((-.02,.47,.2),(-.27,.265,.43),.12,.045),((.08,.47,.2),(.05,.25,.49),.12,.045),((.16,.45,.18),(.3,.255,.39),.12,.045),((-.12,.5,.1),(-.12,.26,.485),.12,.045),((.0,.52,-.05),(.17,.68,.08),.12,.03)]: d=smin(d,cap(p,a,b,r0,r1),.035)
    return d
def long(p):
    d=ell(p,(0,.055,-.03),(.55,.53,.525))+meches(p,18,.008); d=Smax(d,-(p[...,1]-ligne(p,.25,-.1,-.4))*.8,.05); d=Smax(d,-tete(p)-.03,.01)
    v=.02*np.sin(p[...,1]*13)*ss(0,-.4,p[...,1]); q=p.copy(); q[...,0]=np.abs(q[...,0])-v
    dos=ell(q,(0,-.17,-.26),(.5,.52,.25))+.009*np.sin(q[...,0]*42+p[...,1]*3); dos=Smax(dos,-tete(p)-.02,.02); d=smin(d,dos,.06); d=smin(d,chain(q,[(.47,.2,.05),(.545,-.12,.06),(.53,-.42,.1),(.46,-.63,.15)],[.09,.115,.105,.035])+.006*np.sin(np.arctan2(q[...,0]-.53,q[...,2]-.08)*7+p[...,1]*5),.05)
    for a,b,r0,r1 in [((.1,.49,.15),(-.3,.27,.42),.13,.05),((.12,.5,.15),(-.08,.265,.485),.13,.05),((.12,.49,.15),(.32,.25,.4),.13,.05),((.08,.5,.2),(.14,.275,.475),.11,.04)]: d=smin(d,cap(p,a,b,r0,r1),.035)
    return d
def boucle(p):
    d=ell(p,(0,.09,-.05),(.55,.53,.53)); d=Smax(d,-(p[...,1]-ligne(p,.25,.0,-.25))*.8,.06); d=Smax(d,-tete(p)-.03,.01); q=p*19; b=(np.sin(q[...,0]+np.sin(q[...,1]))*np.sin(q[...,1]+1.3*np.sin(q[...,2]))*np.sin(q[...,2]+.7)); return d-.02*b-.012
part('personnage','court',court,(-.62,-.5,-.62),(.62,.76,.62),.017,0,1900); part('personnage','long',long,(-.74,-.76,-.62),(.74,.68,.64),.018,0,2600); part('personnage','boucle',boucle,(-.66,-.5,-.66),(.66,.72,.62),.018,0,2600)
def couettes(p):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=ell(p,(0,.055,-.03),(.545,.53,.52))+meches(p,18,.006); d=Smax(d,-(p[...,1]-ligne(p,.25,-.04,-.32))*.8,.05); d=Smax(d,-tete(p)-.03,.01)
    for a,b,r0,r1 in [((.1,.49,.15),(-.3,.27,.42),.13,.05),((.12,.5,.15),(-.08,.265,.485),.13,.05),((.12,.49,.15),(.32,.25,.4),.13,.05)]: d=smin(d,cap(p,a,b,r0,r1),.035)
    return np.minimum(d,chain(q,[(.56,.24,-.12),(.72,.12,-.1),(.74,-.16,-.06),(.66,-.38,-.0)],[.06,.15,.13,.03])+.008*np.sin(np.arctan2(q[...,0]-.7,q[...,2]+.08)*7+p[...,1]*6))
part('personnage','couettes',couettes,(-.92,-.5,-.62),(.92,.68,.62),.019,0,2600)
def ondule(p):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); on=.035*np.sin(p[...,1]*11+q[...,0]*2)*ss(.1,-.35,p[...,1]); q[...,0]-=on
    d=ell(p,(0,.07,-.04),(.57,.55,.545))+meches(p,20,.008); d=Smax(d,-(p[...,1]-ligne(p,.36,-.1,-.5))*.8,.05); d=Smax(d,-tete(p)-.03,.01)
    dos=ell(q,(0,-.3,-.2),(.6,.66,.31))+.012*np.sin(q[...,0]*30+p[...,1]*5); dos=Smax(dos,-tete(p)-.02,.02); dos=Smax(dos,(p[...,2]-.12)*.9,.05); d=smin(d,dos,.07)
    d=smin(d,chain(q,[(.3,.45,.14),(.5,.2,.2),(.59,-.15,.16),(.62,-.5,.16),(.56,-.85,.17)],[.13,.13,.14,.13,.03])+.008*np.sin(np.arctan2(q[...,0]-.58,q[...,2]-.12)*7+p[...,1]*6),.05)
    for a,b,r0,r1 in [((.04,.55,.12),(-.38,.33,.32),.11,.07),((.04,.55,.12),(.36,.33,.33),.11,.07)]: d=smin(d,cap(p,a,b,r0,r1),.04)
    return d
part('personnage','ondule',ondule,(-.84,-1.0,-.62),(.84,.72,.62),.02,0,3000)
def chignon(p):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=ell(p,(0,.055,-.03),(.545,.53,.52))+meches(p,24,.007); d=Smax(d,-(p[...,1]-ligne(p,.27,-.02,-.3))*.8,.05); d=Smax(d,-tete(p)-.03,.01)
    b=p-V(0,.62,-.12); a=np.arctan2(b[...,1],b[...,0]); bu=ell(p,(0,.62,-.12),(.25,.2,.22))+.012*np.sin(a*5+ln(b)*26); d=smin(d,bu,.03)
    for a,b,r0,r1 in [((.05,.5,.17),(-.3,.29,.4),.12,.05),((-.02,.5,.17),(-.05,.29,.48),.12,.05),((.02,.5,.17),(.25,.29,.43),.12,.05)]: d=smin(d,cap(p,a,b,r0,r1),.035)
    return d
part('personnage','chignon',chignon,(-.62,-.5,-.62),(.62,.88,.62),.018,0,2600)
part('personnage','meches',lambda p:chain(np.concatenate([np.abs(p[...,:1]),p[...,1:]],-1),[(.44,.22,.27),(.505,.02,.24),(.5,-.2,.22),(.46,-.36,.2)],[.03,.05,.04,.012]),(-.6,-.42,.1),(.6,.32,.36),.012,0,500)
def degage(p):
    d=ell(p,(0,.045,-.035),(.522,.525,.505))+meches(p,26,.005); d=Smax(d,-(p[...,1]-ligne(p,.33,.0,-.27))*.8,.03); d=Smax(d,-tete(p)-.02,.008)
    for i,x in enumerate((-.24,-.12,0,.12,.24)): d=smin(d,cap(p,(x*.9,.46,.12),(x*1.1+.04,.52+.03*(i%2),.33-.25*x*x),.085,.03),.03)
    return d
part('personnage','degage',degage,(-.6,-.46,-.6),(.6,.72,.6),.016,0,2000)
# ---------- corps ----------
def corps(nom,H):
    S,E,W=V(*H['ep']),V(*H['co']),V(*H['po']); hy,gy=H['ha'],H['ge']; lx=H['lx']
    prof=lambda y:np.interp(y,*H['prof'])
    def tronc(p,o=0): d=(np.sqrt(p[...,0]**2+(p[...,2]/H['pl'])**2+1e-9)-prof(p[...,1])-o)*.82; return Smax(d,np.maximum(H['bas']-p[...,1],p[...,1]-H['hautc'])-o*.5,.05)
    manche=lambda q:chain(q,[S,E,W],H['rm'])
    def haut(p): return tronc(p)
    def bras_(p): q=sx(p); return manche(q)
    def lis(p,poignet=False): # bords côtes : bas, poignets, col
        q=sx(p); u=(W-E)/np.linalg.norm(W-E); b=Smax(tronc(p,.014),np.abs(p[...,1]-H['bas']-.045)-.04,.012); m=cap(q,W-u*.045,W-u*.0,H['rm'][2]+.012); y=p[...,1]-H['hautc']+.005; r=np.sqrt(p[...,0]**2+(p[...,2])**2); c=np.sqrt((r-.135)**2+(y-.02*0)**2)-.034; return m if poignet else np.minimum(b,c)
    def peau(p):
        q=sx(p); h=W+V(.012,-.062,.012); d=ell(q,h,(.05,.075,.066)); 
        for i,z in enumerate((-.043,-.014,.016,.044)): d=smin(d,cap(q,h+V(.002,-.03,z*.9),h+V(-.012,-.112+abs(i-1.4)*.012,z*1.15+.012),.023,.019),.014)
        d=smin(d,cap(q,h+V(-.01,.012,.05),h+V(-.034,-.05,.092),.026,.021),.018); return np.minimum(d,cap(p,(0,H['hautc']-.12,-.01),(0,H['hautc']+.12,0),.105))
    J=[V(lx,hy-.03,0),V(lx+.012,gy,.012),V(lx+.012,.115,0)]
    def bas(p): q=sx(p); return smin(ell(p,(0,hy+.02,0),(H['bs'],.14,H['bs']*H.get('bz',.84))),chain(q,J,H['rj']),.045)
    def ourl(p): q=sx(p); return cap(q,J[2]+V(0,.035,0),J[2]+V(0,-.005,0),H['rj'][2]+.012)
    fx=lx+.014
    def pied(p): q=sx(p); d=smin(ell(q,(fx,.075,.095),(.094,.072,.125)),ell(q,(fx,.095,-.01),(.088,.09,.1)),.05); return Smax(d,.028-p[...,1],.01)
    def semelle(p): q=sx(p); r=np.hypot(q[...,0]-fx,(q[...,2]-np.clip(q[...,2],-.02,.12)))-.1; return Smax(r,np.abs(p[...,1]-.026)-.024,.014)
    def lacet(p): q=sx(p); return np.minimum.reduce([cap(q,(fx-.045,.128-i*.018,.085+i*.036),(fx+.045,.128-i*.018,.085+i*.036),.011) for i in range(3)])
    def bras(v,genre=0): # poids : torse, épaule, coude (g puis d)
        q=np.c_[np.abs(v[:,0]),v[:,1:]]; u=(E-S)/np.linalg.norm(E-S); a=np.where(q[:,0]<.19,0,ss(-.13,-.03,(q-S)@u)); a=[a,np.ones(len(v)),(q[:,0]>.25).astype(float)][genre]; k=ss(-.05,.05,(q-E)@((W-E)/np.linalg.norm(W-E))); s=v[:,0]>0; b=np.where(s,3,1); return np.c_[np.zeros(len(v)),b,b+1,np.zeros(len(v))].astype(int),np.c_[1-a,a*(1-k),a*k,np.zeros(len(v))]
    def jam(v):
        y=v[:,1]; a=ss(hy+.07,hy-.09,y)*ss(-.0,.05,np.abs(v[:,0])+np.maximum(0,hy-.1-y)*3); k=ss(gy+.05,gy-.05,y); s=v[:,0]>0; b=np.where(s,7,5); return np.c_[np.zeros(len(v)),b,b+1,np.zeros(len(v))].astype(int),np.c_[1-a,a*(1-k),a*k,np.zeros(len(v))]
    if H.get('tee'):
        Q=S+(E-S)*.82; X=W[0]+.16; T=H['hautc']+.14; ra=H['rm']; lib=lambda v:(np.zeros((len(v),4),int),np.tile([1.,0,0,0],(len(v),1)))
        part(nom,'haut',haut,(-X,H['bas']-.08,-.36),(X,T,.36),.014,1,1000,None,lib); part(nom,'manches',lambda p:Smax(chain(sx(p),[S,Q],[ra[0]+.004,ra[1]+.03]),(sx(p)-Q)@((E-S)/np.linalg.norm(E-S)),.015),(-X,.7,-.25),(X,T,.25),.012,1,600,None,bras)
        def bord(p): q=sx(p); u=(Q-S)/np.linalg.norm(Q-S); d=q-Q; h=d@u; rr=ln(d-h[...,None]*u); return np.sqrt((rr-ra[1]-.022)**2+np.maximum(np.abs(h)-.014,0)**2)-.013
        def col(p): r=np.sqrt(p[...,0]**2+p[...,2]**2); return np.sqrt((r-.135)**2+(p[...,1]-H['hautc']+.0)**2)-.028
        part(nom,'lisere',bord,(-X,.7,-.25),(X,T,.25),.009,2,500,None,bras); part(nom,'col',col,(-.25,H['hautc']-.1,-.25),(.25,H['hautc']+.1,.25),.011,2,300,None,lib)
        part(nom,'bras',lambda p:chain(sx(p),[S,E,W],[.085,.074,.06]),(-X,.5,-.25),(X,T,.25),.011,0,700,None,lambda v:bras(v,0))
    X=W[0]+.16; T=H['hautc']+.14; 
    if not H.get('tee'):
        part(nom,'haut',haut,(-X,H['bas']-.08,-.36),(X,T,.36),.015,1,800,None,lambda v:(np.zeros((len(v),4),int),np.tile([1.,0,0,0],(len(v),1)))); part(nom,'manches',bras_,(-X,H['bas']-.0,-.2),(X,T,.2),.013,1,900,None,bras); part(nom,'lisere',lis,(-X,H['bas']-.08,-.4),(X,T,.4),.012,2,600,None,lambda v:(np.zeros((len(v),4),int),np.tile([1.,0,0,0],(len(v),1)))); part(nom,'poignets',lambda p:lis(p,True),(-X,.4,-.2),(X,1,.25),.012,2,300,None,lambda v:bras(v,1)); 
    part(nom,'peau',peau,(-X,.35,-.2),(X,T+.05,.24),.0095,0,1500,None,lambda v:bras(v,2))
    part(nom,'bas',bas,(-.36,.04,-.3),(.36,hy+.22,.3),.014,3,900,None,jam); part(nom,'ourlet',ourl,(-.34,.02,-.2),(.34,.25,.2),.013,4,260,None,jam); part(nom,'pied',pied,(-.32,0,-.18),(.32,.22,.26),.011,5,520,None,jam); part(nom,'semelle',semelle,(-.32,-.02,-.18),(.32,.08,.27),.009,6,420,None,jam); part(nom,'lacets',lacet,(-.3,.05,.03),(.3,.17,.2),.007,6,300,None,jam)
corps('enfant',dict(ep=(.235,1.09,0),co=(.335,.885,.0),po=(.385,.7,.035),ha=.55,ge=.31,lx=.135,prof=([.4,.52,.7,.9,1.05,1.15,1.22,1.27],[.295,.3,.298,.275,.25,.205,.14,.1]),pl=.82,bas=.52,hautc=1.2,rm=[.112,.1,.084],bs=.27,rj=[.135,.12,.116]))
corps('adulte',dict(ep=(.265,1.08,0),co=(.345,.865,-.005),po=(.39,.67,.035),ha=.62,ge=.36,lx=.115,prof=([.5,.6,.74,.9,1.03,1.11,1.18,1.24],[.25,.255,.245,.27,.285,.24,.15,.1]),pl=.7,bas=.58,hautc=1.17,rm=[.098,.08,.068],bs=.222,bz=.7,rj=[.112,.1,.092]))
corps('tee',dict(ep=(.255,1.08,0),co=(.345,.865,-.005),po=(.39,.67,.035),ha=.62,ge=.36,lx=.115,prof=([.5,.6,.74,.9,1.03,1.11,1.18,1.24],[.25,.255,.248,.268,.28,.235,.15,.1]),pl=.72,bas=.56,hautc=1.17,rm=[.104,.092,.068],bs=.222,bz=.7,rj=[.112,.1,.092],tee=1))
# ---------- voiture (longueur 2 selon x, avant vers +x) ----------
def caisse(p):
    q=p.copy(); q[...,2]=np.abs(q[...,2]); x,y,z=p[...,0],p[...,1],q[...,2]; larg=.43-.05*np.abs(x)**3-.05*ss(.42,.62,y); top=np.interp(x,[-1.02,-.85,-.5,.3,.62,.95,1.02],[.5,.6,.625,.6,.56,.47,.4]); d=np.maximum.reduce([np.zeros_like(x)-9]); bx=np.abs(x)-1; d=Smax(Smax(z-larg,y-top,.13),Smax(bx,.17-y,.06),.12)
    for wx in (-.6,.62): r=np.hypot(x-wx,y-.2); d=smin(d,Smax(r-.27,np.abs(z-.37)-.075,.04),.03); d=Smax(d,-Smax(r-.215,.24-z,.02),.02)
    return d*.8
def cabine(p,o=0):
    x,y,z=p[...,0],p[...,1],np.abs(p[...,2]); k=np.clip((y-.55)/.42,0,1); return Smax(Smax(z-(.375-.1*k)-o,y-.97-o*.4,.12),Smax(x-(.36-.36*k**1.1)-o,-(x+.78-.24*k**1.3)-o,.12),.12)*.8
def carross(p): # caisse + toit + montants
    x,y,z=p[...,0],p[...,1],np.abs(p[...,2]); k=np.clip((y-.55)/.42,0,1); h=np.maximum(.615-y,y-.885)
    cote=Smax(Smax(x-(.36-.36*k**1.1)+.075,-(x+.78-.24*k**1.3)+.085,.04),h,.04); cote=Smax(cote,.032-np.abs(x+.17),.02); fr=Smax(z-(.375-.1*k)+.062,h,.04)
    return smin(caisse(p),Smax(Smax(cabine(p,.012),-cote*.8,.008),-fr*.8,.008),.02)
B=((-1.12,.05,-.52),(1.12,1.05,.52))
part('voiture','carrosserie',carross,*B,.022,0,2600); part('voiture','vitres',lambda p:Smax(cabine(p),.5-p[...,1],.01),*B,.024,1,700)
def chrome(p): q=sx(p*V(1,1,1)); z=np.abs(p[...,2]); a=[]; 
def parechoc(p):
    x,y,z=np.abs(p[...,0]),p[...,1],np.abs(p[...,2]); xx=1.0-.1*(z/.4)**2; return Smax(np.hypot(x-xx,(y-.25))-.055,z-.37,.03)
part('voiture','parechocs',parechoc,*B,.018,2,500)
def phares(p): q=p.copy(); q[...,2]=np.abs(q[...,2]); return ell(q,(.945,.42,.27),(.07,.075,.085))
part('voiture','phares',phares,(.8,.3,-.42),(1.1,.55,.42),.012,3,300)
def feux(p): q=p.copy(); q[...,2]=np.abs(q[...,2]); return rbox(q,(-.965,.44,.29),(.05,.055,.07),.035)
part('voiture','feux',feux,(-1.1,.3,-.42),(-.85,.55,.42),.012,4,300)
def poignee(p): q=p.copy(); q[...,2]=np.abs(q[...,2]); return np.minimum(cap(q,(-.3,.52,.425),(-.2,.52,.427),.016),np.minimum(cap(q,(.12,.52,.425),(.02,.52,.427),.016)*0+cap(q,(.02,.52,.427),(.1,.52,.425),.016),ell(q,(.36,.63,.45),(.035,.045,.06))))
part('voiture','details',poignee,(-.4,.45,-.55),(.5,.72,.55),.01,2,500)
def pneu(p): r=np.hypot(p[...,0],p[...,1]); return np.hypot(np.maximum(np.abs(r-.145)-.02,0),np.maximum(np.abs(p[...,2])-.045,0))-.03
def jante(p): r=np.hypot(p[...,0],p[...,1]); a=np.arctan2(p[...,1],p[...,0]); d=Smax(r-.125,np.abs(p[...,2])-.052,.02); t=Smax(np.abs(r-.078)-.026,np.cos(a*5)*-.05*1+.012,.01); return Smax(d,-Smax(t,.03-np.abs(p[...,2]),.01),.01)
part('roue','pneu',pneu,(-.23,-.23,-.12),(.23,.23,.12),.011,5,500); part('roue','jante',jante,(-.16,-.16,-.08),(.16,.16,.08),.008,2,600)
OUT['_os']={'enfant':dict(ep=(.235,1.09,0),co=(.335,.885,0),ha=(.135,.52,0),ge=(.147,.31,.012)),'adulte':dict(ep=(.265,1.08,0),co=(.345,.865,-.005),ha=(.115,.59,0),ge=(.127,.36,.012))}
if __name__=="__main__": json.dump(OUT,open('m3/sculpt.json','w'))

CHUT=0
