import numpy as np, json
from sk import *
from svgpathtools import parse_path
CAP={
'A':["M40 0 L6 100","M40 0 L74 100","M18 63 L62 63"],
'B':["M12 0 L12 100","M12 0 L34 0 C68 0 68 48 34 48 L12 48","M12 48 L38 48 C76 48 76 100 38 100 L12 100"],
'C':["M72 20 C56 -10 8 -8 8 50 C8 108 56 110 72 80"],
'D':["M12 0 L12 100","M12 0 L28 0 C88 0 88 100 28 100 L12 100"],
'E':["M12 0 L12 100","M12 0 L62 0","M12 48 L54 48","M12 100 L62 100"],
'F':["M12 0 L12 100","M12 0 L62 0","M12 48 L54 48"],
'G':["M72 20 C56 -10 8 -8 8 50 C8 110 74 112 74 56","M74 56 L46 56"],
'H':["M12 0 L12 100","M68 0 L68 100","M12 48 L68 48"],
'I':["M40 0 L40 100"],
'J':["M54 0 L54 70 C54 110 14 108 12 76"],
'K':["M12 0 L12 100","M64 0 L12 58","M27 42 L66 100"],
'L':["M12 0 L12 100","M12 100 L62 100"],
'M':["M10 0 L10 100","M10 0 L46 64","M46 64 L82 0","M82 0 L82 100"],
'N':["M12 0 L12 100","M12 0 L68 100","M68 100 L68 0"],
'O':["M42 0 C-4 0 -4 100 42 100 C88 100 88 0 42 0"],
'P':["M12 0 L12 100","M12 0 L36 0 C74 0 74 52 36 52 L12 52"],
'Q':["M42 0 C-4 0 -4 100 42 100 C88 100 88 0 42 0","M50 72 L80 106"],
'R':["M12 0 L12 100","M12 0 L36 0 C74 0 74 52 36 52 L12 52","M36 52 L70 100"],
'S':["M66 18 C54 -8 12 -6 13 24 C14 48 68 48 68 74 C68 108 18 108 9 80"],
'T':["M40 0 L40 100","M8 0 L72 0"],
'U':["M12 0 L12 62 C12 113 68 113 68 62 L68 0"],
'V':["M8 0 L40 100","M40 100 L72 0"],
'W':["M4 0 L26 100","M26 100 L48 20","M48 20 L70 100","M70 100 L92 0"],
'X':["M10 0 L70 100","M70 0 L10 100"],
'Y':["M8 0 L40 50","M72 0 L40 50 L40 100"],
'Z':["M10 0 L68 0","M68 0 L10 100","M10 100 L70 100"],
'0':["M40 0 C0 0 0 100 40 100 C80 100 80 0 40 0"],
'1':["M16 34 L46 0","M46 0 L46 100"],
'2':["M12 26 C14 -9 68 -9 66 28 C64 56 24 76 10 100","M10 100 L70 100"],
'3':["M12 14 C28 -10 68 -4 64 24 C62 42 48 48 32 48","M32 48 C62 46 76 62 70 80 C62 108 18 106 8 82"],
'4':["M44 0 L10 66","M10 66 L72 66","M54 38 L54 100"],
'5':["M20 0 L15 44","M15 44 C40 30 72 42 70 70 C68 106 20 106 10 84","M20 0 L64 0"],
'6':["M60 3 C30 14 10 44 10 70 C10 110 70 108 68 70 C66 40 20 42 11 66"],
'7':["M10 0 L68 0","M68 0 L30 100","M28 50 L62 50"],
'8':["M62 18 C50 -8 12 -2 16 24 C20 46 66 52 66 76 C66 108 12 108 12 76 C12 52 58 46 62 18"],
'9':["M64 26 C58 -8 10 -8 10 28 C10 62 58 60 64 26 C68 60 52 92 24 100"],
}
SH={ # graphisme
'trait-debout':["M10 0 L10 100","M40 0 L40 100","M70 0 L70 100"],
'trait-couche':["M0 10 L100 10","M0 45 L100 45","M0 80 L100 80"],
'pluie':["M28 5 L8 95","M60 5 L40 95","M92 5 L72 95"],
'croix':["M50 0 L50 100","M0 50 L100 50"],
'rond':["M50 0 C-15 0 -15 100 50 100 C115 100 115 0 50 0"],
'soleil':["M50 25 C17 25 17 75 50 75 C83 75 83 25 50 25","M50 15 L50 0","M85 50 L100 50","M50 85 L50 100","M15 50 L0 50"],
'zigzag':["M0 70 L20 20 L40 70 L60 20 L80 70 L100 20"],
'vagues':["M0 50 C12 15 22 15 33 50 C44 85 55 85 66 50 C78 15 88 15 100 50"],
'ponts':["M0 75 C0 15 32 15 32 75 C32 15 66 15 66 75 C66 15 100 15 100 75"],
'coupes':["M0 25 C0 85 32 85 32 25 C32 85 66 85 66 25 C66 85 100 85 100 25"],
'boucles':["M0 80 C30 80 38 15 22 15 C6 15 14 80 40 80 C66 80 72 15 56 15 C40 15 48 80 74 80 C98 80 104 15 90 15 C76 15 80 80 108 80"],
'spirale':["M50 50 C56 42 64 52 56 60 C44 70 32 56 38 42 C46 24 76 30 76 56 C76 86 34 92 22 62 C10 26 48 2 78 14"],
'carre':["M5 5 L5 95","M5 95 L95 95","M95 95 L95 5","M95 5 L5 5"],
'triangle':["M50 5 L2 92","M2 92 L98 92","M98 92 L50 5"],
'coeur':["M50 30 C40 -8 -5 5 3 42 C8 65 35 82 50 97","M50 30 C60 -8 105 5 97 42 C92 65 65 82 50 97"],
'etoile':["M50 2 L79 95 L2 37 L98 37 L21 95 L50 2"],
'maison':["M12 45 L12 98","M12 98 L88 98","M88 98 L88 45","M4 50 L50 4","M50 4 L96 50"],
}
def flat(d):
    p=parse_path(d); pts=[]
    for s in p:
        n=2 if type(s).__name__=='Line' else 22
        for t in np.linspace(0,1,n): 
            z=s.point(t); q=(round(z.real,1),round(z.imag,1))
            if not pts or pts[-1]!=q: pts.append(q)
    return pts
