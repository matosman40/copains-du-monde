import numpy as np, sys, json, math
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
from scipy import ndimage as ndi
src='/home/claude/work/dl/fonts/playwrite-fr-trad/package/files/playwrite-fr-trad-latin-100-normal.woff2'
f=TTFont(src); f.flavor=None; f.save('/tmp/pw.ttf')
S=520; font=ImageFont.truetype('/tmp/pw.ttf',S)
W,H,BX,BY=900,1560,250,850
xh=None
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def skel(ch):
    im=Image.new('L',(W,H),0); ImageDraw.Draw(im).text((BX,BY),ch,font=font,fill=255,anchor='ls',features=['-calt','-liga'])
    a=np.array(im)>110; return a,skeletonize(a)
def graph(sk):
    P=set(zip(*np.nonzero(sk)))
    nb=lambda p:[(p[0]+d[0],p[1]+d[1]) for d in N8 if (p[0]+d[0],p[1]+d[1]) in P]
    # crossing number to find junctions
    def cn(p):
        o=[(-1,0),(-1,1),(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1)]
        v=[(p[0]+a,p[1]+b) in P for a,b in o]; return sum(v[i]!=v[(i+1)%8] for i in range(8))//2
    J=np.zeros(sk.shape,bool); E=[]
    for p in P:
        c=cn(p); n=len(nb(p))
        if c>=3 or (n>=4 and c>=2 ): J[p]=1
        elif n==1: E.append(p)
    lab,nj=ndi.label(J,np.ones((3,3)))
    nodes=[tuple(np.mean(np.argwhere(lab==i+1),0)) for i in range(nj)]+[tuple(map(float,e)) for e in E]
    nid={}
    for p in zip(*np.nonzero(J)): nid[p]=lab[p]-1
    for i,e in enumerate(E): nid[e]=nj+i
    edges=[];seen=set()
    for p in list(nid):
        for q in nb(p):
            if q in nid:
                if nid[q]!=nid[p]:
                    k=tuple(sorted((p,q)))
                    if k not in seen: seen.add(k); edges.append((nid[p],nid[q],[p,q]))
                continue
            if (p,q) in seen: continue
            path=[p,q]; prev=p; cur=q; vis={p,q}
            while True:
                nx=[r for r in nb(cur) if r not in vis]
                t=[r for r in nx if r in nid and not(len(path)<4 and nid[r]==nid[p])]
                if t: path.append(t[0]); break
                nx=[r for r in nx if r not in nid]
                if not nx: break
                nx.sort(key=lambda r:abs(r[0]-cur[0])+abs(r[1]-cur[1])); cur=nx[0]; vis.add(cur); path.append(cur)
            if path[-1] in nid:
                seen.add((path[-1],path[-2])); edges.append((nid[p],nid[path[-1]],path))
    # pure loops ignored; drop tiny self edges
    edges=[e for e in edges if not(e[0]==e[1] and len(e[2])<14)]
    out=[];S2=set()
    for e in edges:
        k=(min(e[0],e[1]),max(e[0],e[1]),len(e[2])//4,int(np.mean([q[0] for q in e[2]]))//4)
        if k in S2: continue
        S2.add(k); out.append(e)
    return nodes,out
if __name__=='__main__':
    sheet=Image.new('RGB',(7*420,4*900),'white'); d=ImageDraw.Draw(sheet)
    for i,c in enumerate('abcdefghijklmnopqrstuvwxyz'):
        a,s=skel(c); n,e=graph(s)
        ox,oy=(i%7)*420-150,(i//7)*900-150
        ox-=0
        import colorsys
        for k,(u,v,p) in enumerate(e):
            col=tuple(int(x*220) for x in colorsys.hsv_to_rgb(k*0.27%1,1,.9))
            for q in p: d.rectangle([q[1]*.6*1.0+ox+80,q[0]*.6+oy+100,q[1]*.6+ox+83,q[0]*.6+oy+103],fill=col)
            m=p[len(p)//2]; d.text((m[1]*.6+ox+88,m[0]*.6+oy+100),str(k),fill='black',font=ImageFont.load_default(26))
        d.text((ox+170,oy+210),c+f' n{len(n)} e{len(e)}',fill='red',font=ImageFont.load_default(26))
    sheet.save('/tmp/sk.png')
