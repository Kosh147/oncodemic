#!/usr/bin/env python3
"""Downloads one free-licensed picture per game entry from Wikipedia / Wikimedia Commons.
Writes img/<key>.jpg and js/data-images.js (author, licence and source link for each).
usage: python3 tools/fetch-images.py [key ...]   existing files are kept unless named"""
import json, re, sys, time, io, html, os, urllib.parse, urllib.request
import ssl, certifi
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from threading import Lock
LOCK = Lock()
CTX = ssl.create_default_context(cafile=certifi.where())
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
UA = {'User-Agent': 'OncodemicGame/1.0 (educational browser game; image credits kept)'}
# key: article titles, tried in order. "File:..." names a Commons file. "?..." searches Commons.
M = dict(l.split('=', 1) for l in open('tools/image-sources.txt').read().splitlines() if '=' in l and not l.startswith('#'))
def get(url, raw=False):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30, context=CTX) as r: d = r.read(); return d if raw else json.loads(d)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500: raise
            wait = int(e.headers.get('Retry-After') or 0) or 4 * (i + 1)
            if wait > 60: raise RuntimeError(f'throttled for {wait}s')
            time.sleep(wait)
        except Exception: time.sleep(3)
    raise RuntimeError('gave up ' + url[:90])
def api(host, **q):
    for i in range(3):
        r = get(f'https://{host}/w/api.php?' + urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **q}))
        if 'query' in r: return r
        print('  api:', str(r)[:160]); time.sleep(2 * (i + 1))
    return {'query': {'pages': [], 'search': []}}
strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()
FREE = r'public domain|^PD|CC|GFDL|FAL|copyrighted free use|attribution|no restrictions|OGL|GODL'
chunks = lambda l, n: [l[i:i + n] for i in range(0, len(l), n)]
def articles(titles):
    """title -> (lead picture if it is free, article url)"""
    res = {}
    def one(c):
        q = api('en.wikipedia.org', action='query', titles='|'.join(c), redirects=1, prop='pageimages|info', inprop='url', piprop='name', pilicense='free', pilimit=50)['query']
        hop = {x['from']: x['to'] for k in ('normalized', 'redirects') for x in q.get(k, [])}; pages = {p['title']: p for p in q['pages']}
        for t in c:
            u = t
            for _ in range(3): u = hop.get(u, u)
            p = pages.get(u, {})
            if p.get('pageimage'): res[t] = (p['pageimage'].replace('_', ' '), p['fullurl'])
    for c in chunks(titles, 50): one(c)
    return res
def thumb(u, w):   # originals are throttled hard, thumbnails are not
    u = u.split('?')[0]; f = u.rsplit('/', 1)[1]
    return u if '/thumb/' in u else u.replace('/commons/', '/commons/thumb/') + f'/{w}px-{f}'
def infos(files, w):
    """file -> download url and credit, only for free pictures hosted on Commons"""
    res = {}
    for c in chunks(files, 50):
        for p in api('commons.wikimedia.org', action='query', titles='|'.join('File:' + f for f in c), prop='imageinfo', iiprop='url|extmetadata|mime|size', iiurlwidth=w)['query']['pages']:
            if 'imageinfo' not in p: continue
            i = p['imageinfo'][0]; m = i['extmetadata']; lic = strip(m.get('LicenseShortName', {}).get('value'))
            if not re.search(FREE, lic, re.I) or re.search(r'fair use|non-free|\bNC\b|\bND\b', lic, re.I) or not i['mime'].startswith('image/'): continue
            res[p['title'][5:]] = dict(url=i['url'].split('?')[0] if i['width'] <= w else thumb(i.get('thumburl') or i['url'], w), page=i['descriptionurl'], by=strip(m.get('Artist', {}).get('value')).replace('Unknown author Unknown author', 'Unknown author').split(' [user:')[0][:90] or 'Unknown author', lic=lic)
    return res
