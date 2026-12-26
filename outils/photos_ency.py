"""Photos de l'encyclopédie : image principale de l'article Wikipédia, si sa licence est libre. Lancé par GitHub Actions."""
import html, io, json, os, re, sys, time, urllib.parse
sys.argv = ['x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from photos import get, ROOT, Image, ImageOps
OUT = os.path.join(ROOT, 'app/public/k'); os.makedirs(OUT, exist_ok=True); fc = os.path.join(OUT, 'credits.json'); cred = json.load(open(fc)) if os.path.exists(fc) else {}
api = lambda host, **k: json.loads(get(f'https://{host}/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', **k})))
for k, w in json.load(open(os.path.join(ROOT, 'outils/ency.json'))).items():
    f = os.path.join(OUT, k + '.webp')
    if os.path.exists(f) and cred.get(k, {}).get('w') == w: continue
    try:
        name = None
        for c in w.split('|'):
            if c.startswith('File:'):
                if 'missing' not in next(iter(api('commons.wikimedia.org', titles=c, prop='info')['query']['pages'].values())): name = c[5:]
            else: name = next(iter(api('en.wikipedia.org', titles=c, redirects=1, prop='pageimages', piprop='name', pilicense='free')['query']['pages'].values())).get('pageimage')
            if name: break
        if not name: print('SANS IMAGE', k, w); continue
        p = next(iter(api('commons.wikimedia.org', titles='File:' + name, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=1280, iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl')['query']['pages'].values()))
        i = p['imageinfo'][0]; m = i['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '')
        if not re.search(r'CC|Public domain|GFDL', lic) or 'NC' in lic: print('LICENCE', k, lic); continue
        a = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')))).strip()[:80]
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(i['thumburl'])))); im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, '#fffdf6'); bg.alpha_composite(im); im = bg.convert('RGB'); im.thumbnail((1000, 1000)); im.save(f, quality=78, method=6); cred[k] = {'w': w, 'f': name.replace('_', ' '), 'a': a, 'l': lic}; print('ok', k, im.size, lic, a)
    except Exception as e: print('ERREUR', k, w, e)
    time.sleep(1)
json.dump(cred, open(fc, 'w'), ensure_ascii=False, indent=1)