G={}
for k,v in CAP.items(): G[k]=[flat(d) for d in v]
SHAPES={k:[flat(d) for d in v] for k,v in SH.items()}
WALK={'a':['1T 2 0 0 2 3'],'b':['2L 1 0R 1 3'],'c':['0T'],'d':['1T 2 0 0 2 3'],'e':['2L 0R 3'],'f':['4L 1 0R 1 3 6L 2'],
'g':['1T 2 0 0 2 3'],'h':['4L 3 2 0 3 5 5 3 2 1'],'i':['0T'],'j':['0T 3 4R 3 2'],'k':['6L 5 4 3 5 8 8 5 4 2 7 9'],'l':['2L 1 0R 1 3'],
'm':['0L 2 2 1 4 4 3'],'n':['0L 2 2 1'],'p':['2T 3 3 1'],'q':['1T 2 0 0 2 3'],'r':['1L 0 0 2'],'s':['1L 0 0 2'],'t':['0T 3','1L 2'],
'u':['2T 0 0 1'],'v':['0L'],'w':['1L 0 0 2'],'x':['0L 2 3','1R 2 4'],'y':['6T 1 1 2 4 5R 4 3'],'z':['0L 1 2 4 5R 4 3']}
D=lambda a,b:np.hypot(a[0]-b[0],a[1]-b[1])
def resample(p,st=5):
    p=np.array(p,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; keep=np.r_[True,np.diff(s)>0]; p,s=p[keep],s[keep]
    n=max(2,int(s[-1]/st)+1); t=np.linspace(0,s[-1],n); return np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
def smooth(p,sig=3.2):
    p=resample(p); n=len(p); cusps=[0]
    i=3
    while i<n-3:
        a=p[i]-p[i-3]; b=p[i+3]-p[i]; c=a@b/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9)
        if c<-.5 and i-cusps[-1]>6:
            j=min(range(max(1,i-3),min(n-1,i+5)),key=lambda j:(p[j]-p[j-1])@(p[min(n-1,j+1)]-p[j])); cusps.append(j); i=j+6
        i+=1
    cusps.append(n-1); out=[]
    for a,b in zip(cusps,cusps[1:]):
        s=p[a:b+1]
        if len(s)>4:
            pad=12; q=np.vstack([2*s[0]-s[min(pad,len(s)-1):0:-1],s,2*s[-1]-s[-2:-pad-2:-1]]); lo=min(pad,len(s)-1)
            q=ndi.gaussian_filter1d(q,sig,axis=0); s2=q[lo:lo+len(s)]; s2[0]=s[0]; s2[-1]=s[-1]; s=s2
        out+=list(s if not out else s[1:])
    return np.array(out)