def SURNAME(k): return {'p-blokhin': 'Блохин', 'p-wangz': 'Wang'}.get(k) or M[k].split('|')[0].split(' (')[0].split()[-1]
def search(q):
    time.sleep(1); return [s['title'][5:] for s in api('commons.wikimedia.org', action='query', list='search', srsearch=q + ' filetype:bitmap', srnamespace=6, srlimit=5)['query']['search']]
out = json.load(open('img/credits.json')) if os.path.exists('img/credits.json') else {}
SEARCH = '--search' in sys.argv # slower pass for entries that need a Commons search
only = [a for a in sys.argv[1:] if a[0] != '-']; todo = {k: v.split('|') for k, v in M.items() if (k in only if only else (SEARCH or v[0] != '?') and not (k in out and os.path.exists(f'img/{k}.jpg')))}
with ThreadPoolExecutor(2) as ex:
    art = articles(sorted({t for v in todo.values() for t in v if t[0] != '?' and not t.startswith('File:')}))
    qs = sorted({t[1:] for v in todo.values() for t in v if t[0] == '?' and SEARCH}); found = {q: search(q) for q in qs}
    norm = lambda f: f.replace('_', ' ')
    cand = {k: [c for t in v for c in ([(norm(t[5:]), '')] if t.startswith('File:') else [(f, '') for f in found.get(t[1:], [])] if t[0] == '?' else [art[t]] if t in art else [])] for k, v in todo.items()}
    big = {f for k, v in cand.items() if k.startswith('bg-') for f, _ in v}; inf = infos(sorted({f for v in cand.values() for f, _ in v} - big), 500); inf.update(infos(sorted(big), 1920)); inf.update({k: {**v, 'url': v['url'].replace('/1920px-', '/3840px-')} for k, v in inf.items() if k.startswith('Blue Marble')})
    def load(k):
        w = 3840 if k == 'bg-earth' else 1920 if k.startswith('bg-') else 500
        for f, a in cand[k]:
            i = inf.get(f)
            if not i or (k[0] == 'p' and M[k][0] == '?' and SURNAME(k).lower() not in f.lower()): continue   # never guess a face
            if os.path.exists(f'img/{k}.jpg') and k not in only: out[k] = [a, i['page'], i['by'], i['lic']]; return k, out[k]
            try:
                im = Image.open(io.BytesIO(get(i['url'], True))).convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); im = bg.convert('RGB')
                im.thumbnail((w, w)); im.save(f'img/{k}.jpg', quality=78, optimize=True, progressive=True); 
                out[k] = [a, i['page'], i['by'], i['lic']]
                with LOCK: json.dump(dict(out), open('img/credits.json', 'w'), ensure_ascii=False, indent=0)
                return k, out[k]
            except Exception as e: print('  !', k, f, e)
        return k, None
    done = dict(ex.map(load, todo))
out.update({k: v for k, v in done.items() if v}); out = {k: out[k] for k in M if k in out}; json.dump(out, open('img/credits.json', 'w'), ensure_ascii=False, indent=0)
def diagram(k):   # white border: show the whole picture instead of cropping it
    im = Image.open(f'img/{k}.jpg').convert('L'); w, h = im.size; px = [im.getpixel((x, y)) for x in range(0, w, 9) for y in (1, h - 2)] + [im.getpixel((x, y)) for y in range(0, h, 9) for x in (1, w - 2)]
    return sum(p > 240 for p in px) / len(px) > .8 and k[0] in 'tceo'
out = {k: v[:4] + ([1] if diagram(k) else []) for k, v in out.items()}
open('js/data-images.js', 'w').write('// Generated by tools/fetch-images.py: key: [article, file page, author, licence]\n(globalThis.G = globalThis.G || {}).images = {\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, ensure_ascii=False)}' for k, v in out.items()) + '\n};\n')
print(len(out), 'images; missing:', ' '.join(k for k in M if k not in out))
