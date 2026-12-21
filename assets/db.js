// Data layer: Firebase Realtime Database, or a local demo store when no config is set.
import { firebaseConfig } from './firebase-config.js';

export const demoMode = !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('PASTE');
let api;

if (!demoMode) {
  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
  const F = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js');
  const d = F.getDatabase(initializeApp(firebaseConfig));
  const r = (p) => F.ref(d, p);
  api = {
    get: async (p) => (await F.get(r(p))).val(),
    set: (p, v) => F.set(r(p), v),
    update: (p, v) => F.update(r(p), v),
    push: (p, v) => { const k = F.push(r(p)); F.set(k, v); return k.key; },
    remove: (p) => F.remove(r(p)),
    on: (p, cb) => F.onValue(r(p), (s) => cb(s.val())),
    tx: (p, fn) => F.runTransaction(r(p), fn),
    onDisconnectSet: (p, v) => F.onDisconnect(r(p)).set(v)
  };
} else {
  const KEY = 'ff-demo-db';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const parts = (p) => p.split('/').filter(Boolean);
  const getAt = (t, p) => parts(p).reduce((o, k) => (o == null ? undefined : o[k]), t);
  const setAt = (t, p, v) => {
    const ks = parts(p); let o = t;
    for (let i = 0; i < ks.length - 1; i++) {
      if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {};
      o = o[ks[i]];
    }
    const last = ks[ks.length - 1];
    if (v === null || v === undefined) delete o[last]; else o[last] = JSON.parse(JSON.stringify(v));
  };
  const listeners = new Set();
  const notify = () => {
    const t = load();
    listeners.forEach((l) => {
      const v = getAt(t, l.p) ?? null; const s = JSON.stringify(v);
      if (s !== l.last) { l.last = s; l.cb(v); }
    });
  };
  const save = (t) => { localStorage.setItem(KEY, JSON.stringify(t)); notify(); };
  window.addEventListener('storage', (e) => { if (e.key === KEY) notify(); });
  let n = 0;
  const pushId = () => Date.now().toString(36) + (n++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 6);
  api = {
    get: async (p) => getAt(load(), p) ?? null,
    set: async (p, v) => { const t = load(); setAt(t, p, v); save(t); },
    update: async (p, obj) => { const t = load(); for (const [k, v] of Object.entries(obj)) setAt(t, p + '/' + k, v); save(t); },
    push: (p, v) => { const k = pushId(); const t = load(); setAt(t, p + '/' + k, v); save(t); return k; },
    remove: async (p) => { const t = load(); setAt(t, p, null); save(t); },
    on: (p, cb) => {
      const l = { p, cb, last: undefined }; listeners.add(l);
      setTimeout(() => { const v = getAt(load(), p) ?? null; l.last = JSON.stringify(v); cb(v); });
      return () => listeners.delete(l);
    },
    tx: async (p, fn) => { const t = load(); const nv = fn(getAt(t, p) ?? null); if (nv !== undefined) { setAt(t, p, nv); save(t); return { committed: true }; } return { committed: false }; },
    onDisconnectSet: () => {}
  };
}

export const db = api;
