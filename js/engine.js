// Simulation. Pure logic with no DOM: the same file runs in the browser and in Node (tools/simulate.js).
// State S is plain JSON. One step is one month; S.t counts months since January 1950. Money is in millions of today’s dollars.
{
const G = globalThis.G = globalThis.G || {};
const { tech: T, cancers: C, regions: R, centres: K } = G;
const CK = Object.keys(C), RK = Object.keys(R), TK = Object.keys(T), KK = Object.keys(K);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yr = t => 1950 + t / 12, mo = y => Math.round((y - 1950) * 12);
const lin = (pts, y) => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * clamp((y - a) / (c - a), 0, 1); } return pts[pts.length - 1][1]; };
G.clamp = clamp; G.yr = yr;
G.city = id => G.cities.find(c => c.id === id);
G.project = (lon, lat) => { // Natural Earth I, matches tools/build-map.js
  const l = lon * Math.PI / 180, f = lat * Math.PI / 180, a = f * f, b = a * a;
  return [500 + 181 * l * (0.8707 - 0.131979 * a + b * (-0.013791 + b * (0.003971 * a - 0.001529 * b))),
    262 - 181 * f * (1.007226 + a * (0.015085 + b * (-0.044475 + 0.028874 * a - 0.005916 * b)))];
};

/* ---------- history model ---------- */
const era = y => lin([[1950, 1], [1975, 2.4], [2000, 5.5], [2025, 11], [2060, 20], [2090, 26]], y);
const support = y => 1 - .1 * clamp((y - 1950) / 60, 0, 1); // antibiotics, transfusion, nursing
const RAMP = 48, IRAMP = 300;
const histT = {}, histI = {};
for (const id of TK) { histT[id] = mo(T[id].y); for (const c in T[id].ind || {}) histI[id + '|' + c] = mo(T[id].ind[c][1]); }
// Scale the relative efficacies so that the historical run reproduces survival around 2025.
const kc = {};
for (const c of CK) {
  let P = Math.log(support(2025));
  for (const id of TK) if (!T[id].fut) { if (T[id].fx?.[c]) P += Math.log(1 - T[id].fx[c]); if (T[id].ind?.[c] && T[id].ind[c][1] <= 2025) P += Math.log(1 - T[id].ind[c][0]); }
  kc[c] = Math.log((1 - C[c].now) / (1 - C[c].base)) / P;
}
const FUT = .55; // projections are discounted: most early promise shrinks in large trials
const scale = (e, c, id) => T[id].fut ? e * FUT : 1 - Math.pow(1 - e, kc[c]);
G.eff = (id, c) => T[id].ind?.[c] ? scale(T[id].ind[c][0], c, id) : 0;
const FX = CK.map(c => TK.filter(id => T[id].fx?.[c]).map(id => [id, scale(T[id].fx[c], c, id)]));
const IND = CK.map(c => TK.filter(id => T[id].ind?.[c]).map(id => [id, G.eff(id, c), id + '|' + c]));
const INC = CK.map(c => TK.filter(id => T[id].inc?.[c]).map(id => [id, T[id].inc[c]]));
// Best-practice survival per cancer, given functions that return the start month of a practice or an approval.
const survival = (t, disc, appr) => {
  const out = {};
  CK.forEach((c, i) => {
    let p = (1 - C[c].base) * Math.pow(support(yr(t)), Math.min(1, kc[c]));
    for (const [id, e] of FX[i]) { const d = disc(id); if (d != null && d <= t) p *= 1 - e * Math.min(1, (t - d) / RAMP); }
    for (const [, e, key] of IND[i]) { const d = appr(key); if (d != null && d <= t) p *= 1 - e * Math.min(1, (t - d) / RAMP); }
    out[c] = 1 - p;
  });
  return out;
};
const prevent = (t, disc) => CK.map((c, i) => { let f = 1; for (const [id, e] of INC[i]) { const d = disc(id); if (d != null && d <= t) f *= 1 - e * Math.min(1, (t - d) / IRAMP); } return f; });
const access = (r, y) => lin([[1950, R[r].acc[0]], [2025, R[r].acc[1]], [2060, Math.min(.97, R[r].acc[1] + .2)]], y);
// Countries: all cancer cases a year in thousands, diagnosed or not, with income and share of people in towns
const NAT = G.patients.nations.map(([n, r, inc, gdp, urb], i) => ({ i, n, r, inc, gdp, urb }));
const at4 = (v, y, last = 2024) => lin([[1950, v[0]], [1985, v[1]], [last, v[2]], [2060, v[3]]], y);
const incidMemo = {}, incid = (r, y) => incidMemo[r + y] ??= NAT.reduce((a, n) => n.r === r ? a + at4(n.inc, y) : a, 0);
// Who gets a diagnosis. Two things decide: does the patient reach a hospital that can find cancer (income, later new tools), and does that hospital find it (technology).
// The same formula is in tools/build-patients.py. Poorer countries adopt a new technology later.
const DXT = Object.entries(G.dxTech);
const diagnosis = (t, disc, boost) => {
  const y = yr(t), centre = Math.exp(Math.log(5000) + Math.log(3) * Math.min(1, (y - 1950) / 70)), tech = DXT.map(([id, [a, b]]) => [a, b, disc(id)]).filter(x => x[2] != null && x[2] <= t), sum = {}, reg = {}, nat = [];
  for (const n of NAT) {
    const L = 1 / (1 + Math.exp(-Math.log(at4(n.gdp, y, 2022) / centre) / .42)), ramp = 12 * (8 + 14 * (1 - L)); let m = .28, h = 1;
    for (const [a, b, d] of tech) { const u = Math.min(1, (t - d) / ramp); m *= 1 - a * u; h *= 1 - b * u; }
    let v = (1 - (.92 - .905 * L) * h) * (1 - m); if (boost) v = 1 - (1 - v) * (1 - boost(n.r));
    const us = lin([[1950, n.urb[0]], [1985, n.urb[1]], [2020, n.urb[2]]], y), gap = .9 * (1 - v), town = Math.min(.99, v * (1 + gap * (1 - us))); // towns are better served, most of all where care is scarce
    nat[n.i] = [v, town, us > .98 ? v : Math.max(0, (v - us * town) / (1 - us))]; const w = at4(n.inc, y), s = sum[n.r] ??= [0, 0]; s[0] += w * v; s[1] += w;
  }
  for (const r in sum) reg[r] = sum[r][0] / sum[r][1];
  return { reg, nat };
};
const dxHist = new Map(), dxNow = new WeakMap(), historyDx = t => { if (!dxHist.has(t)) dxHist.set(t, diagnosis(t, id => histT[id])); return dxHist.get(t); };
const invest = (r, y) => lin([[1950, R[r].inv[0]], [1985, R[r].inv[1]], [2025, R[r].inv[2]], [2060, R[r].inv[3]]], y);
G.access = access; G.incid = incid; G.invest = invest;
const casesOf = (r, c, y) => incid(r, y) * C[c].share * (C[c].reg[r] ?? 1);
// Worldwide deaths per month (thousands), global survival and regional survival
const world = (t, surv, prev, bonus, found) => {
  const y = yr(t); let dead = 0, cases = 0, alive = 0; const reg = {}, can = {}, cut = {}; CK.forEach(c => can[c] = [0, 0]);
  for (const r of RK) {
    const a0 = access(r, y), a = Math.min(.985, (a0 + (1 - a0) * (bonus ? bonus(r) : 0)) * (found ? found(r) : 1)); let n = 0, s = 0, n0 = 0;
    CK.forEach((c, i) => {
      const k = casesOf(r, c, y) / 12 * (1 - (1 - prev[i]) * a), v = C[c].base * (.55 + .45 * a) + (surv[c] - C[c].base) * a;
      n0 += casesOf(r, c, y) / 12; n += k; s += k * v; can[c][0] += k; can[c][1] += k * v;
      dead += k * (1 - v);
    });
    reg[r] = s / n; cut[r] = n / n0; cases += n; alive += s;
  }
  for (const c of CK) can[c] = can[c][1] / can[c][0];
  return { dead, glob: alive / cases, reg, can, cut };
};
G.nations = NAT;
const extra = (S, r) => 1 - (1 - .5 * G.reach(S, r)) * KK.reduce((a, k) => K[k].r === r && deal(S, k, 'care') ? a * .94 : a, 1) * Math.pow(.92, (S.prog?.[r]?.n || 0) - (S.prog?.[r]?.until > S.t ? 1 : 0)); // patients found thanks to your centres and programmes
G.dx = S => { if (!S) return historyDx(0); if (!dxNow.has(S)) dxNow.set(S, diagnosis(S.t, id => S.disc[id]?.t, r => extra(S, r))); return dxNow.get(S); };
G.dxShare = (S, r) => G.dx(S).reg[r];
// The real case numbers already include the prevention of the past, so only the difference from history counts.
const cutMemo = new Map(), pastCut = t => { t = Math.min(t, mo(2024)); if (!cutMemo.has(t)) cutMemo.set(t, G.history(t).cut); return cutMemo.get(t); };
G.allCases = (S, r, y) => incid(r, y) * (S?.now.cut ? S.now.cut[r] / pastCut(S.t)[r] : 1);
G.diagnosed = (S, r, y) => G.allCases(S, r, y) * G.dxShare(S, r);
G.hidden = (S, r, y) => G.allCases(S, r, y) * (1 - G.dxShare(S, r));
G.cases = (r, c, y, S) => casesOf(r, c, y) * G.dxShare(S, r);
G.history = t => { const d = id => histT[id], s = survival(t, d, k => histI[k]); return { surv: s, ...world(t, s, prevent(t, d)) }; };

