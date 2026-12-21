// Shared helpers for host and player pages.
import { db } from './db.js';
import { ACTIVITIES, SPOTS } from './content.js';

export const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0, O, 1, I
export const makeCode = () => Array.from({ length: 6 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('');
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const list = (o) => Object.entries(o || {}).map(([id, v]) => ({ id, ...v }));
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Only touch the DOM when the HTML really changed, so inputs and scroll keep their place.
export function patch(el, html) { if (el && el._html !== html) { el._html = html; el.innerHTML = html; } }
// Build a section once per key (e.g. once per activity round).
export function mount(el, key, build) {
  if (el.dataset.key !== key) {
    el.dataset.key = key; el._html = undefined; el.innerHTML = build();
    if (el.id === 'main' || el.id === 'hmain') { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
    return true;
  }
  return false;
}

export const PATHS = {
  lens: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V16h8v-1.3A7 7 0 0012 2z',
  wrench: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z',
  head: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H4zM17 14h3v6h-3z',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
  check: 'M5 12l5 5L20 7',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M17 11a3 3 0 100-6M22 21v-1a5 5 0 00-4-5',
  coin: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .6-3 2 1.3 1.8 3 2.2 3 .8 3 2.3-1.3 2-3 2-3-.6-3-2',
  chat: 'M4 5h16v11H9l-5 4z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  replay: 'M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0011.9 2.5L20 14M18.5 9A7 7 0 006.6 6.5L4 10'
};
export const AVATAR_KEYS = ['lens', 'bolt', 'bulb', 'wrench', 'head', 'target'];
export const icon = (k, size = 20, stroke = 'currentColor', w = 2.2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[k] || PATHS.lens}"/></svg>`;
export const LOGO = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#BBD437" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M8 10.5h5"/></svg>`;

export const TEAM_SET = [
  { name: 'The Debuggers', color: '#007AC6', fg: '#FFFFFF' },
  { name: 'Root Seekers', color: '#044D66', fg: '#FFFFFF' },
  { name: 'Signal Hunters', color: '#BBD437', fg: '#044D66' },
  { name: 'Fault Busters', color: '#FAA41A', fg: '#044D66' }
];

export const isTeams = (G) => G?.meta?.mode === 'teams';
// Instructions and wording that suit the play mode.
export const howText = (G, act) => (!isTeams(G) && ACTIVITIES[act]?.howSolo) || ACTIVITIES[act]?.how || '';
export const sideOf = (G, pid) => (isTeams(G) ? G.players?.[pid]?.team || '' : pid);
export function sides(G) {
  if (isTeams(G)) return list(G.teams).map((t) => ({ id: t.id, name: t.name, color: t.color, fg: t.fg }));
  return list(G.players).map((p) => ({ id: p.id, name: p.name, color: '#007AC6', fg: '#FFFFFF' }));
}
export const sideName = (G, id) => (isTeams(G) ? G.teams?.[id]?.name : G.players?.[id]?.name) || 'Unknown';
export const sideColor = (G, id) => (isTeams(G) ? G.teams?.[id] : null) || { color: '#007AC6', fg: '#FFFFFF' };

export const gamePath = (code, p = '') => `games/${code}${p ? '/' + p : ''}`;
// Warm-up rounds: points are not added to the leaderboard.
let warm = false;
export const setWarmup = (v) => { warm = !!v; };
export const addScore = (code, side, pts) => !warm && side && db.tx(gamePath(code, `scores/${side}`), (v) => (v || 0) + pts);
export const bump = (code, pid, k, n = 1) => pid && db.tx(gamePath(code, `stats/${pid}/${k}`), (v) => (v || 0) + n);

// Same shuffle on every screen for a given seed (so all players see the same order).
export function seededShuffle(arr, seed) {
  let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
export const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const timeLeft = (G) => (G?.state?.endsAt ? G.state.endsAt - Date.now() : null);
export const timeUp = (G) => { const t = timeLeft(G); return t !== null && t <= 0; };

// Avatars are used in Teams play only. In Individual play, people show as their initials,
// so everyone stays distinguishable however many join.
export const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase().replace(/[^A-Z0-9]/g, '') || '?';
export function personChip(G, p, size = 34) {
  if (isTeams(G)) return avatarChip(p, size);
  return `<span class="av av-init" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${esc(initials(p?.name))}</span>`;
}
export function avatarChip(p, size = 34) {
  const k = p?.avatar || 'lens';
  return `<span class="av" style="width:${size}px;height:${size}px">${icon(k, Math.round(size * 0.55), '#BBD437', 2.4)}</span>`;
}

// ---------- Chat ----------
export function renderChat(G, { side, isHost, tab }) {
  const msgs = list(G.chat).sort((a, b) => (a.id < b.id ? -1 : 1)).slice(-80)
    .filter((m) => isHost || m.to === 'all' || m.to === side);
  if (!msgs.length) return `<p class="empty">No messages yet. Say hello.</p>`;
  return msgs.map((m) => {
    const teamTag = m.to !== 'all' ? `<span class="tag">${esc(isTeams(G) ? sideName(G, m.to) : 'Team')} only</span>` : '';
    return `<div class="msg ${m.host ? 'msg-host' : ''}">${m.host ? `<span class="av av-host">${esc((m.name || 'H')[0])}</span>` : personChip(G, { avatar: m.avatar, name: m.name }, 30)}
      <div><strong>${esc(m.name)}${m.host ? ' (host)' : ''}</strong> ${teamTag}<div>${esc(m.text)}</div></div></div>`;
  }).join('');
}
export function sendChat(code, msg) {
  const text = (msg.text || '').trim().slice(0, 300);
  if (!text) return;
  db.push(gamePath(code, 'chat'), { ...msg, text, ts: Date.now() });
}

// ---------- Leaderboard and badges ----------
export function ranked(G) {
  return sides(G).map((s) => ({ ...s, score: G.scores?.[s.id] || 0 })).sort((a, b) => b.score - a.score);
}
export function renderLeaderboard(G, highlight) {
  const r = ranked(G);
  if (!r.length) return '<p class="empty">No one has joined yet.</p>';
  return `<ol class="board">${r.map((s, i) => `<li class="${s.id === highlight ? 'me' : ''}">
    <span class="rank">${i + 1}</span><span class="dot" style="background:${s.color}"></span>
    <span class="nm">${esc(s.name)}</span><span class="pts">${s.score}</span></li>`).join('')}</ol>`;
}
export function computeBadges(G) {
  const out = [];
  const best = (key) => {
    let top = null;
    for (const [pid, st] of Object.entries(G.stats || {})) if ((st[key] || 0) > 0 && (!top || st[key] > top.v)) top = { pid, v: st[key] };
    return top;
  };
  const pn = (pid) => G.players?.[pid]?.name || 'Someone';
  const sharp = best('finds'); if (sharp) out.push({ icon: 'eye', name: 'Sharp Eye', why: `Most differences found (${sharp.v})`, who: pn(sharp.pid) });
  const qm = best('stars'); if (qm) out.push({ icon: 'star', name: 'Question Master', why: `Most questions starred by the host (${qm.v})`, who: pn(qm.pid) });
  const tp = best('chats'); if (tp) out.push({ icon: 'people', name: isTeams(G) ? 'Team Player' : 'Great Communicator', why: `Most chat messages (${tp.v})`, who: pn(tp.pid) });
  const ask = best('asked'); if (ask) out.push({ icon: 'bulb', name: 'Curious Mind', why: `Asked the most questions (${ask.v})`, who: pn(ask.pid) });
  const solved = Object.entries(G.twenty?.solved || {}).sort((a, b) => a[1].qUsed - b[1].qUsed)[0];
  if (solved) out.push({ icon: 'target', name: 'Fast Diagnosis', why: `Cracked 20 Questions after ${solved[1].qUsed} ${solved[1].qUsed === 1 ? 'question' : 'questions'}`, who: sideName(G, solved[0]) });
  const saver = Object.entries(G.auction?.diagnosis || {}).filter(([, d]) => d.correct)
    .map(([s]) => ({ s, left: 100 - (G.auction?.spent?.[s] || 0) })).sort((a, b) => b.left - a.left)[0];
  if (saver) out.push({ icon: 'coin', name: 'Big Saver', why: `Solved the auction with ${saver.left} points left`, who: sideName(G, saver.s) });
  const wv = {}; Object.values(G.reply?.votes || {}).forEach((sd) => { wv[sd] = (wv[sd] || 0) + 1; });
  const ws = Object.entries(wv).sort((a, b) => b[1] - a[1])[0];
  if (ws && G.reply?.phase === 'reveal') out.push({ icon: 'chat', name: 'Wordsmith', why: `Most votes for their customer reply (${ws[1]})`, who: sideName(G, ws[0]) });
  const fav = list(G.reflect?.posts).map((p) => ({ ...p, n: Object.keys(p.likes || {}).length })).sort((a, b) => b.n - a.n)[0];
  if (fav && fav.n > 0) out.push({ icon: 'heart', name: 'Crowd Favourite', why: `Most liked reflection (${fav.n} ${fav.n === 1 ? 'like' : 'likes'})`, who: fav.name });
  return out;
}
export function renderBadges(G) {
  const b = computeBadges(G);
  if (!b.length) return '<p class="empty light">Badges appear as people play.</p>';
  return `<ul class="badges">${b.map((x) => `<li><span class="bicon">${icon(x.icon, 24, '#044D66', 2.4)}</span>
    <div><strong>${esc(x.name)}</strong><span>${esc(x.why)}</span></div><em>${esc(x.who)}</em></li>`).join('')}</ul>`;
}

// ---------- Debrief ----------
export function renderDebrief(act, G) {
  const a = ACTIVITIES[act]; if (!a) return '';
  const rows = act === 'spot' ? (SPOTS[G?.spot?.scenario] || SPOTS.charges).debrief : a.debrief.rows;
  return `<h1 class="big">${esc(a.debrief.title)}</h1><p class="lead">${esc(a.debrief.intro)}</p>
  <div class="debrief"><div class="dh">In the game</div><div class="dh">In your role</div><div class="dh">The idea from your eLearning</div>
  ${rows.map((r) => `<div class="dc g">${icon('check', 16, '#0F845A', 3)} ${esc(r[0])}</div><div class="dc">${esc(r[1])}</div><div class="dc c">${esc(r[2])}</div>`).join('')}</div>
  <div class="card soft"><h3>Talk it through</h3><ul>${((G && !isTeams(G) && a.debrief.discussSolo) || a.debrief.discuss).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`;
}
