// Balance check: node tools/simulate.js [runs]. Prints the historical survival curve, then bot results.
for (const f of ['data-world', 'data-tech', 'data-people', 'data-events', 'data-more', 'data-future', 'data-scifi', 'data-patients', 'data-papers', 'data-local', 'engine']) require('../js/' + f + '.js');
const G = globalThis.G, T = G.tech, runs = +process.argv[2] || 6, A = G.act;
console.log('Historical model, 5-year survival %   (k = scaling)');
for (const c in G.cancers) console.log(G.cancers[c].s.padEnd(13), [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2025, 2045, 2070].map(y => String(Math.round(G.history((y - 1950) * 12).surv[c] * 100)).padStart(4)).join(''), ' k', G.kc[c].toFixed(2));
console.log('World        ', [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2025, 2045, 2070].map(y => String(Math.round(G.history((y - 1950) * 12).glob * 100)).padStart(4)).join(''));

const bots = {
  idle: S => { if (S.grant) A.bid(S, 'solo'); },
  casual: S => play(S, .5), good: S => play(S, 1),
};
function play(S, skill) {
  // a careful treasurer: keep a reserve, borrow before the cash runs out, cut early, save the surplus
  const out = S.last.out || .1, low = (S.last.inc || 0) < out && S.funds < 5 * out;
  if (low) { if (G.loanOffer(S) && S.funds < 3 * out) A.borrow(S); else if (S.proj.length > 1) A.stop(S, S.proj[S.proj.length - 1].id); else if (S.trials.length > 1 && S.funds < 2 * out) A.endTrial(S, S.trials.filter(x => !T[x.d].uni).pop()?.id); else if (S.endow) A.withdraw(S); }
  else if (S.loans?.length && S.funds > 8 * out) A.repay(S); else if (S.funds > 24 * out) A.invest(S);
  while (S.queue.length) A.answer(S, 0);
  if (skill === 1) for (const b of [...S.bub]) A.bubble(S, b.id); else if (S.bub[0] && S.t % 3 === 0) A.bubble(S, S.bub[0].id);
  if (S.grant) { const o = G.grantOdds(S); A.bid(S, o.joint * .6 > o.solo ? 'joint' : 'solo'); }
  if (S.t % (skill === 1 ? 2 : 8)) return;
  const goal = G.goal(S), gi = new Set(goal.ids);
  if (S.proj.length < G.maxProj(S) && !low) {
    const open = Object.keys(T).filter(id => G.status(S, id) === 'open' && !S.proj.some(p => p.id === id) && !S.disc[id])
      .map(id => [id, G.cost(S, id) / G.speed(S, id) / (gi.has(id) ? 2 : 1) / (T[id].g ? 1.5 : 1)]).sort((a, b) => a[1] - b[1]);
    const pub = goal.next.filter(id => S.disc[id] && !S.proj.some(p => p.id === id) && G.status(S, id) === 'open')[0];
    const c = pub || open[0]?.[0]; if (c) A.start(S, c);
  }
  if (S.funds > Math.max(1.5, 5 * out) && S.last.inc > S.last.out * 1.02 && S.trials.length < G.maxTrials(S)) {
    const o = []; for (const d in S.know) for (const c in T[d].ind || {}) if (!S.appr[d + '|' + c] && !S.trials.some(x => x.d === d && x.c === c) && S.wi[d + '|' + c] - S.t > 30) o.push([d, c, G.signal(S, d, c) + G.eff(d, c)]);
    o.sort((a, b) => b[2] - a[2]); if (o[0] && o[0][2] >= 1) A.trial(S, o[0][0], o[0][1], 'std', skill === 1 ? G.sites(S).slice().sort((a, b) => G.where(a, G.yr(S.t)).price - G.where(b, G.yr(S.t)).price)[0] : S.hq);
    if (S.know.UNI) A.trial(S, 'UNI', '*', 'std');
  }
  const net = (S.last.inc || 0) - (S.last.out || 0);
  if (net > 0 || S.funds > 30 * (S.last.out || 1)) {
    const d = ['lab', 'out', 'ward', 'lab', 'stat'].sort((a, b) => S.dept[a] - S.dept[b] - (a === 'lab' ? 1 : 0) + (b === 'lab' ? 1 : 0))[0];
    if (S.funds > G.deptCost(S, d) * 1.4 + 6 * out && net > (S.last.out || 0) * .06) A.upgrade(S, d);
    if (S.sats.length < 6 && S.funds > G.satCost(S) * 1.6) A.sat(S, ['lon', 'tyo', 'nyc', 'sha', 'sao', 'del', 'cai', 'nai'].find(c => !S.sats.includes(c) && c !== S.hq));
    const p = G.candidates(S).filter(p => p.rep <= S.rep).sort((a, b) => b.b - a.b)[0]; if (p && S.funds > G.hireCost(S, p) * 2) A.hire(S, p.id);
  } else if (S.funds < 0 && S.red > 2) { if (S.people.length) A.fire(S, S.people[0]); else ['out', 'ward', 'stat', 'lab'].some(d => !A.reduce(S, d)); }
  if (S.t % 24 === 0) for (const k in G.centres) if (G.active(S, k)) for (const t of skill === 1 ? ['joint', 'care', 'staff', 'data'] : ['data']) if (S.funds > 10 * G.dealCost(S, t) + 4 * out) A.sign(S, k, t);
  if (S.focus.length < G.maxFocus(S)) A.focus(S, ['ALL', 'BRE', 'LUN', 'PAN', 'CRC'].find(c => !S.focus.includes(c)));
}
if (require.main === module) for (const city of ['bos', 'par', 'bom']) for (const b in bots) for (let i = 0; i < runs; i++) {
  const S = G.newGame({ city, name: 'Bot', seed: i * 77 + 5 }), rows = [];
  while (!S.over && S.t < 1900) { G.step(S); if (b === 'idle') S.queue = []; bots[b](S); if (!S.over) JSON.stringify(S.funds) === 'null' && (console.log('NaN', S.t), process.exit(1));
    if (i === 0 && S.t % 240 === 0) rows.push(`   ${G.date(S.t)} ${G.money(S.funds)} +${G.money(S.last.inc)}/-${G.money(S.last.out)} rep${S.rep.toFixed(0)} data${S.data.toFixed(1)}k rp${G.rp(S).toFixed(0)} d${Object.values(S.dept)} known${Object.keys(S.know).length} first${S.firsts} appr${Object.values(S.appr).filter(a => a.by === 'me').length} goal${(G.goal(S).f * 100).toFixed(0)} surv${(S.now.glob * 100).toFixed(1)}/${(S.now.hglob * 100).toFixed(1)}`); }
  console.log(city, b, S.over?.how, G.date(S.t), 'saved', G.num(S.saved * 1000), 'firsts', S.firsts, 'goal', G.goal(S).f.toFixed(2)); rows.forEach(r => console.log(r));
}