/* ---------- random numbers, stored in the state ---------- */
const rnd = S => { let a = S.rng = (S.rng + 0x6D2B79F5) | 0; a = Math.imul(a ^ a >>> 15, 1 | a); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; };
const praise = (S, n) => { S.rep = Math.min(100, S.rep + n * (1 - S.rep / 105)); }; // the famous gain less from one more success
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];

/* ---------- new game ---------- */
G.levels = {
  easy: { n: 'Golden age', d: 'Generous donors and quicker laboratories.', inc: 1.35, res: 1.25, start: 14 },
  normal: { n: 'As it was', d: 'Money and progress close to the historical record.', inc: 1, res: 1, start: 9 },
  hard: { n: 'Against the odds', d: 'Tight budgets and rivals who move faster.', inc: .8, res: .85, start: 6 },
};
G.newGame = ({ city, name, level = 'normal', seed = Date.now() | 0 }) => {
  const S = { v: 1, rng: seed, t: 0, name, hq: city, sats: [], level, funds: G.levels[level].start, rep: 12, data: .1,
    dept: { lab: 1, ward: 1, out: 1, stat: 1 }, focus: ['ALL'], disc: {}, know: {}, abs: {}, wd: {}, wi: {}, appr: {}, proj: [], trials: [], tid: 0,
    people: [], fict: [], rel: {}, deal: {}, pubs: [], read: {}, comp: [], mods: [], queue: [], grant: null, nextGrant: 14, nextRival: 26, bub: [], bid: 0,
    log: [], hist: [], saved: 0, red: 0, firsts: 0, patients: 0, spent: 0, over: null, last: {} };
  for (const id of TK) { const j = T[id].uni ? 0 : (rnd(S) - .5) * (T[id].fut ? 40 : 16); S.wd[id] = Math.max(6, histT[id] + Math.round(j) + (level === 'hard' && T[id].fut ? -18 : 0)); for (const c in T[id].ind || {}) S.wi[id + '|' + c] = Math.max(S.wd[id] + 12, histI[id + '|' + c] + Math.round((rnd(S) - .5) * 12)); }
  for (const k of KK) S.rel[k] = K[k].r === G.city(city).r ? 6 : 0;
  S.disc.hn2 = { t: 0, by: 'msk' }; S.know.hn2 = 0; S.appr['hn2|HOD'] = { t: 0, by: 'msk' };
  measure(S); note(S, 'me', `${name} opens in ${G.city(city).n}.`);
  return S;
};
const note = (S, kind, text, tech) => { S.log.unshift({ t: S.t, k: kind, x: text, id: tech }); if (S.log.length > 260) S.log.pop(); };

