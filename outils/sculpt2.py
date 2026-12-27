# Décors sculptés : arbres, touffes, maison, grande maison, immeubles, camion de pompiers
import numpy as np, json, sculpt as K
from sculpt import boites,ell,cap,chain,smin,U,Smax,rbox,ss,part,sph,V,ln
K.OUT.clear(); part=part if __name__=='__main__' else (lambda *a,**k:None); boites=boites if __name__=='__main__' else (lambda *a,**k:None); rng=np.random.default_rng(4)
def bruit(p,f): q=p*f; return np.sin(q[...,0]+1.7*np.sin(q[...,1]*.9))*np.sin(q[...,1]*1.1+1.3*np.sin(q[...,2]))*np.sin(q[...,2]*.95+1.1*np.sin(q[...,0]*1.2))
def ombre(lo,hi): return lambda v,n:np.repeat((.62+.38*ss(lo,hi,v[:,1])*(.75+.25*n[:,1]))[:,None],3,1)
def mn(*d): return np.minimum.reduce(d)
# chêne : hauteur 3, houppier autour de y=2.1
BR=[((0,.9,0),(-.42,1.55,.1)),((0,1.0,0),(.45,1.6,-.05)),((0,1.1,0),(.05,1.9,.25)),((0,1.0,0),(0,1.8,-.35))]
def tronc(p):
    a=np.arctan2(p[...,2],p[...,0]); r=.02*np.sin(a*5)*ss(.6,.0,p[...,1]); d=chain(p,[(0,-.05,0),(.02,.35,0),(-.02,.9,0),(0,1.4,0)],[.21,.135,.115,.09])-r-.012*np.sin(a*7+p[...,1]*3)
    for x,y in BR: d=smin(d,cap(p,x,y,.075,.035),.06)
    for k in range(5): t=k*1.2566+.3; d=smin(d,cap(p,(np.cos(t)*.1,.08,np.sin(t)*.1),(np.cos(t)*.32,-.02,np.sin(t)*.32),.07,.03),.08)
    return d
HO=[(0,2.45,0,.55),(-.55,2.0,.12,.46),(.56,2.05,.0,.47),(.05,1.95,.42,.45),(0,2.0,-.42,.45),(-.33,2.4,.25,.4),(.36,2.45,.18,.4),(-.2,2.75,-.05,.36),(.25,2.72,-.15,.34)]
def houppe(p):
    d=np.full(p.shape[:-1],9.)
    for x,y,z,r in HO: d=smin(d,sph(p,(x,y,z),r),.1)
    return (d-.045*bruit(p,9)-.022*bruit(p,19))*.8
part('chene','tronc',tronc,(-.6,-.02,-.6),(.65,2,.5),.022,0,700,ombre(-.3,1.2)); part('chene','houppe',houppe,(-1.2,1.35,-1.05),(1.2,3.25,1.05),.036,1,2400,ombre(1.35,2.9))
def touffe(p): return (sph(p,(0,0,0),.86)-.1*bruit(p,6.5)-.05*bruit(p,14))*.75
part('touffe','touffe',touffe,(-1.15,)*3,(1.15,)*3,.05,1,900,ombre(-1.1,.8))
# sapin : hauteur 4.2
def sapin(p):
    r=np.hypot(p[...,0],p[...,2]); a=np.arctan2(p[...,2],p[...,0]); d=np.full(r.shape,9.)
    for i in range(6):
        y0=.85+i*.56; R=1.12-i*.165; n=9-i//2; f=np.abs(np.sin(a*n/2+i*1.1)); Rr=R*(.8+.24*f); t=np.clip((p[...,1]-y0)/.95,-1,1); prof=Rr*(1-np.clip(t,0,1))**1.12+.015; bas=y0-.16*(r/R)**2*(f*.7+.3)-p[...,1]; d=smin(d,Smax((r-prof)*.62,bas*.8,.05),.03)
    return (d-.022*bruit(p,13))*.8
part('sapin','tronc',lambda p:chain(p,[(0,-.05,0),(.02,.6,0),(0,1.6,0)],[.2,.14,.1])-.012*np.sin(np.arctan2(p[...,2],p[...,0])*7),(-.3,-.02,-.3),(.3,1.6,.3),.022,0,260,ombre(-.3,.9)); part('sapin','houppe',sapin,(-1.3,.4,-1.3),(1.3,4.75,1.3),.038,1,2600,ombre(.4,3.2))
# ---------- bâtiments. zones : 0 mur, 1 toit, 2 cadres blancs, 3 bois, 4 vitres, 5 volets, 6 pierre, 7 plantes ----------
def fen(x,y,w,h): return (x,y,w,h)
def cadres(F,z,e): # montants, croisillon et appui de chaque fenêtre
    L=[]
    for x,y,w,h in F: L+=[((x+s*(w/2+e/2),y,z),(e/2,h/2+e,e)) for s in(-1,1)]+[((x,y+s*(h/2+e/2),z),(w/2,e/2,e)) for s in(-1,1)]+[((x,y,z+.1*e),(e*.3,h/2,e*.6)),((x,y,z+.1*e),(w/2,e*.3,e*.6)),((x,y-h/2-e*1.35,z+e*.7),(w/2+e*2,e*.4,e*1.7))]
    return L
