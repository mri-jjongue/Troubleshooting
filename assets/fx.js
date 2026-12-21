// Effects: sounds, activity intro, images with fallbacks, score pop-ups and confetti.
import { ACTIVITIES } from './content.js';
import { esc, icon, timeLeft } from './core.js';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Images ----------
// Put your generated images in assets/img/ with these names. Until then a branded block shows instead.
export const ACT_ICONS = { spot: 'eye', twenty: 'bulb', auction: 'coin', vague: 'head', triage: 'bolt', escalate: 'people', order: 'check', blind: 'lens', reply: 'chat' };
export function art(file, iconKey, cls = '') {
  return `<div class="art ${cls}"><img src="assets/img/${file}" alt="" onerror="this.parentNode.classList.add('noimg');this.remove()"><span class="art-ph">${icon(iconKey, 56, '#BBD437', 1.8)}</span></div>`;
}
export const actArt = (act, cls = '') => art(`act-${act}.jpg`, ACT_ICONS[act] || 'lens', cls);

// ---------- Sound (Web Audio, no files needed) ----------
let ctx = null;
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } return null; };
export const sound = {
  key: 'ff-sound',
  on: true,
  init(key, defaultOn) {
    this.key = key; const v = store(key);
    this.on = v === null ? defaultOn : v === '1';
    const unlock = () => { this.unlock(); document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock); };
    document.addEventListener('pointerdown', unlock); document.addEventListener('keydown', unlock);
  },
  unlock() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { ctx = null; } },
  toggle() { this.on = !this.on; store(this.key, this.on ? '1' : '0'); if (this.on) { this.unlock(); this.chime(); } return this.on; },
  tone(freq, dur = 0.08, type = 'sine', vol = 0.15, when = 0) {
    if (!this.on || !ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  tick(urgent) { this.tone(urgent ? 1320 : 880, 0.05, 'square', urgent ? 0.09 : 0.06); },
  chime() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.14, i * 0.09)); },
  good() { this.tone(880, 0.09, 'triangle', 0.16); this.tone(1175, 0.14, 'triangle', 0.16, 0.08); },
  bad() { this.tone(220, 0.18, 'sawtooth', 0.08); },
  buzzer() { this.tone(160, 0.5, 'sawtooth', 0.14); this.tone(120, 0.5, 'square', 0.08, 0.05); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, i * 0.12)); }
};
export function soundButton(on) {
  const path = on ? 'M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11' : 'M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6';
  return `<button class="btn ghost-w sm" data-act="soundToggle" aria-pressed="${on}" aria-label="${on ? 'Mute sound effects' : 'Turn on sound effects'}">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>${on ? 'Sound on' : 'Sound off'}</button>`;
}

// ---------- Countdown pressure: ticks speed up as time runs out ----------
let lastTick = 0, buzzedRound = null;
export function clockFx(G) {
  const t = timeLeft(G);
  const hud = document.querySelector('.hud');
  const live = G?.state?.screen === 'activity' && t !== null;
  if (hud) { hud.classList.toggle('low', live && t > 0 && t <= 30000); hud.classList.toggle('crit', live && t > 0 && t <= 10000); }
  if (!live) return;
  if (t <= 0) {
    if (buzzedRound !== G.state.round && t > -2000) { buzzedRound = G.state.round; sound.buzzer(); }
    return;
  }
  if (t > 30000) return;
  const every = t > 10000 ? 1000 : t > 5000 ? 500 : 250;
  const now = Date.now();
  if (now - lastTick >= every - 30) { lastTick = now; sound.tick(t <= 5000); }
}

// ---------- Activity intro between rounds ----------
let introRound = null;
export function maybeIntro(G) {
  const st = G?.state;
  if (!st || st.screen !== 'activity' || !ACTIVITIES[st.act] || st.round === introRound) return;
  introRound = st.round;
  if (Date.now() - st.round > 6000) return; // don't replay it after a refresh mid-round
  const a = ACTIVITIES[st.act], n = G.rounds?.[st.act] || 1;
  const el = document.createElement('div');
  el.className = 'intro'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="intro-in">${actArt(st.act, 'intro-art')}
    <div><span class="chip ${st.warmup ? 'o' : 'g'}">Round ${n}${st.warmup ? ': warm-up' : ''}</span><h1>${esc(a.name)}</h1><p>${esc(a.skill)}</p>
    <div class="intro-count" aria-hidden="true">3</div></div></div>`;
  document.body.appendChild(el);
  sound.chime();
  const cnt = el.querySelector('.intro-count');
  let k = 3; const iv = setInterval(() => { k -= 1; if (k > 0) { cnt.textContent = k; sound.tick(false); } else { cnt.textContent = 'Go!'; clearInterval(iv); } }, 1000);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), reduceMotion() ? 0 : 400); }, 3600);
}

// ---------- Score pop-up ----------
let lastScore = null;
export function scoreFx(score, anchor) {
  if (lastScore === null) { lastScore = score; return; }
  const d = score - lastScore; lastScore = score;
  if (!d) return;
  d > 0 ? sound.good() : sound.bad();
  if (!anchor) return;
  const p = document.createElement('span');
  p.className = 'pop ' + (d > 0 ? 'up' : 'down'); p.textContent = (d > 0 ? '+' : '') + d;
  anchor.appendChild(p); setTimeout(() => p.remove(), 1400);
}
export const resetScoreFx = () => { lastScore = null; };

// ---------- Confetti on the results screen ----------
export function confetti(host) {
  if (reduceMotion() || !host) return;
  const colors = ['#BBD437', '#007AC6', '#FAA41A', '#FFFFFF', '#0F845A'];
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${(Math.random() * 0.8).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)"></i>`).join('');
  host.appendChild(box); setTimeout(() => box.remove(), 4500);
  sound.fanfare();
}