def walk(ch,spec,edges):
    pts=[]
    for tok in spec.split():
        h=tok[-1] if tok[-1].isalpha() else ''; i=int(tok.rstrip('TLRB')); p=[(x,y) for y,x in edges[i][2]]
        m=max(1,len(p)//10)
        if h and pts:   # boucle : côté de départ
            a,b=p[m*2],p[-m*2]; first=a if (a[0]>b[0])==(h=='R') else b
            if first is b: p=p[::-1]
        elif not pts:
            a,b=p[0],p[-1]; k={'T':a[1]<b[1],'L':a[0]<b[0],'R':a[0]>b[0]}[h]
            if not k: p=p[::-1]
        elif D(p[-1],pts[-1])<D(p[0],pts[-1]): p=p[::-1]
        pts+=p
    return pts
raw={}
for ch,ws in WALK.items():
    a,s=skel(ch); n,e=graph(s); raw[ch]=[walk(ch,w,e) for w in ws]
j=raw['j'][0]; # g = a + jambage du j
gx=raw['g'][0][-1]; k=next(i for i,q in enumerate(j) if q[1]>=gx[1]-2); dx=gx[0]-j[k][0]
raw['g'][0]+= [(x+dx,y) for x,y in j[k:]]
a,s=skel('o'); q=np.argwhere(s)[:,::-1].astype(float); c=q.mean(0); an=np.arctan2(-(q[:,1]-c[1]),q[:,0]-c[0]); an=(an-1.0)%(2*np.pi); o=q[np.argsort(an)]; raw['o']=[[tuple(v) for v in np.vstack([o[::3],o[:1]])]]
XH=None
a,s=skel('x'); ys=np.nonzero(s)[0]; top,bot=ys.min(),ys.max(); k=50/(bot-top)
for ch,ss in raw.items():
    sm=[smooth(x) for x in ss]; allp=np.vstack(sm); x0=allp[:,0].min()
    st=[[(round(float((x-x0)*k),1),round(float((y-bot)*k+100),1)) for x,y in resample(v,9)] for v in sm]
    if ch in 'ij': x=st[0][0][0]; st.append([(x,27),(x+1.5,28.5)])
    G[ch]=st
json.dump({'G':G,'S':SHAPES},open('glyphs.json','w'),separators=(',',':'))
if __name__=='__main__':
    im=Image.new('RGB',(13*150,6*330),'white'); d=ImageDraw.Draw(im)
    import colorsys
    for i,(c,st) in enumerate([*G.items()]+[*SHAPES.items()]):
        ox,oy=(i%13)*150+18,(i//13)*330+110
        L=sum(len(s) for s in st);t=0
        for s in st:
            pp=resample(s,1.5)
            for z,q in enumerate(pp): d.rectangle([ox+q[0]*1.1-1.5,oy+q[1]*1.1-1.5,ox+q[0]*1.1+1.5,oy+q[1]*1.1+1.5],fill=tuple(int(x*230) for x in colorsys.hsv_to_rgb(.75*z/len(pp),1,.9)))
    im.save('/tmp/g.png')