def porte_(px,pw,ph,z,e): return [((px,ph/2,z),(pw/2,ph/2,e*.6))]+[((px+s*pw*.23,ph*y,z+e*.7),(pw*.15,ph*hh,e*.3)) for s in(-1,1) for y,hh in((.27,.17),(.7,.2))]
def tour(px,pw,ph,z,e): return [((px+s*(pw/2+e*.7),ph/2,z),(e*.7,ph/2,e*1.2)) for s in(-1,1)]+[((px,ph+e*.7,z),(pw/2+e*1.4,e*.7,e*1.2))]
def toit(p,larg,haut,y0,prof,ep=.05,pas=.13): # deux pans, tuiles rondes
    x,y,z=np.abs(p[...,0]),p[...,1]-y0,p[...,2]; n=np.hypot(larg,haut); s=(x*larg+(haut-y)*haut)/n; dn=(x*haut-(haut-y)*larg)/n
    rang=np.mod(s,pas*1.25)/(pas*1.25); t=ep*.55*rang+.28*pas*np.abs(np.sin(z*np.pi/pas+np.floor(s/(pas*1.25))*np.pi/2))*.42
    return Smax(Smax(np.abs(dn-0)-ep-np.where(dn>0,t,0),np.abs(z)-prof,.03),s-n*1.04,.03)*.75
def pignon(p,larg,haut,y0,ep): x,y=np.abs(p[...,0]),p[...,1]-y0; return Smax((x*haut-(haut-y)*larg)/np.hypot(larg,haut),-y-.1,.01)
def maison(nom,w,h,d,zc,la,ht,F,porte,h1,fine,tri,vit,volets=True,chem=(.45,.35),e=.035):
    zf=zc+d/2; B=((-la-.15,-.02,zc-d/2-.3),(la+.15,h+ht+.35,zf+.45)); px,pw,ph=porte
    mur=lambda p:mn(rbox(p,(0,h/2,zc),(w/2,h/2,d/2),.03),np.maximum(pignon(p,la-.06,ht-.02,h,0),np.abs(p[...,2]-zc)-d/2))
    part(nom,'mur',mur,*B,h1,0,tri[0]); part(nom,'toit',lambda p:toit(p-V(0,0,zc),la,ht,h,d/2+.12,ep=.045*la/1.2),*B,h1,1,tri[1])
    boites(nom,'cadres',2,cadres(F,zf,e)+tour(px,pw,ph,zf,e)); boites(nom,'porte',3,porte_(px,pw,ph,zf,e))
    part(nom,'pierre',lambda p:mn(rbox(p,(px,.03,zf+.14),(pw*.75,.05,.16),.02),rbox(p,(0,.05,zc),(w/2+.03,.07,d/2+.03),.02),mn(rbox(p,(la*chem[0],h+ht*.85,zc-.1),(.11*la,ht*chem[1],.1*la),.015),rbox(p,(la*chem[0],h+ht*.85+ht*chem[1],zc-.1),(.135*la,.035*la,.125*la),.015))),*B,h1,6,500)
    if volets: boites(nom,'volets',5,[q for x,y,w_,h_ in F for s in(-1,1) for q in [((x+s*(w_*.75+e*1.6),y,zf+.012),(w_*.21,h_/2+e*.5,.018))]+[((x+s*(w_*.75+e*1.6),y-h_/2+(i+.5)*h_/7,zf+.036),(w_*.17,h_*.045,.01)) for i in range(7)]])
    if volets: part(nom,'plantes',lambda p:mn(*[ell(p,(x,y-hh/2+.03,zf+.09),(ww*.5,.055,.06))-.02*bruit(p,40) for x,y,ww,hh in F[:4]]),*B,fine*1.2,7,500)
    boites(nom+'_v','vitres',4,[((x,y,zf+.004),(w_/2,h_/2,.012)) for x,y,w_,h_ in F])
