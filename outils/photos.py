"""Télécharge les photos de lieux depuis Wikimedia Commons, avec auteur et licence. Lancé par GitHub Actions."""
import html, io, json, os, re, time, urllib.parse, urllib.request
from PIL import Image, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'app/public/v'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'CopainsDuMonde/1.0 (https://github.com/matosman40/copains-du-monde)'}
def get(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e:
            if i == 3: raise
            time.sleep(4 * (i + 1))
want = json.load(open(os.path.join(ROOT, 'outils/photos.json'))); fc = os.path.join(OUT, 'credits.json'); cred = json.load(open(fc)) if os.path.exists(fc) else {}
for k, name in want.items():
    f = os.path.join(OUT, k + '.webp')
    if os.path.exists(f) and cred.get(k, {}).get('f') == name: continue
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'titles': 'File:' + name, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 1280, 'iiextmetadatafilter': 'LicenseShortName|Artist|LicenseUrl'})
    p = next(iter(json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()))
    if 'imageinfo' not in p: print('ABSENT', k, name); continue
    i = p['imageinfo'][0]; m = i['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '')
    if not re.search(r'CC|Public domain|CC0', lic): print('LICENCE', k, lic); continue
    a = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')))).strip()[:80]
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(i['thumburl'])))).convert('RGB'); im.thumbnail((1200, 1200)); im.save(f, quality=80, method=6)
    cred[k] = {'f': name, 'a': a, 'l': lic, 'u': m.get('LicenseUrl', {}).get('value', '')}; print('ok', k, im.size, lic, a); time.sleep(1)
json.dump(cred, open(fc, 'w'), ensure_ascii=False, indent=1)