/* ---------- derived values ---------- */
const has = (S, id) => S.know[id] != null;
const mod = (S, k) => S.mods.reduce((a, m) => m.k === k ? a * m.f : a, 1);
const gmod = (S, k) => { let f = 1; for (const id in S.know) f *= T[id].g?.[k] ?? 1; return f; };
const staff = (S, cat) => S.people.reduce((a, id) => { const p = G.person(S, id); return a + (p.cat === cat ? p.b / 100 : .03); }, 0);
G.person = (S, id) => G.people.find(p => p.id === id) || S.fict.find(p => p.id === id);
G.reach = (S, r) => {
  let v = .008 + .011 * S.dept.out; const h = G.city(S.hq);
  if (h.r === r) v += .16 + .018 * S.dept.out;
  let n = 0; for (const id of S.sats) if (G.city(id).r === r) v += n++ ? .07 : .15;
  for (const k of KK) if (K[k].r === r) v += (deal(S, k, 'care') ? .1 : 0) + (deal(S, k, 'joint') ? .03 : 0);
  return Math.min(.92, v * (.75 + S.rep / 200));
};
const rivalsIn = (r, y) => KK.filter(k => K[k].r === r && K[k].from <= y).length;
/* ---------- local conditions: the country around a centre ---------- */
// Income comes from yearly GDP per person (js/data-local.js). How it turns into prices, research strength and review time is a game estimate.
const LOC = {}; for (const [n, cities, rev, agency, since, gdp] of G.local) for (const c of cities.split(' ')) LOC[c] = { n, rev, agency, since, gdp };
const gdpAt = (l, y) => y <= 2022 ? lin(l.gdp.map((v, i) => [1950 + i, v]), y) : l.gdp[72] * Math.pow(1 + clamp(.035 - .006 * Math.log(l.gdp[72] / 1000), .01, .035), y - 2022);
const FUND = ['bio', 'target', 'immuno', 'comp']; // fields that live from fundamental science
G.isFund = cat => FUND.includes(cat);
G.where = (id, y) => {
  const l = LOC[id], g = gdpAt(l, y), centre = 5000 * Math.pow(3, Math.min(1, (y - 1950) / 70)), L = 1 / (1 + Math.exp(-Math.log(g / centre) / .42)); // 0 = low income, 1 = high income, for the time
  const strict = lin([[1950, .3], [1962, .5], [1975, 1.3], [2000, 1.4], [2025, 1]], y); // rules grew after thalidomide, later reviews became faster
  return { n: l.n, gdp: g, L, price: .45 + .55 * L, fund: .78 + .3 * L, open: 1.45 - .5 * L, data: 1.35 - .4 * L, months: Math.max(1, Math.round(l.rev * strict * (l.n === 'China' && y > 1985 && y < 2018 ? 2.5 : 1))), agency: l.agency && y >= l.since ? l.agency : 'Ministry of Health' };
};
// Good and bad years. Until 2022 this is real growth compared with the five years before; later it is drawn at random.
const ratio = (l, y) => { const at = q => l.gdp[clamp(Math.floor(q) - 1950, 0, 72)]; return at(y) / ([1, 2, 3, 4, 5].reduce((a, k) => a + at(y - k), 0) / 5); };
const boom = (l, y) => { l.norm ??= Array.from({ length: 67 }, (_, i) => ratio(l, 1956 + i)).sort((a, b) => a - b)[33]; return clamp(Math.pow(ratio(l, Math.max(y, 1955)) / l.norm, 1.5), .55, 1.3); }; // against what is normal for this country
G.economy = (S, id = S.hq) => { const l = LOC[id], y = yr(S.t); return y < 2023 ? y < 1955 ? 1 : boom(l, y) : S.eco ?? 1; };
G.gov = S => S.gov ?? 50; // support of the authorities where the main centre stands, 0 to 100
G.sites = S => [S.hq, ...S.sats];
G.siteOf = (S, x) => G.sites(S).includes(x.at) ? x.at : S.hq;
G.review = (S, id, g) => { const m = c => G.where(c, yr(S.t)).months, v = g === 'intl' ? Math.max(...G.sites(S).map(m)) : m(id); return Math.max(1, v + (id === S.hq ? G.gov(S) > 75 ? -1 : G.gov(S) < 25 ? 2 : 0 : 0)); };
// costs and patients of a trial at one site; a global trial takes the average of all sites
G.siteFx = (S, x) => { const y = yr(S.t), l = (x.g === 'intl' ? G.sites(S) : [G.siteOf(S, x)]).map(c => G.where(c, y)), av = k => l.reduce((a, w) => a + w[k], 0) / l.length; return { price: av('price'), open: av('open'), data: av('data') }; };
G.fundHere = S => { const y = yr(S.t), h = G.where(S.hq, y).fund; return Math.max(h, ...S.sats.map(c => G.where(c, y).fund * .94)); }; // a laboratory abroad can do the fundamental part
G.siteInfo = (id, y = 1950) => { // used on the founding screen
  const c = G.city(id), n = rivalsIn(c.r, y), near = KK.map(k => [Math.hypot((K[k].lat - c.lat), (K[k].lon - c.lon) * Math.cos(c.lat / 57.3)), k]).sort((a, b) => a[0] - b[0])[0];
  return { cases: incid(c.r, y) * historyDx(0).reg[c.r], invest: invest(c.r, y) * (.67 + G.where(id, y).L * .48) / (1 + .06 * n), talent: c.talent, rivals: n, near: near[1], km: Math.round(near[0] * 111) };
};
G.income = S => {
  const y = yr(S.t), h = G.city(S.hq); let b = 1.5;
  for (const r of RK) b += invest(r, y) * G.reach(S, r) * (r === h.r ? (.67 + G.where(S.hq, y).L * .48) * G.economy(S) * (.85 + G.gov(S) * .003) : .8) / (1 + .06 * rivalsIn(r, y));
  const roy = S.last.roy || 0;
  return .1 * Math.pow(era(y), .95) * b * (.55 + S.rep / 62) * G.levels[S.level].inc * mod(S, 'income') + roy + (S.endow || 0) * .045 / 12;
};
/* ---------- finance ---------- */
// Simplified: rates and crashes follow the broad pattern of history, not exact figures.
const RATES = [[1950, .04], [1968, .07], [1981, .15], [1992, .08], [2004, .055], [2020, .035], [2024, .07], [2040, .05]];
const CRASHES = { 296: ['Oil crisis: markets fall', .25], 453: ['Black Monday: markets fall', .22], 632: ['The dot-com bubble bursts', .25], 705: ['Financial crisis', .35], 842: ['Pandemic: markets fall', .15] }; // month: [text, loss]
const TERM = 120;
G.debt = S => (S.loans || []).reduce((a, l) => a + l.p, 0);
G.loanPay = S => (S.loans || []).reduce((a, l) => a + l.m, 0);
G.creditLimit = S => 14 * (S.last.inc || G.income(S)) * (.4 + S.rep / 100) * (S.red > 5 ? 0 : 1);
G.rate = S => lin(RATES, Math.min(2040, yr(S.t))) + .06 * clamp(G.debt(S) / Math.max(.1, G.creditLimit(S)), 0, 1) + (S.funds < 0 ? .04 : 0);
G.loanOffer = S => { const a = Math.min(G.creditLimit(S) - G.debt(S), 6 * (S.last.inc || G.income(S))); return a < .3 ? 0 : a; };
G.CLOSE = 12; // months in the red before the board closes the centre
G.work = S => S.funds >= 0 ? 1 : S.red < 2 ? .6 : S.red < 5 ? .3 : 0; // unpaid laboratories slow down, then stop
G.local$ = S => .4 + .6 * G.where(S.hq, yr(S.t)).price; // part of each bill is paid at local prices
G.projCost = (S, id) => G.local$(S) * .0085 * T[id].sz * Math.pow(era(yr(S.t)), 1.35) * (S.disc[id] ? .4 : 1);
G.runway = S => { const net = (S.last.inc ?? G.income(S)) - (S.last.out ?? 0); return S.funds < 0 ? 0 : net >= 0 ? Infinity : S.funds / -net; };
G.deptCost = (S, d) => ({ lab: 3, ward: 2.4, out: 2, stat: 1.8 })[d] * Math.pow(1.6, S.dept[d] - 1) * G.local$(S);
G.satCost = S => 5 * Math.pow(1.6, S.sats.length) * Math.pow(era(yr(S.t)), .5);
G.upkeep = S => {
  const e = era(yr(S.t)), u = {
    'Departments': Object.entries(S.dept).reduce((a, [d, l]) => a + ({ lab: .055, ward: .04, out: .026, stat: .024 })[d] * Math.pow(1.37, l - 1), 0) * Math.pow(e, .4) * G.local$(S),
    'Scientists': S.people.reduce((a, id) => a + G.salary(S, G.person(S, id)), 0),
    'Satellite centres': S.sats.length * .05 * e,
    'Agreements': G.dealList(S).reduce((a, d) => a + G.deals[d.type].up, 0) * e,
    'Diagnosis programmes': Object.values(S.prog || {}).reduce((a, p) => a + p.n, 0) * .012 * e,
    'Clinical trials': S.last.trial || 0,
    'Research projects': S.proj.reduce((a, p) => a + G.projCost(S, p.id), 0) * (S.funds < 0 ? G.work(S) : 1),
    'Loan payments': G.loanPay(S),
  };
  return u;
};
G.salary = (S, p) => .0011 * p.b * era(yr(S.t));
G.hireCost = (S, p) => .06 * p.b * Math.pow(era(yr(S.t)), .9);
G.maxPeople = S => 2 + Math.floor(S.dept.lab / 2);
G.maxProj = S => Math.min(6, 2 + Math.floor(S.dept.lab / 4));
G.maxTrials = S => Math.min(8, 1 + Math.floor(S.dept.ward / 2) + (has(S, 'basket') ? 1 : 0));
G.maxFocus = S => Math.min(4, 1 + Math.floor(S.dept.ward / 3));
G.rp = S => 4.2 * Math.pow(1.27, S.dept.lab - 1) * (.72 + .07 * G.city(S.hq).talent) * gmod(S, 'research') * mod(S, 'research') * G.levels[S.level].res * G.work(S);
G.speed = (S, id) => { // category and people bonuses for one project
  const t = T[id]; let f = 1 + staff(S, t.cat) + (S.people.some(p => G.person(S, p).sig.includes(id)) ? .35 : 0);
  f *= gmod(S, t.cat); f *= G.isFund(t.cat) ? G.fundHere(S) : 1; f *= 1 + Math.min(.12, KK.reduce((a, k) => a + (K[k].cats.includes(t.cat) ? (deal(S, k, 'staff') ? .04 : 0) + (deal(S, k, 'joint') ? .05 : 0) : 0) + (t.by === k && deal(S, k, 'joint') ? .05 : 0), 0)); if (S.focus.some(c => t.ind?.[c] || t.fx?.[c] || t.inc?.[c])) f *= 1.2;
  return f;
};
G.cost = (S, id) => {
  const t = T[id], base = t.sz * 34 * Math.pow(1.037, Math.min(t.y, 2072) - 1950);
  if (S.disc[id]) return base * .3;
  const a = Math.max(0, S.wd[id] - S.t) / 12;
  return base * (1 + .07 * a + .006 * a * a);
};
G.status = (S, id) => has(S, id) ? 'known' : !T[id].pre.every(p => has(S, p)) ? 'locked' : (T[id].dt || 0) > S.data ? 'data' : 'open';
G.wardCap = S => 10 * Math.pow(1.29, S.dept.ward - 1) * gmod(S, 'enrol') * mod(S, 'enrol') * G.work(S) * (1 + .06 * S.sats.length);
G.pool = (S, c) => { // patients per month who could join a trial
  const y = yr(S.t); let n = 0;
  for (const r of RK) n += casesOf(r, c, y) * G.dxShare(S, r) * 1000 / 12 * G.reach(S, r);
  const rare = clamp(.03 / Math.sqrt(C[c].share), .08, .6); // rare cancers concentrate in specialist centres
  return n * rare * .5 * (S.focus.includes(c) ? 1.8 : 1) * S.comp.reduce((a, x) => x.c === c && x.until > S.t ? a * .55 : a, 1);
};
// What the laboratory believes about a drug in a cancer. The estimate sharpens with the data office and biology.
G.guess = (S, id, c) => {
  let h = 7; for (const x of id + c) h = (h * 31 + x.charCodeAt(0)) % 9973;
  const e = G.eff(id, c), noise = (h / 9973 - .5) * .22 * clamp(1.1 - S.dept.stat * .12, 0, 1);
  return Math.max(0, e + noise * (e ? Math.min(.6, .15 + e * 4) : .28));
};
G.signal = (S, id, c) => {
  const v = G.guess(S, id, c); return v > .2 ? 4 : v > .1 ? 3 : v > .045 ? 2 : v > .015 ? 1 : 0;
};
G.signalNames = ['No rationale', 'Faint signal', 'Moderate signal', 'Good signal', 'Strong signal'];
G.designs = {
  lean: { n: 'Single-arm', d: 'Few patients, no control group, more false answers', need: .6, cost: .9, p: -.13, speed: 1 },
  std: { n: 'Randomised', d: 'The standard design', need: 1, cost: 1, p: 0, speed: 1 },
  intl: { n: 'International', d: 'Many sites, reliable, expensive. Needs a satellite or a joint programme', need: 1.4, cost: 1.25, p: .09, speed: 1.7 },
};
G.need = (tr, ph) => T[tr.d].uni ? [80, 500, 3000][ph - 1] : Math.round([20, 70, C[tr.c].share < .01 ? 140 : 240][ph - 1] * G.designs[tr.g].need);
G.odds = (S, tr, ph, e = G.eff(tr.d, tr.c)) => { // pass a guess as e to get what the player may know
  if (T[tr.d].uni) return clamp([.9, .72, .7][ph - 1] + (S.data - 2200) / 20000, .5, .95);
  const q = 1 - Math.exp(-e * 20), m = gmod(S, 'trial') * mod(S, 'trial');
  return clamp((ph === 1 ? .9 : ph === 2 ? .07 + .8 * q : .12 + .76 * q) * (.6 + .4 * m) + (ph > 1 ? G.designs[tr.g].p : 0), .02, .97);
};
G.perPatient = S => .009 * era(yr(S.t)) * gmod(S, 'cost') * mod(S, 'cost');
G.goal = S => { // progress towards the universal therapy
  const seen = new Set(), go = id => { if (!seen.has(id)) { seen.add(id); T[id].pre.forEach(go); } }; go('UNI');
  let a = 0, b = 0; for (const id of seen) { b += T[id].sz; if (has(S, id)) a += T[id].sz; }
  return { f: a / b, ids: [...seen], next: [...seen].filter(id => ['open', 'data'].includes(G.status(S, id))) };
};
const activeC = (S, k) => K[k].from <= yr(S.t);
G.active = activeC;

