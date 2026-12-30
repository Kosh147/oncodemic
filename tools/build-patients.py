#!/usr/bin/env python3
"""Builds js/data-patients.js: cancer cases, income and map dots for every country. Needs numpy, h5py, Pillow.
usage: python3 tools/build-patients.py <folder> with
  pop.nc        population grid 30 arcmin with urban and rural people, HYDE 3.2 via ISIMIP, CC BY 4.0
                https://files.isimip.org/ISIMIP2a/InputData/landuse_humaninfluences/population/HYDE/population_histsoc_30arcmin_annual_1901_2020.nc
  age0..14.json new cases by country in five-year age groups from 0-4 to 70-74 (all.json: every age, without ages_group; 75+ is the rest), all cancers except non-melanoma skin cancer, IARC Cancer Today (GLOBOCAN 2024)
                https://canapi.iarc.who.int/api/globocan/v3/2024/data/rate/0/0/all/40/?include_nmsc=0&include_nmsc_other=0&ages_group=<i>_<i>
  ages.csv.gz   UN World Population Prospects 2024, PopulationByAge5GroupSex_Medium, CC BY 3.0 IGO
  gdp.csv       GDP per person, Maddison Project Database 2023, CC BY 4.0, https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv
  c50.json      countries-50m.json of the npm package world-atlas (Natural Earth, public domain)
Method: today's cancer rates by age are applied to each country's age structure in 1950, 1985, 2024 and 2060. Recorded cases are divided by the share
of patients who get a diagnosis (G.nationDx in js/engine.js, same formula below) to get all cases. Inside a country, cases follow the population."""
import json, os, re, sys, math, random, csv, gzip
import numpy as np, h5py
from PIL import Image, ImageDraw
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); random.seed(1950); DOT = 5; YS = (1950, 1985, 2024, 2060)
js = open(f'{here}/build-map.js').read(); ORDER = ['na', 'la', 'we', 'ee', 'me', 'af', 'sa', 'ea', 'se', 'oc']
REG = {n: r for r, l in re.findall(r"^  (\w\w): '(.*)',$", js, re.M) for n in l.split(',')}
for r, l in {'se': 'Singapore', 'ea': 'Hong Kong,Macao', 'me': 'Bahrain', 'sa': 'Maldives', 'we': 'Malta,Andorra,Monaco,San Marino,Liechtenstein,Jersey,Guernsey,Isle of Man,Åland,Faeroe Is.,Vatican', 'na': 'Bermuda,St. Pierre and Miquelon',
             'la': 'Barbados,Saint Lucia,Curaçao,Aruba,Grenada,Dominica,St. Vin. and Gren.,Antigua and Barb.,St. Kitts and Nevis,Cayman Is.,U.S. Virgin Is.,British Virgin Is.,Turks and Caicos Is.,Anguilla,Montserrat,Sint Maarten,St-Martin,St-Barthélemy,FR254,FR312,FR474',
             'oc': 'Samoa,Tonga,Guam,Fr. Polynesia,Micronesia,Marshall Is.,Kiribati,Palau,Nauru,N. Mariana Is.,American Samoa,Cook Is.,Niue,Wallis and Futuna Is.,Norfolk Island,Pitcairn Is.'}.items(): REG |= dict.fromkeys(l.split(','), r)
# --- countries on a 0.05 degree raster
topo = json.load(open(f'{src}/c50.json')); k, tr = topo['transform']['scale'], topo['transform']['translate']; Q = 20; W, H = 360 * Q, 180 * Q
arcs = [np.cumsum(np.array(a), axis=0) * k + tr for a in topo['arcs']]; im = Image.new('I', (W, H), 0); dr = ImageDraw.Draw(im); names = ['']; ids = [0]
for g in topo['objects']['countries']['geometries']:
    n = g['properties']['name']
    if n in ('Antarctica', 'Ashmore and Cartier Is.') or not g.get('arcs'): continue
    names.append(n); ids.append(int(g.get('id') or 0))
    for poly in [g['arcs']] if g['type'] == 'Polygon' else g['arcs']:
        pts = np.concatenate([arcs[i] if i >= 0 else arcs[~i][::-1] for i in poly[0]]); dr.polygon([((x + 180) * Q, (90 - y) * Q) for x, y in pts], fill=len(names) - 1)
own = np.array(im)
for code, (x0, x1, y0, y1) in {254: (-56, -51, 1, 7), 312: (-62.5, -60.5, 15.5, 17), 474: (-61.5, -60.5, 14, 15.2), 638: (55, 56, -21.6, -20.7)}.items():  # French overseas departments
    s = own[int((90 - y1) * Q):int((90 - y0) * Q), int((x0 + 180) * Q):int((x1 + 180) * Q)]; names.append(f'FR{code}'); ids.append(code); s[s == names.index('France')] = len(names) - 1
