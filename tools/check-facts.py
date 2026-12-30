#!/usr/bin/env python3
"""Compares every historical fact with its Wikipedia article: prints the sentences that hold the expected words.
usage: python3 tools/check-facts.py [id ...]"""
import json, os, re, ssl, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import certifi
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CTX = ssl.create_default_context(cafile=certifi.where())
F = json.loads(subprocess.check_output(['node', '-e', "require('./js/data-history.js');console.log(JSON.stringify(G.facts))"]))
def text(t):
    u = 'https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', format='json', formatversion=2, titles=t, redirects=1, prop='extracts', explaintext=1))
    for i in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'OncodemicGame/1.0 (educational browser game)'}), timeout=15, context=CTX))['query']['pages'][0].get('extract', '')
        except urllib.error.HTTPError as e: time.sleep(min(20, int(e.headers.get('Retry-After') or 3)))
    return ''
def check(f):
    x = text(f['art']); time.sleep(.4); s = re.split(r'(?<=[.!?])\s+|\n+', x); out, bad = [], []
    ks = [k.strip() for k in f['chk'].split(';')]
    for k in ks:
        hit = [q for q in s if re.search(k, q, re.I)]
        if not hit: bad.append(k)
        else: out.append(max(hit, key=lambda q: sum(bool(re.search(j, q, re.I)) for j in ks) - len(q) / 2000)[:330])
    return f, len(x), bad, list(dict.fromkeys(out))
only = sys.argv[1:]
with ThreadPoolExecutor(2) as ex:
    for f, n, bad, out in ex.map(check, [f for f in F if not only or f['id'] in only]):
        print(f"\n## {f['id']} {f['y']} [{f['art']}] {'NO ARTICLE' if not n else ''}{' MISSING: ' + ', '.join(bad) if bad else ''}\n   claim: {f['d']}", *('   - ' + o for o in out), sep='\n')