/* ---------- agreements with other centres ---------- */
// y: years, renewed unless stopped · min: trust needed · cost and up: signing and monthly cost (scaled by era) · trust: gained each month
G.deals = {
  data: { n: 'Data sharing', i: 'database', y: 5, min: 0, cost: .1, up: .006, trust: .3, d: 'Both centres share patient records every month.' },
  staff: { n: 'Scientist exchange', i: 'users', y: 3, min: 12, cost: .2, up: .014, trust: .25, d: 'Researchers work in both places. Projects in their strong fields run faster.' },
  care: { n: 'Care network', i: 'heartbeat', y: 8, min: 18, cost: .7, up: .028, trust: .15, d: 'Train their doctors and treat patients together. More people in their region are found and cured.' },
  joint: { n: 'Joint research', i: 'microscope', y: 6, min: 30, cost: .5, up: .032, trust: .15, d: 'One plan, shared discoveries, joint papers and global trials.' },
};
const deal = (S, k, type) => { const d = S.deal?.[k]; return d && (type ? d[type] : Object.keys(d).length > 0); };
G.dealList = S => Object.entries(S.deal || {}).flatMap(([k, o]) => Object.entries(o).map(([type, d]) => ({ k, type, d })));
G.maxDeals = S => 3 + Math.floor(S.dept.out / 3);
G.dealCost = (S, type) => G.deals[type].cost * Math.pow(era(yr(S.t)), .9);
G.canGlobal = S => S.sats.length > 0 || G.dealList(S).some(d => d.type === 'joint' || d.type === 'care');
G.fix = S => { // games saved before agreements had a term
  S.pubs ??= []; S.read ??= {}; if (S.deal) return; S.deal = {};
  for (const k in S.pact || {}) if (S.pact[k]) S.deal[k] = { [S.pact[k] === 'joint' ? 'joint' : 'staff']: { t0: S.t, until: S.t + 60, rec: 0, pap: 0, tech: 0 } };
  delete S.pact; delete S.share; delete S.camp; S.queue = S.queue.filter(q => !q.c);
};
G.found = S => { let a = 0, b = 0; const y = yr(S.t); for (const r of RK) { a += G.diagnosed(S, r, y); b += G.allCases(S, r, y); } return a / b; };
G.stars = S => [2e3, 15e3, 5e4, 11e4, 18e4].filter(x => S.saved + (S.over?.future || 0) >= x).length; // up to five, for lives saved

