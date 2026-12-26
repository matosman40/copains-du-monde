# pages de coloriage tirées des Fluent Emoji « flat » (MIT) : chaque forme devient une zone à remplir
import re,json,colorsys,xml.etree.ElementTree as ET
from svgpathtools import parse_path
A='/home/claude/work/dl/flat/package/assets/'
PAL={'rouge':'#e5383b','bleu':'#2f8fed','jaune':'#ffd21f','vert':'#43b556','orange_c':'#ff8a1f','violet':'#9a5be0','rose':'#ff8fc4','marron':'#9a6236','noir':'#3a3a42','blanc':'#ffffff'}
def rgb(h): h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h)==3 else h; return [int(h[i:i+2],16)/255 for i in(0,2,4)]
def name(h):
    r,g,b=rgb(h); H,S,V=colorsys.rgb_to_hsv(r,g,b); H*=360
    if V<.3: return 'noir'
    if S<.13: return 'blanc' if V>.62 else 'noir'
    if H<14 or H>=345: return 'rose' if S<.5 and V>.8 else 'rouge'
    if H<40: return 'marron' if V<.74 or (S<.55 and V<.9) else 'orange_c'
    if H<66: return 'jaune' if V>.6 else 'marron'
    if H<165: return 'vert'
    if H<245: return 'bleu'
    if H<292: return 'violet'
    return 'rose'
def area(p):
    x0,x1,y0,y1=p.bbox(); return (x1-x0)*(y1-y0)
def load(e):
    c='-'.join('%04x'%ord(x) for x in e if ord(x)!=0xfe0f); import os
    f=next(A+n for n in(c+'.svg',c+'-fe0f.svg') if os.path.exists(A+n)); t=ET.parse(f).getroot(); out=[]
    for el in t.iter():
        g=el.tag.split('}')[1]; col=el.get('fill')
        if g=='path': d=el.get('d')
        elif g=='circle': x,y,r=[float(el.get(k)) for k in('cx','cy','r')]; d=f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0z'
        elif g=='ellipse': x,y,r,s=[float(el.get(k)) for k in('cx','cy','rx','ry')]; d=f'M{x-r} {y}a{r} {s} 0 1 0 {2*r} 0a{r} {s} 0 1 0 {-2*r} 0z'
        elif g=='rect': x,y,w,h=[float(el.get(k) or 0) for k in('x','y','width','height')]; r=min(float(el.get('rx') or 0),w/2,h/2); d=f'M{x+r} {y}h{w-2*r}a{r} {r} 0 0 1 {r} {r}v{h-2*r}a{r} {r} 0 0 1 {-r} {r}h{-(w-2*r)}a{r} {r} 0 0 1 {-r} {-r}v{-(h-2*r)}a{r} {r} 0 0 1 {r} {-r}z'
        else: continue
        if not col or not col.startswith('#') or el.get('transform'): continue
        try: a=area(parse_path(d))
        except Exception: continue
        out.append([d,col,a])
    return out
LIST='🐘🦋🐠🐢🦁🐸🦜🐓🦊🐙🦄🐳🌸🍉🍎🧁🎂🍦🏠🏰🚀🚂🚗⛵🎈🌈🪁🌋🦖🐞🎁👑🐝🐱🐼🦉🌻🍄🚜🎠🐬🦀🐧🍍🐶🦓🌴🎪🚁🪆'
if __name__=='__main__':
    import cairosvg
    from PIL import Image,ImageDraw; import io
    S=Image.new('RGB',(10*180,5*200),'white'); d=ImageDraw.Draw(S)
    for i,e in enumerate(LIST):
        try: P=load(e)
        except StopIteration: print('absent',e); continue
        big=[p for p in P if p[2]>9]
        svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 34 34">'+''.join(f'<path d="{p[0]}" fill="{PAL[name(p[1])] if p[2]>9 else p[1]}" stroke="#23344d" stroke-width=".45" stroke-linejoin="round"/>' for p in P)+'</svg>'
        im=Image.open(io.BytesIO(cairosvg.svg2png(svg.encode(),output_width=170))).convert('RGBA'); S.paste(im,((i%10)*180,(i//10)*200),im); d.text(((i%10)*180+5,(i//10)*200+175),f'{i} {len(big)}/{len(P)} '+','.join(sorted({name(p[1])[:4] for p in big})),fill='black')
    S.save('/tmp/col.png')
