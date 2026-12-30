// Music of the era (one track per period, crossfaded) and small synthesised effects. Nothing plays before the first click.
{
const G = globalThis.G, KEY = 'cell-by-cell-audio', store = { music: true, fx: true };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* storage may be blocked */ }
let ctx = null, cur = null, want = null, awake = false;
const VOL = .32, tracks = G.music || [];
const fade = (a, to, done) => { clearInterval(a._f); a._f = setInterval(() => { const v = a.volume + (to > a.volume ? .02 : -.02); if (Math.abs(v - to) < .03) { a.volume = to; clearInterval(a._f); done?.(); } else a.volume = Math.min(1, Math.max(0, v)); }, 60); };
const play = () => {
  if (cur && (cur.t !== want || !store.music)) { const a = cur.a; cur = null; fade(a, 0, () => a.pause()); }
  if (!cur && want && store.music && awake && !document.hidden) { const a = new Audio(want.f); a.loop = true; a.volume = 0; cur = { t: want, a }; a.play().then(() => fade(a, VOL)).catch(() => { if (cur?.a === a) cur = null; }); }
};
const tone = (f, at, len, type = 'sine', v = .12) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .05); };
const FX = {
  tap: () => tone(620, 0, .06, 'triangle', .05),
  coin: () => { tone(988, 0, .09, 'square', .035); tone(1319, .08, .22, 'square', .035); },
  found: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .5, 'triangle', .11)),
  approved: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .7, 'sine', .11)),
  fail: () => { tone(247, 0, .35, 'triangle', .12); tone(185, .2, .6, 'triangle', .12); },
  event: () => { tone(440, 0, .5, 'sine', .1); tone(554, .14, .6, 'sine', .08); },
  alarm: () => [0, .28, .56].forEach(t => { tone(196, t, .2, 'sawtooth', .06); tone(208, t, .2, 'sawtooth', .06); }),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .16, .9, 'triangle', .12)),
};
G.audio = {
  store,
  get track() { return want; },
  scene: (S, inGame) => { // which track fits now
    const y = S ? G.yr(S.t) : 0, by = n => tracks.find(t => t.y === n);
    want = !inGame || !S ? by(0) : S.crises?.length ? by(1) || by(0) : tracks.filter(t => t.y > 1 && t.y <= y).pop() || by(0); play();
  },
  fx: n => { if (!store.fx || !awake) return; try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); FX[n]?.(); } catch { /* no sound device */ } },
  toggle: k => { store[k] = !store[k]; try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* blocked */ } play(); },
};
document.addEventListener('pointerdown', () => { if (!awake) { awake = true; play(); } }, true);
document.addEventListener('keydown', () => { if (!awake) { awake = true; play(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) cur?.a.pause(); else if (cur) cur.a.play().catch(() => {}); else play(); });
}