/* ---------- player actions: each returns an error text or nothing ---------- */
const A = G.act = {};
const pay = (S, n) => { if (S.funds < n) return 'Not enough funds.'; S.funds -= n; S.spent += n; };
A.start = (S, id) => {
  if (S.proj.some(p => p.id === id)) return 'Already in progress.';
  if (S.funds < 0) return 'No money for new projects. Pay your debts first.';
  if (S.proj.length >= G.maxProj(S)) return 'All project teams are busy. Stop a project or expand the laboratories.';
  const s = G.status(S, id); if (s === 'known') return 'Already discovered.'; if (s === 'locked') return 'Prerequisites are missing.'; if (s === 'data') return `Needs ${G.num(T[id].dt * 1000)} patient records.`;
  S.proj.push({ id, p: S.last['p_' + id] || 0 });
};
A.borrow = S => { const a = G.loanOffer(S); if (!a) return 'The bank will not lend you more.'; const r = G.rate(S), q = r / 12; (S.loans ??= []).push({ p: a, r, m: a * q / (1 - Math.pow(1 + q, -TERM)) }); S.funds += a; note(S, 'bank', `Bank loan of ${G.money(a)} at ${(r * 100).toFixed(1)}%.`); return { ok: `${G.money(a)} at ${(r * 100).toFixed(1)}% a year` }; };
A.repay = S => { const l = (S.loans || []).slice().sort((a, b) => b.r - a.r)[0]; if (!l) return 'You have no loans.'; const a = Math.min(l.p, S.funds); if (a <= 0) return 'Not enough funds.'; S.funds -= a; if (a >= l.p - 1e-9) S.loans = S.loans.filter(x => x !== l); else { l.m *= (l.p - a) / l.p; l.p -= a; } return { ok: `${G.money(a)} paid back` }; };
A.invest = S => { const a = S.funds * .25; if (a < .5) return 'Not enough funds.'; S.funds -= a; S.endow = (S.endow || 0) + a; return { ok: `${G.money(a)} invested` }; };
A.withdraw = S => { const a = S.endow || 0; if (a <= 0) return 'Nothing is invested.'; S.funds += a; S.endow = 0; return { ok: `${G.money(a)} back in cash` }; };
A.stop = (S, id) => { const p = S.proj.find(p => p.id === id); if (p) S.last['p_' + id] = p.p; S.proj = S.proj.filter(p => p.id !== id); };
A.upgrade = (S, d) => { if (S.dept[d] >= 20) return 'Fully expanded.'; const e = pay(S, G.deptCost(S, d)); if (e) return e; S.dept[d]++; };
A.reduce = (S, d) => { if (S.dept[d] <= 1) return 'Already at the minimum.'; S.dept[d]--; S.funds += G.deptCost(S, d) * .3; S.rep = Math.max(0, S.rep - 2); };
A.sat = (S, city) => { if (S.hq === city || S.sats.includes(city)) return 'You are already there.'; if (S.sats.length >= 8) return 'Eight satellites are the most you can run.'; const e = pay(S, G.satCost(S)); if (e) return e; S.sats.push(city); note(S, 'me', `A satellite centre opens in ${G.city(city).n}.`); };
A.focus = (S, c) => { if (S.focus.includes(c)) { S.focus = S.focus.filter(x => x !== c); return; } if (S.focus.length >= G.maxFocus(S)) return `You can focus on ${G.maxFocus(S)} patient ${G.maxFocus(S) > 1 ? 'groups' : 'group'} now. Expand the wards for more.`; S.focus.push(c); };
A.trial = (S, d, c, g = 'std', at) => {
  if (!has(S, d) || !(T[d].ind || T[d].uni)) return 'You have not developed this drug.';
  if (S.appr[d + '|' + c]) return 'Already approved for these patients.';
  if (S.trials.some(x => x.d === d && x.c === c)) return 'This trial is already running.';
  if (S.trials.length >= G.maxTrials(S)) return 'All trial teams are busy. Expand the wards.';
  if (g === 'intl' && !S.sats.length && !G.canGlobal(S)) return 'A global trial needs a satellite, joint research or a care network.';
  if (S.funds < 0) return 'Pay your debts first.';
  const site = at && G.sites(S).includes(at) ? at : S.hq;
  S.trials.push({ id: ++S.tid, d, c, g, at: site, hold: T[d].uni ? 0 : G.review(S, site, g), ph: 1, en: 0, wait: 0, t0: S.t });
};
A.endTrial = (S, id) => { S.trials = S.trials.filter(x => x.id !== id); S.rep = Math.max(0, S.rep - 1); };
G.candidates = S => { const y = yr(S.t); return [...G.people.filter(p => p.from <= y && y < p.to), ...S.fict.filter(p => !p.gone)].filter(p => !S.people.includes(p.id) && !S.last['no_' + p.id]); };
A.hire = (S, id) => { const p = G.person(S, id); if (S.people.length >= G.maxPeople(S)) return 'No free position. Expand the laboratories.'; if (S.rep < p.rep) return `Needs a reputation of ${p.rep}.`; const e = pay(S, G.hireCost(S, p)); if (e) return e; S.people.push(id); note(S, 'me', `${p.n} joins ${S.name}.`); };
A.fire = (S, id) => { S.people = S.people.filter(x => x !== id); };
A.sign = (S, k, type, free) => {
  const D = G.deals[type]; if (deal(S, k, type)) return 'This agreement is already running.'; if (!activeC(S, k)) return 'This centre does not exist yet.';
  if (!free && S.rel[k] < D.min) return `Needs trust of ${D.min}.`; if (G.dealList(S).length >= G.maxDeals(S)) return 'Your outreach office cannot manage more agreements.';
  if (!free) { const e = pay(S, G.dealCost(S, type)); if (e) return e; }
  (S.deal[k] ??= {})[type] = { t0: S.t, until: S.t + D.y * 12, rec: 0, pap: 0, tech: 0 }; S.rel[k] = Math.min(100, S.rel[k] + 4);
  if (type === 'joint' || type === 'staff') for (const id in S.abs) if (T[id].by === k) S.abs[id] = Math.min(S.abs[id], S.t + 2);
  note(S, 'pact', `${D.n} with ${K[k].s} begins, for ${D.y} years.`); return { ok: `${D.n} runs for ${D.y} years` };
};
A.unsign = (S, k, type) => { const d = deal(S, k, type); if (!d) return; delete S.deal[k][type]; S.rel[k] = Math.max(-100, S.rel[k] - 8); note(S, 'event', `${G.deals[type].n} with ${K[k].s} ends early.`); };
A.renew = (S, k, type) => { const d = deal(S, k, type); if (d) d.stop = !d.stop; };
const publish = (S, n, k, id) => { S.pubs.unshift({ t: S.t, n, k, id }); S.last.pub = n; };
G.lower = x => x.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
const partners = S => { // agreements work every month
  for (const { k, type, d } of G.dealList(S)) {
    const D = G.deals[type]; S.rel[k] = Math.min(100, S.rel[k] + D.trust);
    if (type === 'data' || type === 'joint' || type === 'care') { const g = Math.min(S.data * .0006 + .002, K[k].power * .0007 * era(yr(S.t))) * (type === 'data' ? 1 : .4); S.data += g; d.rec += g; }
    if (type === 'joint' && (S.t - d.t0) % 20 === 19) {
      const p = S.proj.filter(p => K[k].cats.includes(T[p.id].cat))[0] || S.proj[0], known = TK.filter(id => has(S, id) && K[k].cats.includes(T[id].cat)).sort((a, b) => S.know[b] - S.know[a])[0], id = p?.id || known; d.pap++; praise(S, 1); if (p) p.p += G.cost(S, p.id) * .06;
      if (id) publish(S, `${T[id].n}: a joint study`, k, id);
    }
    if (S.t < d.until) continue;
    if (d.stop || S.funds < 0) { delete S.deal[k][type]; note(S, 'pact', `${D.n} with ${K[k].s} is complete.${d.rec ? ` ${G.num(d.rec * 1000)} records shared.` : ''}${d.pap ? ` ${d.pap} joint papers.` : ''}`); }
    else { d.until += D.y * 12; note(S, 'pact', `${D.n} with ${K[k].s} is renewed for ${D.y} years.`); }
  }
};
A.paper = (S, id, how) => {
  const p = G.papers.find(p => p.id === id); if (!p || S.read[id] || p.t > S.t) return; if (S.t - p.t > G.FRESH) return 'This work is already common knowledge.'; S.read[id] = how;
  if (how === 'lab') { const l = p.link.filter(x => T[x] && !has(S, x)); if (l[0]) { G.apply(S, { tech: { [l[0]]: .25 } }); return { ok: `${T[l[0]].n}: 25% of the work is done` }; } S.mods.push({ k: 'research', f: 1.08, until: S.t + 18 }); return { ok: 'Research runs 8% faster for 18 months' }; }
  if (how === 'care') { S.mods.push({ k: 'care', f: 1.25, until: S.t + 36 }); return { ok: 'Your patients get better care for three years' }; }
  if (p.k && activeC(S, p.k)) { S.rel[p.k] = Math.min(100, S.rel[p.k] + 10); return { ok: `Trust of ${K[p.k].s} +10` }; } G.apply(S, { rel: 3 }); return { ok: 'Trust of all centres +3' };
};
G.FRESH = 60; // months during which a paper is news
G.progCost = (S, r) => 1.6 * Math.pow(era(yr(S.t)), .9) * (1 + .35 * (S.prog?.[r]?.n || 0));
G.govCost = S => .5 * Math.pow(era(yr(S.t)), .9) * G.local$(S);
A.ministry = S => { if (S.t < (S.last.min || 0)) return 'The next meeting is not due yet.'; if (G.gov(S) >= 100) return 'Support cannot be higher.'; const e = pay(S, G.govCost(S)); if (e) return e; S.last.min = S.t + 24; S.gov = Math.min(100, G.gov(S) + 12); note(S, 'gov', `${S.name} trains doctors and nurses for the ministry.`); return { ok: 'Support of the authorities +12' }; };
A.programme = (S, r) => { const p = S.prog?.[r]; if (p?.n >= 8) return 'This region has eight programmes, the maximum.'; if (p?.until > S.t) return 'The last programme is still being set up.'; const e = pay(S, G.progCost(S, r)); if (e) return e; (S.prog ??= {})[r] = { n: (p?.n || 0) + 1, until: S.t + 18 }; praise(S, 1.5); measure(S); note(S, 'me', `Early-diagnosis programme starts in ${R[r].n}.`); return { ok: 'More patients will be found in time' }; };
G.grantOdds = S => {
  const g = S.grant; if (!g) return null;
  const mine = (S.funds < 0 ? -18 : 0) + S.rep * .75 + Math.min(24, TK.filter(id => T[id].cat === g.cat && has(S, id)).length * 1.6) + S.dept.stat * 2;
  const f = s => Math.exp(s / 16), others = g.riv.reduce((a, r) => a + f(r.s), 0);
  const p = g.riv.map(r => r.k).filter(k => S.rel[k] >= 8).sort((a, b) => S.rel[b] - S.rel[a])[0];
  const ps = p && g.riv.find(r => r.k === p).s;
  return { solo: clamp(f(mine) / (f(mine) + others), .02, .95), partner: p, joint: p ? clamp(f(Math.max(mine, ps) + 12) / (f(Math.max(mine, ps) + 12) + others - f(ps)), .05, .96) : 0 };
};
A.bid = (S, how) => {
  const g = S.grant; if (!g) return; const o = G.grantOdds(S); S.grant = null; if (how === 'pass') return;
  const win = rnd(S) < (how === 'joint' ? o.joint : o.solo), a = g.amt * (how === 'joint' ? .6 : 1);
  if (how === 'joint') S.rel[o.partner] = Math.min(100, S.rel[o.partner] + 10);
  if (win) { S.funds += a; praise(S, 1.5); note(S, 'fund', `You win ${G.money(a)} from the ${g.n}${how === 'joint' ? `, together with ${K[o.partner].s}` : ''}.`); return { ok: `Grant won: ${G.money(a)}` }; }
  const w = pick(S, g.riv).k; note(S, 'comp', `${K[w].s} wins the grant of the ${g.n}.`); return { ok: `${K[w].s} wins this grant.` };
};
A.bubble = (S, id) => {
  const b = S.bub.find(b => b.id === id); if (!b) return; S.bub = S.bub.filter(x => x !== b);
  if (b.k === 'fund') { const a = Math.max(.25, G.income(S) * 1.3); S.funds += a; return { ok: `${b.x}: +${G.money(a)}` }; }
  if (b.k === 'data') { const a = S.data * .005 + .06; S.data += a; return { ok: `${b.x}: +${G.num(a * 1000)} records` }; }
  if (!S.proj.length) { S.rep += .5; return { ok: `${b.x}. With no project running it only earns a little reputation.` }; }
  S.proj[0].p += G.rp(S) * 2.2; return { ok: `${b.x}: ${T[S.proj[0].id].n} moves forward` };
};
G.apply = (S, e) => {
  if (e.f) { const a = e.f * Math.max(.25, G.income(S)) * .8; S.funds += a; }
  if (e.fx) S.funds -= e.fx;
  if (e.rep > 0) praise(S, e.rep); else if (e.rep) S.rep = Math.max(0, S.rep + e.rep);
  if (e.data) S.data += S.data * e.data;
  if (e.rel) for (const k of KK) if (activeC(S, k)) S.rel[k] = clamp(S.rel[k] + e.rel, -100, 100);
  for (const k in e.relc || {}) S.rel[k] = clamp(S.rel[k] + e.relc[k], -100, 100);
  for (const id in e.tech || {}) if (!has(S, id)) { const p = S.proj.find(p => p.id === id), a = e.tech[id] * G.cost(S, id); if (p) p.p += a; else S.last['p_' + id] = (S.last['p_' + id] || 0) + a; }
  if (e.mod) S.mods.push({ k: e.mod[0], f: e.mod[1], until: S.t + e.mod[2] });
  if (e.gov) S.gov = clamp(G.gov(S) + e.gov, 0, 100);
  if (e.sign) A.sign(S, ...e.sign, true);
  if (e.comp) S.comp.push({ ...e.comp, until: S.t + 30 });
  if (e.wd) S.wd[e.wd[0]] = Math.max(S.t + 3, S.wd[e.wd[0]] + e.wd[1]);
  if (e.calm) { const c = (S.crises || []).filter(c => c.id === e.cid)[0]; if (c) { c.until = S.t + Math.round((c.until - S.t) * (1 - e.calm)); S.mods.forEach(m => { if (m.cid === c.id) m.until = c.until; }); } }
  if (e.cut) { const d = Object.keys(S.dept).sort((a, b) => S.dept[b] - S.dept[a])[0]; if (S.dept[d] > 1) A.reduce(S, d); if (S.trials.length) { const x = S.trials.filter(x => !T[x.d].uni).pop(); if (x) A.endTrial(S, x.id); } }
  if (e.loan) A.borrow(S);
  if (e.lose) { S.people = S.people.filter(p => p !== e.lose); S.last['no_' + e.lose] = 1; }
};
A.answer = (S, i) => { const q = S.queue.shift(); if (q) { G.apply(S, q.ch[i][1]); note(S, 'event', `${q.n}: ${q.ch[i][0].toLowerCase()}.`); } };

