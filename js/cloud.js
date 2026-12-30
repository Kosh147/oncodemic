// Optional cloud saves in Firebase: Google sign-in and one Firestore document per player. Does nothing without js/firebase-config.js.
// The browser copy is always written first, so the game also works offline.
{
const G = globalThis.G, V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', EVERY = 30000;
const X = G.cloud = { on: !!G.firebase, state: G.firebase ? 'loading' : 'off', user: null, ready: false, changed: () => {}, pulled: () => {} };
let auth, db, A, F, timer = 0, next = null, lastPut = 0;
const ref = () => F.doc(db, 'saves', X.user.uid), set = s => { X.state = s; X.changed(); };
X.signIn = () => { if (auth) A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(e => { console.warn('sign-in', e.code); set(/popup-closed|cancelled/.test(e.code) ? 'out' : 'error'); }); };
X.use = json => { X.ready = true; next = json; X.state = 'saved'; X.flush(); }; // after the player chose which game to keep
X.signOut = async () => { await X.flush(); await A.signOut(auth); };
X.flush = async () => {
  clearTimeout(timer); timer = 0; const g = next; if (g === null || !X.user || !X.ready) return; next = null; lastPut = Date.now();
  try { if (g === '') await F.deleteDoc(ref()); else await F.setDoc(ref(), { game: g, at: JSON.parse(g).at || Date.now() }); set('saved'); } catch (e) { console.warn('cloud save', e.code); next ??= g; set('error'); }
};
X.put = json => { if (!X.on) return; next = json; if (X.user && !X.ready && X.state === 'error') X.pull(); if (X.ready && !timer) timer = setTimeout(X.flush, Math.max(0, lastPut + EVERY - Date.now())); }; // '' deletes the save
X.pull = async () => { try { const d = await F.getDoc(ref()); next = null; X.ready = X.pulled(d.exists() ? d.data() : null) !== false; set(X.ready ? 'saved' : 'choose'); if (X.ready && next !== null) X.flush(); } catch (e) { console.warn('cloud load', e.code); set('error'); } };
if (X.on) (async () => {
  try {
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(V + n + '.js'))); A = a; F = f;
    const o = app.initializeApp(G.firebase); auth = A.getAuth(o); db = F.getFirestore(o);
    A.onAuthStateChanged(auth, u => { X.user = u; X.ready = false; if (u) X.pull(); else set('out'); });
  } catch (e) { console.warn('firebase', e); set('error'); }
})();
document.addEventListener('visibilitychange', () => { if (document.hidden) X.flush(); });
}