# --- population grid
f = h5py.File(f'{src}/pop.nc'); lat, lon = f['lat'][:], f['lon'][:]; grid = lambda v, y: np.where(f[v][y - 1901] > 0, f[v][y - 1901], 0).astype(float); GY = (1950, 1985, 2020)
P = {y: (grid('urbc', y), grid('rurc', y)) for y in GY}; allp = sum(sum(p) for p in P.values()); cells = {}; lost = 0
for j, i in zip(*np.nonzero(allp)):
    x0, y0 = int(round((lon[i] - .25 + 180) * Q)), int(round((90 - lat[j] - .25) * Q)); b = own[y0:y0 + Q // 2, x0:x0 + Q // 2]; cs, n = np.unique(b[b > 0], return_counts=True)
    if not len(cs):
        b = own[max(0, y0 - 6):y0 + 16, max(0, x0 - 6):x0 + 16]; cs, n = np.unique(b[b > 0], return_counts=True)
        if not len(cs): lost += 1; continue
    for c, m in zip(cs, n): cells.setdefault(int(c), []).append((j, i, m / n.sum()))
reg = {c: REG.get(names[c], 'af') for c in cells}; gpop = {c: {y: sum((P[y][0][j, i] + P[y][1][j, i]) * m for j, i, m in l) for y in GY} for c, l in cells.items()}; urb = {c: {y: sum(P[y][0][j, i] * m for j, i, m in l) / max(1, gpop[c][y]) for y in GY} for c, l in cells.items()}
# --- people by age, cases by age, income
age, iso = {}, {}
for row in csv.DictReader(gzip.open(f'{src}/ages.csv.gz', 'rt', encoding='utf-8-sig')):
    if row['ISO3_code'] and int(row['Time']) in YS: code = int(row['LocID']); iso[code] = row['ISO3_code']; age.setdefault(code, {y: [0] * 16 for y in YS})[int(row['Time'])][min(15, int(row['AgeGrpStart']) // 5)] += float(row['PopTotal']) * 1000
rec = {}
for i in range(15):
    for x in json.load(open(f'{src}/age{i}.json'))['dataset']: rec.setdefault(x['country_code'], [0] * 16)[i] = x['total'] or 0
for x in json.load(open(f'{src}/all.json'))['dataset']: v = rec[x['country_code']]; v[15] = max(0, x['total'] - sum(v))
gdp = {}
for row in csv.DictReader(open(f'{src}/gdp.csv')):
    if row['code']: gdp.setdefault(row['code'], {})[int(row['year'])] = float(row['gdp_per_capita'])
def income(code, y):
    g = gdp.get(iso.get(code, ''), {}); near = [q for q in g if abs(q - y) <= 12]; return g[min(near, key=lambda q: abs(q - y))] if near else None
nat = [c for c in cells if gpop[c][2020] > 2e5 and (ids[c] in rec or ids[c] in age or names[c] in ('Kosovo', 'Somaliland'))]
med = {(r, y): float(np.median([v for c in nat if reg[c] == r and (v := income(ids[c], y))])) for r in ORDER for y in (1950, 1985, 2022)}
G = {c: [income(ids[c], y) or med[reg[c], y] for y in (1950, 1985, 2022)] for c in nat}
for g in G.values(): g.append(g[2] * math.exp(38 * min(.035, max(.01, .035 - .006 * math.log(g[2] / 1000)))))  # assumed growth to 2060, faster where income is low
rrate = {r: [sum(rec[ids[c]][a] for c in nat if reg[c] == r and ids[c] in rec and ids[c] in age) / max(1, sum(age[ids[c]][2024][a] for c in nat if reg[c] == r and ids[c] in rec and ids[c] in age)) for a in range(16)] for r in ORDER}
# --- share diagnosed in 2024: the same formula as in js/engine.js, with technologies at their historical dates
tech = {m[0]: (float(m[1]), float(m[2])) for m in re.findall(r"(\w+): \[([\d.]+), ([\d.]+)\]", re.search(r"G\.dxTech = \{(.*?)\};", open(f'{here}/../js/data-world.js').read(), re.S)[1])}
year = {m[0]: int(m[1]) for fn in ('data-tech', 'data-future') for m in re.findall(r"^  \['(\w+)', (?:'[^']*'|\"[^\"]*\"), (?:'\w+', )?(\d{4}),", open(f'{here}/../js/{fn}.js').read(), re.M)}; assert all(t in year for t in tech), [t for t in tech if t not in year]
def dx(g, y):
    centre = math.exp(math.log(5000) + (math.log(15000) - math.log(5000)) * min(1, (y - 1950) / 70)); L = 1 / (1 + math.exp(-math.log(g / centre) / .42)); m, h = .28, 1
    for t, (a, b) in tech.items(): u = min(1, max(0, (y - year[t]) / (8 + 14 * (1 - L)))); m *= 1 - a * u; h *= 1 - b * u
    return (1 - (.92 - .905 * L) * h) * (1 - m)
rows, true = [], {}; guess = []
for c in nat:
    a = age.get(ids[c]); rate = [rec[ids[c]][i] / max(1, a[2024][i]) for i in range(16)] if ids[c] in rec and a else rrate[reg[c]]
    if ids[c] not in rec: guess.append(names[c])
    if a is None: like = 'Serbia' if names[c] == 'Kosovo' else 'Somalia'; q = names.index(like); a = {y: [v * gpop[c][2020] / gpop[q][2020] for v in age[ids[q]][y]] for y in YS}
    d = dx(G[c][2], 2024); true[c] = [sum(r * n for r, n in zip(rate, a[y])) / 1000 / d for y in YS]
nat = [c for c in nat if max(true[c]) > .15]; nat.sort(key=lambda c: (ORDER.index(reg[c]), -true[c][2]))
world = lambda y: sum(true[c][YS.index(y)] for c in nat) / 1000
print('all cases, millions:', {y: round(world(y), 1) for y in YS}, '| recorded 2024:', round(sum(true[c][2] * dx(G[c][2], 2024) for c in nat) / 1000, 1), '| by IARC', round(sum(rec[900]) / 1e6, 1), '| regional rates for', guess, '| empty cells', lost)
wb = {'high': [], 'upper': [], 'lower': [], 'low': []}
for n in ('United States of America', 'Germany', 'Japan', 'Poland', 'Brazil', 'China', 'India', 'Nigeria', 'Ethiopia'):
    c = names.index(n); print(f'  {n}: 1950 {dx(G[c][0], 1950):.0%}, 1985 {dx(G[c][1], 1985):.0%}, 2024 {dx(G[c][2], 2024):.0%}, 2060 {dx(G[c][3], 2060):.0%} | all cases', [round(v) for v in true[c]])
# --- dots: every dot is DOT thousand cases, diagnosed or not
def proj(lo, la):
    l, q = math.radians(lo), math.radians(la); a = q * q; b = a * a
    return 500 + 181 * l * (.8707 - .131979 * a + b * (-.013791 + b * (.003971 * a - .001529 * b))), 262 - 181 * q * (1.007226 + a * (.015085 + b * (-.044475 + .028874 * a - .005916 * b)))
out = {}
for r in ORDER:
    C = [c for c in nat if reg[c] == r]; T = [sum(true[c][q] for c in C) / DOT for q in range(4)]; N = int(max(T) * 1.12); cnt = dict.fromkeys(C, 0); cum = {}; pts, bins = [], {}; peak = T.index(max(T)); curve = list(np.maximum.accumulate(T))
    for n in range(N):
        y = float(np.interp(n, curve, YS)) if n < curve[-1] else 2060; w = {c: float(np.interp(y, YS, true[c])) for c in C}; s = sum(w.values()); c = max(C, key=lambda c: w[c] / s * (n + 1) - cnt[c]); cnt[c] += 1
        yk = 1950 if y < 1968 else 1985 if y < 2003 else 2020
        if (c, yk) not in cum: cum[c, yk] = np.cumsum([(P[yk][0][j, q] + P[yk][1][j, q]) * m for j, q, m in cells[c]])
        a = cum[c, yk]; best = None
        for _ in range(7):  # prefer a free spot, so that dots in one city stay countable
            j, q, m = cells[c][min(len(a) - 1, int(np.searchsorted(a, random.random() * a[-1])))]; u = P[yk][0][j, q]; town = random.random() < u / max(1e-9, u + P[yk][1][j, q])
            for _ in range(30):
                lo, la = lon[q] + random.uniform(-.25, .25), lat[j] + random.uniform(-.25, .25)
                if own[min(H - 1, int((90 - la) * Q)), min(W - 1, int((lo + 180) * Q))] == c: break
            if lo < -169 and r == 'ee': lo += 360
            x, yy = proj(lo, la); bx, by = int(x // 1.2), int(yy // 1.2); d = min(((x - p) ** 2 + (yy - o) ** 2 for ex in (-1, 0, 1) for ey in (-1, 0, 1) for p, o in bins.get((bx + ex, by + ey), ())), default=99)
            if best is None or d > best[0]: best = (d, x, yy, town)
            if d > 1.2: break
        _, x, yy, town = best; bins.setdefault((int(x // 1.2), int(yy // 1.2)), []).append((x, yy)); pts += [int(round(x * 10)), int(round(yy * 10)), nat.index(c) * 2 + int(town)]
    out[r] = pts; print(r, 'dots', N, 'at', [round(t) for t in T], flush=True)
table = [[{'FR254': 'French Guiana', 'FR312': 'Guadeloupe', 'FR474': 'Martinique', 'FR638': 'Réunion', 'United States of America': 'United States', 'Dem. Rep. Congo': 'DR Congo'}.get(names[c], names[c]), reg[c], [round(v, 2) for v in true[c]], [round(v) for v in G[c]], [round(urb[c][y], 2) for y in GY]] for c in nat]
open(f'{here}/../js/data-patients.js', 'w').write('// Generated by tools/build-patients.py; sources and method are listed there.\n// nations: name, region, all cancer cases in thousands 1950 / 1985 / 2024 / 2060, GDP per person 1950 / 1985 / 2022 / 2060, urban share 1950 / 1985 / 2020\n// at: x × 10, y × 10, nation × 2 + (1 in a town), in order of appearance\n(globalThis.G = globalThis.G || {}).patients = ' + json.dumps({'dot': DOT, 'nations': table, 'at': out}, separators=(',', ':'), ensure_ascii=False) + ';\n')
