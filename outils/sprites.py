import numpy as np,os
from PIL import Image
from scipy import ndimage as ndi
P='/home/claude/work/perso/'; OUT='/home/claude/work/app/public/p/'; os.makedirs(OUT,exist_ok=True)
F={'shabila':('shabila/Shabila-sprites/sources/6C4C49C7-644C-4A91-A23C-779A2EC9674E.PNG','shabila/Shabila-sprites/sources/E0206CC2-6444-4612-9A82-220A4AA49994.PNG','shabila/Shabila-sprites/sources/D028D366-50CD-4822-A910-453FE2BB97AF.PNG'),
'doudou':('doudou/Doudou-sprites/sources/poses_source.png','doudou/Doudou-sprites/sources/visages_source.png','doudou/Doudou-sprites/sources/marche_source.png'),
'fira':('fira/Fira/D4ACFA80-EFF2-4242-B7B4-EB439639E60F.PNG','fira/Fira/A2B1A068-5739-45F2-9712-8C305933E21A.PNG','fira/Fira/8633C68A-2886-4D9F-AB12-2A3E03DF45B3.PNG'),
'mathieu':('mathieu/Mathieu-sprites/sources/25522229-4CE7-4827-859C-93F734F71CAB.PNG','mathieu/Mathieu-sprites/sources/EEFAFEED-3DA5-42F3-8F69-3360D0A3C568.PNG','mathieu/Mathieu-sprites/sources/7A8F78D0-DC98-42E7-B58E-381AF11BA71A.PNG'),
'nena':('nena/Nena/D355A023-03C8-4913-BEAE-E9364C1F6318.PNG',None,'nena/Nena/7433F10D-356B-4B2F-85BC-CAC4B0F823A0.PNG')}
def key(p):
    d='doudou' in p
    a=np.array(Image.open(P+p).convert('RGB')).astype(np.int16); r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g; bgm=(r>150)&(b>150)&(m>90)&((abs(r-b)<75)&(np.bool_(not d)|((b>205)&(r>205)&(g<95)&(abs(r-b)<48))))            # fond magenta et ses dégradés
    al=np.where(bgm,0,255).astype(np.uint8); al=ndi.minimum_filter(al,3)
    spill=np.clip(np.minimum(r,b)-g-40,0,255)*(ndi.minimum_filter(al,9)<255)*(abs(r-b)<60)   # reflet magenta au bord
    a[...,0]-=spill.astype(np.int16)//1; a[...,2]-=spill.astype(np.int16)//1
    return np.dstack([a.clip(0,255).astype(np.uint8),al])
def cells(im,c,r):
    H,W=im.shape[:2]; return [[im[int(y*H/r):int((y+1)*H/r),int(x*W/c):int((x+1)*W/c)] for x in range(c)] for y in range(r)]
def box(c):
    l,n=ndi.label(c[...,3]>0); 
    if not n: return None
    s=ndi.sum(c[...,3]>0,l,range(1,n+1)); keep=[i+1 for i,v in enumerate(s) if v>s.max()*.004]; m=np.isin(l,keep); c[...,3]*=m; y,x=np.nonzero(m); return x.min(),y.min(),x.max()+1,y.max()+1
def sheet(rows,w,h,H,name,faces=False):
    bs=[[box(c) for c in r] for r in rows]; mh=max(b[3]-b[1] for r in bs for b in r); mw=max(b[2]-b[0] for r in bs for b in r); k=min((h-6)/mh,(w-6)/mw)
    out=Image.new('RGBA',(w*len(rows[0]),h*len(rows)))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            b=bs[y][x]; i=Image.fromarray(c[b[1]:b[3],b[0]:b[2]]); i=i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS); out.alpha_composite(i,(x*w+(w-i.width)//2,(y+1)*h-3-i.height))
    out.save(OUT+name+'.webp',quality=88,method=6); return out
if __name__=='__main__':
    for n,(po,vi,ma) in F.items():
        sheet(cells(key(po),4,2),300,360,0,n+'-poses'); m=cells(key(ma),4,3); sheet([m[0],m[2]],240,300,0,n+'-marche')
        if vi: sheet(cells(key(vi),4,2),280,280,0,n+'-visages')
        else: # Nena : visages tirés des poses
            k=key(po); q=cells(k,4,2); o=[]
            for i,(y,x) in enumerate([(0,0),(0,1),(0,2),(1,3),(0,3),(1,0),(0,1),(0,0)]):
                c=q[y][x].copy(); b=box(c); hh=int((b[3]-b[1])*.63); o.append(c[b[1]:b[1]+hh,:].copy())
            sheet([o[:4],o[4:]],280,280,0,n+'-visages')
    os.system('ls -la '+OUT)
    bgc=(120,200,150); W=[Image.open(OUT+f'{n}-{s}.webp') for n in F for s in('poses','marche','visages')]
    S=Image.new('RGB',(1800,4*620),bgc)
    for i,w in enumerate(W): w=w.resize((600,int(w.height*600/w.width))); S.paste(w,((i%3)*600,(i//3)*620),w)
    S.save('/tmp/sp.png')
