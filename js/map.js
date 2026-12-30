// Satellite world map with one dot per 5,000 diagnosed patients a year: red dies within five years, white survives, teal survives in your care.
{
const G = globalThis.G;
const cv = document.getElementById('map'), cx = cv.getContext('2d'), order = Object.keys(G.regions);
const cells = []; { const a = G.map.cells; for (let i = 0; i < a.length; i += 3) cells.push({ x: a[i] / 10, y: a[i + 1] / 10, r: order[a[i + 2]] }); } // land grid, used to find the region under the pointer
// One dot is a fixed number of patients a year. They sit where people live and appear in list order as cases grow. A dot shows only if its patients get a diagnosis (q below the share for its country, town or village).
const byR = {}; { let h = 17; const rnd = () => (h = (h * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; for (const r of order) { const a = G.patients.at[r], l = byR[r] = []; for (let i = 0; i < a.length; i += 3) l.push({ x: a[i] / 10, y: a[i + 1] / 10, n: a[i + 2] >> 1, town: a[i + 2] & 1, u: (rnd(), rnd()), q: rnd(), a: rnd() }); } }
const land = new Path2D(Object.values(G.map.paths).join(''));
const M = G.view = { k: 1, x: 0, y: 0, w: 0, h: 0, k0: 1, pad: 0, near: {} };
M.fit = (portraitLon) => {
  const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); M.w = b.width; M.h = b.height; cv.width = b.width * d; cv.height = b.height * d; M.d = d;
  M.k0 = Math.max((M.w - M.pad) / 1000, Math.min(M.h / 450, M.w / 1000 * 2)); M.k = Math.max(M.k, M.k0);
  if (portraitLon != null) M.center(...G.project(portraitLon, 25)); M.clamp();
};
M.center = (x, y) => { M.x = (M.w + M.pad) / 2 - x * M.k; M.y = M.h / 2 - y * M.k; M.clamp(); };
M.clamp = () => {
  M.k = G.clamp(M.k, M.k0, M.k0 * 9); const W = 1000 * M.k, H = 450 * M.k;
  const p = M.pad; M.x = W <= M.w - p ? p + (M.w - p - W) / 2 : G.clamp(M.x, M.w - W, p); M.y = H <= M.h ? (M.h - H) / 2 : G.clamp(M.y, M.h - H, 0);
};
M.zoom = (f, px = M.w / 2, py = M.h / 2) => { const k = G.clamp(M.k * f, M.k0, M.k0 * 9), r = k / M.k; M.x = px - (px - M.x) * r; M.y = py - (py - M.y) * r; M.k = k; M.clamp(); };
M.toScreen = (lon, lat) => { const [x, y] = G.project(lon, lat); return [x * M.k + M.x, y * M.k + M.y]; };
M.pickRegion = (px, py) => { const x = (px - M.x) / M.k, y = (py - M.y) / M.k; let b = 130, r = null; for (const c of cells) { const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < b) { b = d; r = c.r; } } return r; };
// Patients nearest to your sites come to you first.
let key = '', sorted = {};
M.territory = S => {
  const sites = S ? [S.hq, ...S.sats].map(id => G.city(id)) : [], k = sites.map(s => s.id).join(); if (k === key) return; key = k; M.near = {}; sorted = {};
  const p = sites.map(s => [...G.project(s.lon, s.lat), s.r]);
  for (const r in byR) { const own = p.filter(q => q[2] === r); byR[r].forEach(c => c.dist = own.length ? Math.min(...own.map(q => Math.hypot(q[0] - c.x, q[1] - c.y))) : c.a); } // without a site there, patients come from anywhere
};
// Sprites: one glowing malignant cell, one treated cell
const sprite = (r, stops) => { const c = document.createElement('canvas'), n = c.width = c.height = 48, g = c.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, r); stops.forEach(([o, v]) => q.addColorStop(o, v)); g.fillStyle = q; g.fillRect(0, 0, n, n); return c; };
const bad = sprite(24, [[0, '#ffd0df'], [.2, '#ff3d77'], [.42, '#e3134fcc'], [.6, '#c0003a44'], [1, '#c0003a00']]), good = sprite(24, [[0, '#d9fff8'], [.2, '#2fe0c4'], [.34, '#12a58fbb'], [.6, '#0a7f6e22'], [1, '#0a7f6e00']]), calm = sprite(24, [[0, '#ffffff'], [.35, '#ffffffdd'], [.5, '#ffffff44'], [1, '#ffffff00']]), lost = sprite(24, [[0, '#b9a6d6'], [.35, '#a892c8ee'], [.55, '#6f5a9077'], [1, '#6f5a9000']]);
const earth = new Image(); earth.onload = () => { M.ready = true; M.onload?.(); }; earth.src = 'img/map-earth.jpg';
M.draw = S => {
  M.home = S ? G.city(S.hq).r : null; const reg = S ? S.now.reg : M.start ??= G.history(0).reg, k = M.k * M.d; M.territory(S);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.setTransform(k, 0, 0, k, M.x * M.d, M.y * M.d);
  if (M.ready) cx.drawImage(earth, 0, 0, 1000, 450); else { cx.fillStyle = '#3c4a3a'; cx.fill(land); }
  cx.strokeStyle = '#ffffff30'; cx.lineWidth = .8 / M.k; cx.stroke(land);
  const y = S ? G.yr(S.t) : 1950, reds = [], dx = G.dx(S).nat;
  for (const r in byR) {
    const n = Math.min(byR[r].length, Math.round(G.allCases(S, r, y) / G.patients.dot)), l = sorted[r]?.length === n ? sorted[r] : sorted[r] = byR[r].slice(0, n).sort((a, b) => a.dist - b.dist), seen = l.filter(c => { const f = c.q < dx[c.n][c.town ? 1 : 2]; if (!f && M.hidden) cx.drawImage(lost, c.x - 2.3, c.y - 2.3, 4.6, 4.6); return f; }), m = S ? Math.round(seen.length * Math.min(1, G.reach(S, r) * 1.15)) : 0;
    M.near[r] = seen;
    seen.forEach((c, i) => { if (c.u < 1 - reg[r]) reds.push(c); else if (i < m) cx.drawImage(good, c.x - 3, c.y - 3, 6, 6); else cx.drawImage(calm, c.x - 1.7, c.y - 1.7, 3.4, 3.4); });
  }
  for (const c of reds) { const z = 4.6 + c.a * 1.6; cx.drawImage(bad, c.x - z / 2, c.y - z / 2, z, z); }
};
// Moving links between your sites and your partners
const fx = document.getElementById('fx'), fc = fx.getContext('2d'); M.links = []; M.flow = []; const fxs = [];
M.burst = (lon, lat, text, col) => { fxs.push({ lon, lat, text, col, t0: performance.now(), up: fxs.filter(f => performance.now() - f.t0 < 700).length * 22 }); if (fxs.length > 12) fxs.shift(); };
M.anim = now => {
  if (fx.width !== cv.width || fx.height !== cv.height) { fx.width = cv.width; fx.height = cv.height; }
  fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, fx.width, fx.height); fc.setTransform(M.d, 0, 0, M.d, 0, 0);
  M.links.forEach(([a, b, col], i) => {
    const [x1, y1] = M.toScreen(...a), [x2, y2] = M.toScreen(...b), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.hypot(x2 - x1, y2 - y1) * .22, t = (now / 4200 + i * .37) % 1, u = 1 - t;
    fc.strokeStyle = col + '77'; fc.lineWidth = 1.6; fc.beginPath(); fc.moveTo(x1, y1); fc.quadraticCurveTo(mx, my, x2, y2); fc.stroke();
    fc.fillStyle = '#fff'; fc.beginPath(); fc.arc(u * u * x1 + 2 * u * t * mx + t * t * x2, u * u * y1 + 2 * u * t * my + t * t * y2, 3, 0, 6.29); fc.fill();
  });
  // patients on their way to your trials
  if (M.flow.length) { const [hx, hy] = M.toScreen(...M.flow[0].c), n = Math.min(26, 5 + M.flow.length * 4); for (let i = 0; i < n; i++) { const period = 3600 + i * 170, u = now / period + i * .31, t = u % 1, s = (Math.floor(u) * 61 + i * 97) % 997, r = M.home, l = M.near[r]; if (!l?.length) break; const c = l[s % Math.max(8, Math.round(l.length * .55))], x0 = c.x * M.k + M.x, y0 = c.y * M.k + M.y, e = t * t * (3 - 2 * t); fc.fillStyle = `rgba(255,255,255,${Math.sin(t * 3.14) * .9})`; fc.beginPath(); fc.arc(x0 + (hx - x0) * e, y0 + (hy - y0) * e - Math.sin(e * 3.14) * 16, 2.2, 0, 6.29); fc.fill(); } }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i], t = (now - f.t0) / 2600; if (t > 1) { fxs.splice(i, 1); continue; } if (t < 0) continue; const [x, y] = M.toScreen(f.lon, f.lat); fc.globalAlpha = 1 - t * t; fc.strokeStyle = f.col; for (const q of [0, .16]) if (t > q) { fc.lineWidth = 5 * (1 - t); fc.beginPath(); fc.arc(x, y, 8 + (t - q) * 95, 0, 6.29); fc.stroke(); } fc.font = '700 17px "Saira Semi Condensed",sans-serif'; const w = fc.measureText(f.text).width, tx = Math.max(6, Math.min(M.w - w - 6, x - w / 2)), ty = y - 30 - f.up - t * 26; fc.lineWidth = 5; fc.lineJoin = 'round'; fc.strokeStyle = '#12071b'; fc.strokeText(f.text, tx, ty); fc.fillStyle = f.col; fc.fillText(f.text, tx, ty); fc.globalAlpha = 1; }
  if (M.pulse) { const [x, y] = M.toScreen(...M.pulse), t = now / 1900 % 1; fc.strokeStyle = `rgba(47,224,196,${1 - t})`; fc.lineWidth = 3; fc.beginPath(); fc.arc(x, y, 14 + t * 46, 0, 6.29); fc.stroke(); }
};
}