/* ---------- one month ---------- */
const learn = (S, id, own) => {
  if (has(S, id)) return; S.know[id] = S.t; delete S.abs[id]; delete S.last['p_' + id]; S.proj = S.proj.filter(p => p.id !== id);
  if (T[id].rep) praise(S, T[id].rep * (own ? 1 : .4));
};
const discover = (S, id, by) => {
  const lead = S.wd[id] - S.t; S.disc[id] = { t: S.t, by };
  if (by === 'me') {
    S.firsts++; praise(S, 1.2 + T[id].sz * .8 + clamp(lead / 24, 0, 4)); learn(S, id, true);
    note(S, 'first', `${S.name} is first: ${T[id].n}${lead > 11 ? `, ${Math.round(lead / 12)} ${Math.round(lead / 12) > 1 ? 'years' : 'year'} ahead of history` : ''}.`, id);
    if (lead > 0) { // an early discovery pulls the rest of the field forward
      for (const d of TK) if (T[d].pre.includes(id) && !S.disc[d]) S.wd[d] = Math.max(S.t + 18, S.wd[d] - lead * .25);
      for (const c in T[id].ind || {}) S.wi[id + '|' + c] = Math.max(S.t + 66, S.wi[id + '|' + c] - lead * .4);
    }
    S.last.found = id; publish(S, `${T[id].n}: first report`, null, id); for (const k of KK) S.rel[k] = Math.min(100, S.rel[k] + 1);
    for (const { k, type, d } of G.dealList(S)) if (type === 'joint' && K[k].cats.includes(T[id].cat)) d.tech++;
  } else {
    if (S.proj.some(p => p.id === id)) S.last.scooped = id;
    S.abs[id] = S.t + (deal(S, by, 'joint') || deal(S, by, 'staff') ? 3 : S.last.scooped === id || deal(S, by) ? 8 : Math.max(10, 34 - S.dept.stat - S.rel[by] / 8));
    if (deal(S, by, 'joint')) deal(S, by, 'joint').tech++;
    note(S, 'world', `${K[by].s}: ${T[id].n}.`, id);
  }
};
const approve = (S, key, by) => {
  const [d, c] = key.split('|'); S.appr[key] = { t: S.t, by }; const e = G.eff(d, c);
  if (by === 'me') {
    praise(S, 2.5 + e * 9); S.funds += .8 * Math.pow(era(yr(S.t)), .8);
    note(S, 'appr', `Your trials succeed: ${T[d].n} approved for ${C[c].s.toLowerCase()} patients.`.replace(/for (all|aml|cml|nhl) /, (_, x) => `for ${x.toUpperCase()} `).replace('hodgkin', 'Hodgkin'), d); S.last.approved = key; publish(S, `${T[d].n} in ${G.lower(C[c].n).replace('hodgkin', 'Hodgkin')}: phase III results`, null, d);
  } else {
    note(S, 'wappr', `${T[d].n} approved for ${C[c].n}.`, d);
    const mine = S.trials.find(x => x.d === d && x.c === c); if (mine) { S.trials = S.trials.filter(x => x !== mine); S.data += mine.en / 1000; note(S, 'wappr', `${T[d].n} is proven elsewhere, so patients get it now. Your trial closes and its data are pooled.`); }
  }
};
G.uniPhase = ['Phase I: dose and safety', 'Phase II: basket of tumour types', 'Phase III: worldwide, against best care'];
const measure = S => {
  const disc = id => S.disc[id]?.t, surv = survival(S.t, disc, k => S.appr[k]?.t), prev = prevent(S.t, disc);
  dxNow.delete(S); const dn = G.dx(S).reg, dh = historyDx(S.t).reg; // finding more patients than history did means treating more of them
  const w = world(S.t, surv, prev, r => Math.min(.95, (G.reach(S, r) * .45 + KK.reduce((a, k) => a + (K[k].r === r && deal(S, k, 'care') ? .06 : 0), 0)) * mod(S, 'care')), r => clamp(Math.pow(dn[r] / dh[r], .7), .7, 1.8)), h = G.history(S.t);
  S.now = { surv, reg: w.reg, glob: w.glob, can: w.can, cut: w.cut, hglob: h.glob, dead: w.dead, hdead: h.dead };
  return w;
};
const eventFor = S => {
  const y = Math.floor(yr(S.t)), m = S.t % 12 + 1, e = G.events.find(e => e.y === y && e.m === m);
  if (e) S.queue.push({ n: e.n, d: e.d, ch: e.ch, hist: y < 2026 });
  if (y >= 2034 && G.scifi && S.t >= (S.nextSci ??= S.t + 3 + Math.floor(rnd(S) * 8)) && !S.queue.length) {
    S.sci ??= {}; const l = G.scifi.filter(e => !S.sci[e.id] && (!e.after || S.sci[e.after] < S.t - 7)), busy = (S.crises || []).length, fit = busy ? l.filter(e => !e.cr) : l;
    S.nextSci = S.t + 8 + Math.floor(rnd(S) * 7);
    const next = fit.filter(e => e.after), e = next.length && rnd(S) < .6 ? pick(S, next) : fit.length ? pick(S, fit) : null;
    if (e) {
      S.sci[e.id] = S.t; if (e.cr) { const until = S.t + e.cr.m; (S.crises ??= []).push({ id: e.id, until }); e.cr.mods.forEach(([k, f]) => S.mods.push({ k, f, until, cid: e.id })); if (e.cr.crash && S.endow) S.endow *= 1 - e.cr.crash; }
      S.queue.push({ n: e.n, d: e.d, ch: e.ch.map(([t, x]) => [t, x.calm ? { ...x, cid: e.id } : x]), sci: e.id }); return;
    }
  }
  if (S.t >= (S.nextGov ??= S.t + 14 + Math.floor(rnd(S) * 14)) && !S.queue.length) {
    S.nextGov = S.t + 38 + Math.floor(rnd(S) * 30); const w = G.where(S.hq, y), ec = G.economy(S), l = G.localEvents.filter(e => y >= (e.from || 0) && (e.rich == null || (e.rich ? w.L > .6 : w.L < .45)) && (!e.bad || ec < .9) && (!e.good || ec > 1.05) && (!e.trial || S.trials.length) && !(S.last['lo_' + e.id] > S.t - 260)), must = l.filter(e => e.bad), e = must.length ? pick(S, must) : l.length ? pick(S, l) : null;
    if (e) { S.last['lo_' + e.id] = S.t; const f = t => t.replace('{who}', w.agency === 'Ministry of Health' ? 'The Ministry of Health' : w.agency).replace('{land}', w.n); S.queue.push({ n: f(e.n), d: f(e.d), ch: e.ch, gov: 1, city: S.hq }); return; }
  }
  if (S.t >= S.nextRival && !S.queue.length) {
    S.nextRival = S.t + 20 + Math.floor(rnd(S) * 22); const act = KK.filter(k => activeC(S, k)), k = pick(S, act), n = K[k].s, c = S.trials.length && rnd(S) < .7 ? pick(S, S.trials).c : S.focus[0] || 'BRE', cost = G.income(S) * 2.5;
    const want = ['care', 'joint', 'staff', 'data'].find(t => !deal(S, k, t) && S.rel[k] >= G.deals[t].min - 8);
    if (want && G.dealList(S).length < G.maxDeals(S) && rnd(S) < .45) { const D = G.deals[want]; S.queue.push({ n: `${n} offers an agreement`, d: `${D.n} for ${D.y} years. ${D.d}`, ch: [['Sign it', { sign: [k, want] }], ['Not now', {}]], c: k }); return; }
    const own = TK.filter(id => T[id].by === k && !S.disc[id] && G.status(S, id) === 'open' && S.wd[id] - S.t < 130).sort((a, b) => S.wd[a] - S.wd[b])[0];
    if (own && S.rel[k] > -10 && rnd(S) < .55) S.queue.push({ n: `${n} proposes a joint project`, d: `They are working on ${T[own].n.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())} and offer to share the load.`, ch: [['Work together', { tech: { [own]: .4 }, wd: [own, -8], relc: { [k]: 14 } }], ['Send them our records', { wd: [own, -8], relc: { [k]: 8 }, rep: 1 }], ['Decline politely', { relc: { [k]: -2 }}]], c: k });
    else if (S.people.length && rnd(S) < .3 && S.rel[k] < 25) { const p = G.person(S, pick(S, S.people)); S.queue.push({ n: `${n} invites your scientist`, d: `${p.n} has an offer with a larger laboratory.`, ch: [['Share the post between both centres', { relc: { [k]: 12 }, mod: ['research', .95, 18] }], ['Match the offer', { fx: Math.min(G.hireCost(S, p) * .8, cost * 2) }], ['Let them go with thanks', { lose: p.id, relc: { [k]: 15 } }]], c: k }); }
    else if (rnd(S) < .6) S.queue.push({ n: `${n} asks for help`, d: `Its wards are full, and people in ${K[k].city} wait months for treatment.`, ch: [['Treat them in our wards', { fx: cost * .5, rep: 4, relc: { [k]: 12 }, data: .01 }], ['Send doctors for a year', { mod: ['research', .95, 12], rep: 3, relc: { [k]: 14 } }], ['We are full too', { relc: { [k]: -2 } }]], c: k });
    else if (c !== '*') S.queue.push({ n: `${n} studies the same patients`, d: `${n} opens a similar study for people with ${C[c].n.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase()).replace('hodgkin', 'Hodgkin')}. There are not enough patients for both.`, ch: [['Merge the two studies', { relc: { [k]: 16 }, data: .015, f: -.8 }], ['Test different questions', { relc: { [k]: 6 }, data: .005 }], ['Run both separately', { comp: { c, by: k } }]], c: k });
  }
};
G.step = S => {
  if (S.over) return; G.fix(S); S.t++; delete S.last.pub; delete S.last.mile; const y = yr(S.t); delete S.last.found; delete S.last.approved; delete S.last.scooped;
  S.mods = S.mods.filter(m => m.until > S.t); if (S.crises?.length) S.crises = S.crises.filter(c => c.until > S.t); S.comp = S.comp.filter(m => m.until > S.t);
  // the world discovers, publishes and approves
  for (const id of TK) if (!S.disc[id]) {
    const k = T[id].by, d = S.wd[id] - S.t;
    if (d < 144 && d > 0) S.wd[id] += (deal(S, k, 'joint') ? -.22 : 0) + (deal(S, k, 'staff') ? -.1 : 0) - (S.rel[k] > 0 ? S.rel[k] / 1500 : 0);
    if (S.wd[id] <= S.t && T[id].pre.every(p => S.disc[p] && S.disc[p].t < S.t - 5)) discover(S, id, k);
  }
  for (const id in S.abs) if (S.abs[id] <= S.t && T[id].pre.every(p => has(S, p))) learn(S, id);
  for (const key in S.wi) if (S.wi[key] <= S.t && !S.appr[key]) { const d = key.slice(0, key.indexOf('|')); if (S.disc[d] && S.disc[d].t < S.t - 11) approve(S, key, S.disc[d].by === 'me' ? 'world' : S.disc[d].by); }
  // research
  if (S.proj.length) { const r = G.rp(S) / S.proj.length; for (const p of [...S.proj]) { p.p += r * G.speed(S, p.id) * (S.proj.length > 1 ? 1.04 : 1); if (p.p >= G.cost(S, p.id)) { if (S.disc[p.id]) { learn(S, p.id); note(S, 'me', `Mastered: ${T[p.id].n}.`, p.id); } else discover(S, p.id, 'me'); } } }
  // trials
  const cap = G.wardCap(S), busy = S.trials.filter(x => !x.wait && !x.hold).length; let spend = 0, en = 0, rec = 0;
  for (const x of [...S.trials]) {
    if (x.hold > 0) { x.hold--; x.rate = 0; continue; } // the authorities read the plan
    if (x.wait) { if (--x.wait) continue;
      const ok = rnd(S) < G.odds(S, x, x.ph); S.data += x.en / 1000 * .5;
      if (!ok) { S.trials = S.trials.filter(z => z !== x); S.rep = Math.max(0, S.rep - (x.g === 'lean' ? 1.5 : .5)); S.last['f_' + x.d + '|' + x.c] = S.t; note(S, 'fail', `${T[x.d].n} for ${x.c === '*' ? 'all cancers' : C[x.c].s}: phase ${'I'.repeat(x.ph)} ${x.ph === 1 ? 'stops because of toxicity' : 'shows too little benefit'}.`, x.d); if (T[x.d].uni) S.queue.push({ n: 'The universal therapy fails a trial', d: 'Some tumours escaped. The data show how, and the next version can start at once.', ch: [['Learn and try again', { data: .06 }]] }); continue; }
      if (x.ph === 3) { S.trials = S.trials.filter(z => z !== x); if (T[x.d].uni) { finish(S, 'win'); return; } approve(S, x.d + '|' + x.c, 'me'); continue; }
      x.ph++; x.en = 0; continue;
    }
    const uni = T[x.d].uni, pool = uni ? cap * 2 : G.pool(S, x.c), g = G.designs[x.g], w = G.siteFx(S, x);
    const n = Math.min(cap / Math.max(1, busy) * (uni ? 2 : 1), pool * w.open) * g.speed; x.rate = n; x.en += n; en += n; rec += n * w.data; spend += n * G.perPatient(S) * w.price * g.cost * (x.ph === 1 ? 1.6 : 1);
    if (x.en >= G.need(x, x.ph)) x.wait = Math.max(2, 7 - Math.floor(S.dept.stat / 3));
  }
  S.patients += en; S.data += (rec * .8 + cap * 1.4) / 1000 * gmod(S, 'data') * (.85 + .04 * S.dept.stat);
  // money
  S.last.trial = spend; S.last.roy = 0;
  for (const key in S.appr) { const a = S.appr[key]; if (a.by === 'me' && S.t - a.t < 180) { const [d, c] = key.split('|'); S.last.roy += .12 * Math.pow(era(y), .9) * (.15 + G.eff(d, c)) * Math.sqrt(C[c].share * 12); } }
  const inc = G.income(S), out = Object.values(G.upkeep(S)).reduce((a, b) => a + b, 0); S.funds += inc - out; S.last.inc = inc; S.last.out = out;
  for (const l of S.loans || []) l.p = l.p * (1 + l.r / 12) - l.m;
  if (S.loans?.length) S.loans = S.loans.filter(l => l.p > 1e-6);
  if (S.endow) { S.endow *= 1 + .02 / 12; if (CRASHES[S.t]) { const [x, f] = CRASHES[S.t], a = S.endow * f; S.endow -= a; note(S, 'bank', `${x}. Your endowment loses ${G.money(a)}.`); } }
  if (S.funds < 0) { S.funds *= 1.012; S.rep = Math.max(0, S.rep - .5); }
  if (S.t % 3 === 0) (S.cash ??= []).push([S.t, +S.funds.toFixed(2), +G.debt(S).toFixed(2)]);
  S.red = S.funds < 0 ? S.red + 1 : 0;
  if (S.red && S.red % 3 === 0 && S.people.length) { const p = S.people.map(id => G.person(S, id)).sort((a, b) => b.b - a.b)[0]; S.people = S.people.filter(x => x !== p.id); note(S, 'fail', `${p.n} leaves. You could not pay the salary.`); S.last.left = p.n; }
  if (S.red === 1) S.queue.push({ n: 'The bank is worried', d: `You cannot pay your bills. Work slows down, then stops. After ${G.CLOSE} months in the red the centre closes.`, ch: [...(Math.max(...Object.values(S.dept)) > 1 || S.trials.length ? [['Close a department and a trial', { cut: 1 }]] : []), ...(G.loanOffer(S) > -S.funds ? [['Take a bank loan', { loan: 1 }]] : []), ['Beg an old donor for help', { f: 5, rep: -9 }]] });
  if (S.red >= G.CLOSE) return finish(S, 'broke');
  if (S.rep > 25) S.rep -= .015 + (S.rep - 25) * .0028;
  // people
  for (const id of [...S.people]) { const p = G.person(S, id); if (y >= p.to) { S.people = S.people.filter(x => x !== id); note(S, 'me', `${p.n} retires from ${S.name}.`); } }
  if (y >= 2026 && S.t % 6 === 0) { // fictional generation
    S.fict.forEach(p => { if (y > p.to || (!S.people.includes(p.id) && S.t - p.born > 72)) p.gone = 1; });
    if (S.fict.filter(p => !p.gone && !S.people.includes(p.id)).length < 9) for (let i = 0; i < (S.fict.length ? 1 : 7); i++) {
      const cat = i < 8 && !S.fict.length ? G.catOrder[i] : pick(S, G.catOrder), b = 16 + Math.floor(rnd(S) * 16), soon = TK.filter(id => T[id].cat === cat && T[id].fut && !S.disc[id]);
      S.fict.push({ id: 'x' + S.fict.length, n: pick(S, G.fictFirst) + ' ' + pick(S, G.fictLast), from: y, to: Math.floor(y) + 14 + Math.floor(rnd(S) * 16), cat, b, sig: soon.length ? [pick(S, soon)] : [], rep: Math.round(b * 1.1), d: pick(S, G.fictNote[cat]) + '.', fict: 1, born: S.t });
    }
  }
  for (const k of KK) S.rel[k] *= deal(S, k) ? 1 : .998;
  partners(S);
  // calls, surprises, gifts
  if (S.grant && S.grant.until <= S.t) S.grant = null;
  if (!S.grant && S.t >= S.nextGrant) {
    const f = pick(S, G.funders.filter(f => f[0] <= y && y < f[1])), cat = pick(S, G.catOrder), act = KK.filter(k => activeC(S, k));
    const riv = act.map(k => ({ k, s: K[k].power * 7 + (K[k].cats.includes(cat) ? 12 : 0) + rnd(S) * 14 + Math.min(18, (y - 1950) * .3) })).sort((a, b) => b.s - a.s).slice(0, 3);
    S.grant = { n: f[2], amt: Math.max(1.5, .95 * f[3] * Math.pow(era(y), 1.35) * 1.9), cat, riv, until: S.t + 8 }; S.nextGrant = S.t + 20 + Math.floor(rnd(S) * 12);
  }
  S.bub = S.bub.filter(b => b.until > S.t);
  if (rnd(S) < .2 && S.bub.length < 4) { const rs = RK.filter(r => rnd(S) < G.reach(S, r) * 2.5), r = rs.length ? pick(S, rs) : G.city(S.hq).r, k = pick(S, ['fund', 'data', 'idea']), ci = pick(S, G.cities.filter(c => c.r === r)); S.bub.push({ id: ++S.bid, k, city: ci.id, x: pick(S, G.bubbles[k]), until: S.t + 14 }); }
  if (S.t % 12 === 0 && y >= 2022.9) { const w = LOC[S.hq].gdp, v = clamp(1.6 * Math.sqrt(w.slice(23).reduce((a, q, i) => a + (q / w[22 + i] - 1.02) ** 2, 0) / 50), .03, .14); S.eco = clamp(1 + ((S.eco ?? 1) - 1) * .55 + (rnd(S) + rnd(S) + rnd(S) - 1.5) * v * 2, .55, 1.3); }
  if (S.gov != null) S.gov += (50 - S.gov) * .004;
  eventFor(S);
  const w = measure(S); S.saved += S.now.hdead - w.dead;
  for (const m of [10, 100, 500, 1e3, 5e3, 1e4, 2e4, 3e4, 4e4, 5e4, 75e3, 1e5]) if (S.saved >= m && !((S.mile || 0) >= m)) { S.mile = m; S.last.mile = m; note(S, 'life', `${G.num(m * 1000)} lives saved.`); }
  if (S.t % 12 === 0) S.hist.push([Math.round(y), +w.glob.toFixed(4), +S.now.hglob.toFixed(4)]);
  if (S.disc.UNI && S.disc.UNI.by !== 'me' && S.t - S.disc.UNI.t > 48) finish(S, deal(S, S.disc.UNI.by) ? 'shared' : 'lost');
  if (y >= 2100) finish(S, 'time');
};
// After a cure the therapy spreads for ten years. Lives it saves by 2080 count as well, so an earlier cure is always better.
const finish = (S, how) => { S.over = { how, t: S.t }; measure(S); let f = 0; if (['win', 'shared', 'lost'].includes(how)) for (let m = 1; S.t + m < 1560; m++) f += S.now.dead * .8 * Math.min(1, m / 120); S.over.future = f; };

/* ---------- formatting shared by the interface and tools ---------- */
G.money = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return s + '$' + (a >= 1000 ? (a / 1000).toFixed(2) + 'B' : a >= 100 ? a.toFixed(0) + 'M' : a >= 1 ? a.toFixed(1) + 'M' : (a * 1000).toFixed(0) + 'k'); };
G.num = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return s + (a >= 1e9 ? (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M' : a >= 1e4 ? (a / 1e3).toFixed(0) + 'k' : a >= 1000 ? (a / 1e3).toFixed(1) + 'k' : a.toFixed(0)); };
G.date = t => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Math.floor(t) % 12] + ' ' + Math.floor(yr(t));
G.kc = kc;
}
