# Allège les photos : 1000 px au plus, qualité 68, seulement si l'on gagne au moins 15 %
import glob,os,io
from PIL import Image
a=b=0
for f in glob.glob('/home/claude/work/app/public/[kv]/*.webp'):
    s=os.path.getsize(f); a+=s
    if s>50000:
        im=Image.open(f); im.load(); im=im.convert('RGBA' if im.mode in('RGBA','LA','P') and 'transparency' in im.info or im.mode=='RGBA' else 'RGB'); im.thumbnail((1000,1000),Image.LANCZOS); o=io.BytesIO(); im.save(o,'WEBP',quality=68,method=6)
        if o.tell()<s*.85: open(f,'wb').write(o.getvalue()); s=o.tell()
    b+=s
print(a//1000,'→',b//1000,'Ko')