maison('maison',1.9,1.4,1.0,0,1.25,.95,[(-.62,.82,.36,.42),(.62,.82,.36,.42)],(0,.42,.82),.02,.0125,(500,1700,900,500),0)
maison('grande',4.4,3.7,1.6,-.7,2.7,1.6,[(-1.25,1.2,.76,.82),(1.25,1.2,.76,.82),(-1.25,2.75,.76,.82),(1.25,2.75,.76,.82),(0,2.75,.76,.82)],(0,.8,1.35),.04,.024,(700,2600,1300,900),0,e=.055)
def immeuble(nom,w,h,etages,vitrine): # façade seule : largeur w, hauteur h, profondeur .9
    zf=.45; F=[(x,y,.36,.46) for y in [1.32+i*.78 for i in range(etages)] for x in(-w*.31,0,w*.31)]; R=[(w*.17,.5,w*.5,.56)] if vitrine else [(w*.05,.52,.3,.4),(w*.32,.52,.3,.4)]; F+=R; px=-w*.27; B=((-w/2-.2,-.02,-.6),(w/2+.2,h+.3,.85))
    part(nom,'mur',lambda p:rbox(p,(0,h/2,0),(w/2,h/2,.45),.03),*B,.024,0,500)
    part(nom,'toit',lambda p:mn(rbox(p,(0,h+.05,0),(w/2+.09,.055,.54),.03),rbox(p,(0,h-.08,.0),(w/2+.05,.03,.5),.015),rbox(p,(0,.93,0),(w/2+.035,.03,.485),.012),rbox(p,(w*.3,h+.17,-.1),(.13,.12,.13),.03)),*B,.02,1,700)
    boites(nom,'cadres',2,cadres(F,zf,.03)+tour(px,.4,.8,zf,.03)); boites(nom,'porte',3,porte_(px,.4,.8,zf,.035))
    part(nom,'store',lambda p:Smax(Smax(np.abs((p[...,1]-.93)+(p[...,2]-zf)*.62)-.02,np.abs(p[...,0]-w*.17)-w*.29,.01),Smax(p[...,2]-zf-.3-.025*np.cos(p[...,0]*32),zf-p[...,2],.01),.01),*B,.016,5,500) if vitrine else boites(nom,'bandeau',6,[((0,.93+.78*i,zf),(w/2+.02,.018,.03)) for i in range(1,etages)])
    part(nom,'jardinieres',lambda p:mn(*[ell(p,(x,y-.23,zf+.09),(.2,.055,.05))-.018*bruit(p,45) for x,y,_,_ in F[:3]]),*B,.016,7,500)
    boites(nom+'_v','vitres',4,[((x,y,zf+.004),(w_/2,h_/2,.012)) for x,y,w_,h_ in F])
immeuble('immeuble1',2,2.5,2,True); immeuble('immeuble2',2,3.3,3,False)
# ---------- camion de pompiers : 0 rouge, 1 blanc, 2 métal, 3 vitres, 4 gyrophare, 5 noir, 6 jaune ----------
B=((-1.65,.1,-.8),(2.5,1.75,.8)); az=lambda p:np.abs(p[...,2])
def passages(p,d):
    for wx in(-1,.1,1.7): r=np.hypot(p[...,0]-wx,p[...,1]-.36); d=smin(d,Smax(r-.46,np.abs(az(p)-.55)-.09,.04),.02); d=Smax(d,-Smax(r-.4,.3-az(p),.02),.02)
    return d
def cab(p): x,y=p[...,0],p[...,1]; av=x-(2.33-.16*ss(.95,1.5,y)-.05*(az(p)/.6)**2); return Smax(Smax(av,1.2-x,.1),Smax(Smax(y-1.55,.32-y,.12),az(p)-.6+.05*ss(1.1,1.5,y),.1),.1)
VI=lambda p:mn(Smax(Smax(np.abs(p[...,1]-1.2)-.17,np.abs(p[...,0]-1.88)-.2,.05),.3-az(p),.01),Smax(Smax(np.abs(p[...,1]-1.2)-.18,az(p)-.47,.05),1.8-p[...,0],.01))
part('camion','caisse',lambda p:passages(p,np.maximum(mn(rbox(p,(-.22,.86,0),(1.34,.5,.6),.07),cab(p)),-np.maximum(VI(p),-(cab(p)+.03)))),*B,.028,0,3000)
part('camion','vitres',lambda p:np.maximum(cab(p)+.022,VI(p)),*B,.022,3,600)
part('camion','volets',lambda p:np.maximum(mn(*[rbox(p*V(1,1,1),(x,.98,s*.6),(.33,.26,.025),.02) for x in(-1.1,-.36,.38) for s in(-1,1)]),-(np.abs(np.mod(p[...,1],.075)-.0375)-.008+np.maximum(0,.615-az(p))*9)),*B,.018,2,1500)
part('camion','bande',lambda p:mn(rbox(p,(-.22,.62,0),(1.35,.035,.612),.01),rbox(p,(1.75,.62,0),(.4,.035,.612),.01)),*B,.02,1,300)
part('camion','parechoc',lambda p:mn(rbox(p,(2.27,.4,0),(.11,.09,.58),.04),rbox(p,(-1.58,.4,0),(.06,.08,.58),.03),rbox(p,(1.75,1.57,0),(.13,.04,.4),.02)),*B,.022,2,500)
part('camion','gyro',lambda p:mn(ell(p,(1.75,1.65,.24),(.1,.075,.13)),ell(p,(1.75,1.65,-.24),(.1,.075,.13))),*B,.018,4,300)
part('camion','phares',lambda p:mn(*[ell(p,(2.3,.66,s*.42),(.05,.075,.09)) for s in(-1,1)]),*B,.016,6,240)
if __name__=="__main__": json.dump(K.OUT,open('m3/sculpt2.json','w'))
