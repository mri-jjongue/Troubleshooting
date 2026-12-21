// Host (trainer) console.
import { db, demoMode } from './db.js';
import {
  esc, list, patch, mount, icon, LOGO, TEAM_SET, isTeams, sides, sideName, sideColor, makeCode,
  gamePath, addScore, bump, fmt, timeLeft, renderChat, sendChat, renderLeaderboard, renderBadges, renderDebrief, ranked
} from './core.js';
import { ACTIVITIES, ACTIVITY_ORDER, SPOT_DIFFS, FAULTS, TWENTY_LIMIT, AUCTIONS, AUCTION_BUDGET, PERSONAS } from './content.js';

const $ = (s) => document.querySelector(s);
let code = null, G = null, view = 'lobby', lastScreenKey = '', mode = 'teams', replyTo = null;
const P = (p) => gamePath(code, p);
const joinUrl = () => new URL('index.html?code=' + code, location.href).href;

if (demoMode) $('#demoBar').classList.remove('hidden');
$('#logo').insertAdjacentHTML('afterbegin', LOGO);

// ---------- Setup ----------
$('#sName').value = localStorage.getItem('ff-host-name') || '';
$('#sActs').innerHTML = ACTIVITY_ORDER.map((a) => `<label class="card soft row" style="cursor:pointer;align-items:flex-start">
  <input type="checkbox" name="act" value="${a}" checked style="width:20px;height:20px;margin-top:2px">
  <span><strong style="color:var(--logo)">${esc(ACTIVITIES[a].name)}</strong><span class="muted" style="display:block;margin-top:2px">${esc(ACTIVITIES[a].skill)}, about ${ACTIVITIES[a].minutes} min</span></span></label>`).join('');
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
  mode = b.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $('#teamCountRow').classList.toggle('hidden', mode !== 'teams');
}));

(async () => {
  const last = localStorage.getItem('ff-host-code');
  if (!last) return;
  const meta = await db.get(gamePath(last, 'meta'));
  if (meta && meta.status !== 'ended') {
    $('#resume').innerHTML = `<div class="card row between" style="border:2px solid var(--green)"><span>You have a game in progress: <strong style="color:var(--logo);letter-spacing:3px">${last}</strong></span>
      <button class="btn" id="resumeBtn">Go back to it</button></div>`;
    $('#resumeBtn').onclick = () => openConsole(last);
  }
})();

$('#setupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const hostName = $('#sName').value.trim();
  const acts = [...document.querySelectorAll('input[name="act"]:checked')].map((i) => i.value);
  if (!acts.length) { alert('Pick at least one activity.'); return; }
  localStorage.setItem('ff-host-name', hostName);
  let c; for (let i = 0; i < 10; i++) { c = makeCode(); if (!(await db.get(gamePath(c, 'meta')))) break; }
  const teams = {};
  if (mode === 'teams') TEAM_SET.slice(0, +$('#sTeams').value).forEach((t, i) => { teams['t' + (i + 1)] = t; });
  await db.set(gamePath(c), {
    meta: { hostName, mode, created: Date.now(), status: 'open', acts: Object.fromEntries(acts.map((a) => [a, true])) },
    teams, state: { screen: 'lobby', act: '', endsAt: 0, duration: 0, round: 0 }
  });
  localStorage.setItem('ff-host-code', c);
  openConsole(c);
});

function openConsole(c) {
  code = c;
  $('#setup').classList.add('hidden');
  $('#console').classList.remove('hidden');
  $('#topRight').innerHTML = `<span>Join code</span><span class="codebox">${c}</span>
    <button class="btn ghost-w sm" data-act="copyLink">Copy join link</button>`;
  db.on(gamePath(c), (v) => { G = v; render(); });
}

// ---------- Render ----------
function render() {
  if (!G || !G.meta) return;
  const st = G.state || {};
  const key = st.screen + st.act + st.round;
  if (key !== lastScreenKey) { lastScreenKey = key; view = st.screen === 'activity' || st.screen === 'debrief' ? st.act : st.screen === 'results' ? 'results' : view; }
  const acts = ACTIVITY_ORDER.filter((a) => G.meta.acts?.[a]);
  patch($('#steps'), [['lobby', 'Lobby', `${list(G.players).length} joined`], ...acts.map((a) => [a, ACTIVITIES[a].name, st.act === a && st.screen !== 'lobby' && st.screen !== 'results' ? (st.screen === 'debrief' ? 'Debrief showing' : 'Live now') : `About ${ACTIVITIES[a].minutes} min`]), ['results', 'Final results', 'Podium and badges']]
    .map(([id, n, sub]) => `<button data-act="view" data-v="${id}" class="${view === id ? 'on' : ''}">${id === st.act && st.screen === 'activity' ? icon('bolt', 18, '#FAA41A') : icon('check', 18, '#5C5D5F')}<span>${esc(n)}<small>${esc(sub)}</small></span></button>`).join(''));
  patch($('#hboard'), renderLeaderboard(G));
  const cl = $('#chatList'); const atBottom = cl.scrollHeight - cl.scrollTop - cl.clientHeight < 40;
  patch(cl, renderChat(G, { isHost: true })); if (atBottom) cl.scrollTop = cl.scrollHeight;
  if (view === 'lobby') return lobby();
  if (view === 'results') return results();
  const live = st.act === view && (st.screen === 'activity' || st.screen === 'debrief');
  return live ? control(view) : prepare(view);
}

// ---------- Lobby ----------
function lobby() {
  mount($('#hmain'), 'lobby', () => `
    <div class="card dark" style="padding:28px"><div class="row between" style="align-items:flex-start;gap:24px">
      <div style="flex:1 1 300px"><h1 class="big">Lobby</h1><p class="lead light">Share the code or the join link in the Teams chat. Players join at the player page.</p>
        <div class="row" style="margin-top:16px"><button class="btn green" data-act="copyLink">Copy join link</button><button class="btn ghost-w" data-act="copyCode">Copy code</button></div></div>
      <div class="tiles" style="flex:0 1 380px">${code.split('').map((ch) => `<span>${ch}</span>`).join('')}</div></div></div>
    <div class="row between"><h2 id="joinedCount"></h2><div class="row" id="lobbyBtns"></div></div>
    <div id="hTeams"></div>`);
  const players = list(G.players).sort((a, b) => a.joined - b.joined);
  patch($('#joinedCount'), `${players.length} ${players.length === 1 ? 'player has' : 'players have'} joined`);
  const first = ACTIVITY_ORDER.find((a) => G.meta.acts?.[a]);
  patch($('#lobbyBtns'), (isTeams(G) ? '<button class="btn ghost" data-act="shuffle">Shuffle teams</button>' : '') +
    (first ? `<button class="btn" data-act="view" data-v="${first}">Next: ${esc(ACTIVITIES[first].name)}</button>` : ''));
  const row = (p) => `<li class="${p.online === false ? 'offline' : ''}"><span class="av" style="width:32px;height:32px">${icon(p.avatar, 18, '#BBD437', 2.4)}</span>${esc(p.name)}
    ${isTeams(G) ? `<button data-act="move" data-p="${p.id}" aria-label="Move ${esc(p.name)} to the next team">Move</button>` : ''}
    <button data-act="kick" data-p="${p.id}" aria-label="Remove ${esc(p.name)}" style="margin-left:${isTeams(G) ? '0' : 'auto'}">Remove</button></li>`;
  if (isTeams(G)) {
    patch($('#hTeams'), `<div class="grid3">${list(G.teams).map((t) => `<div class="team"><div class="team-h" style="background:${t.color};color:${t.fg}"><span>${esc(t.name)}</span><span style="font-size:13px;font-weight:500">${plural(players.filter((p) => p.team === t.id).length, 'player')}</span></div>
      <ul>${players.filter((p) => p.team === t.id).map(row).join('') || '<li class="muted">Nobody yet</li>'}</ul></div>`).join('')}</div>`);
  } else {
    patch($('#hTeams'), `<div class="team"><ul>${players.map(row).join('') || '<li class="muted">Waiting for players...</li>'}</ul></div>`);
  }
}

// ---------- Prepare an activity ----------
function prepare(act) {
  const a = ACTIVITIES[act];
  const picker = {
    spot: '',
    twenty: `<label class="lbl" for="pPick">Which problem are you thinking of?</label><select id="pPick" class="input">${FAULTS.map((f) => `<option value="${f.id}">${esc(f.title)} (${esc(f.answer)})</option>`).join('')}</select>`,
    auction: `<label class="lbl" for="pPick">Scenario</label><select id="pPick" class="input">${AUCTIONS.map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select>`,
    vague: `<label class="lbl" for="pPick">Customer to play</label><select id="pPick" class="input">${PERSONAS.map((p) => `<option value="${p.id}">${esc(p.customer)}: "${esc(p.opening)}"</option>`).join('')}</select>`
  }[act];
  mount($('#hmain'), 'prep-' + act, () => `<div class="card" style="display:flex;flex-direction:column;gap:18px">
    <div><h1 class="big">${esc(a.name)}</h1><p class="lead">${esc(a.skill)}.</p></div>
    <div class="howto"><strong>What players see:</strong> ${esc(a.how)}</div>
    ${picker ? `<div>${picker}</div>` : ''}
    <div><label class="lbl" for="pMins">Time limit (minutes)</label><input id="pMins" class="input" type="number" min="1" max="30" value="${a.minutes}" style="max-width:140px"></div>
    <div class="row"><button class="btn lg" data-act="start" data-a="${act}">Start ${esc(a.name)} for everyone</button>
    ${G.state?.screen === 'activity' ? `<span class="muted">This ends ${esc(ACTIVITIES[G.state.act]?.name || '')}, which is still running.</span>` : ''}</div></div>`);
}

// ---------- Live control ----------
function control(act) {
  const a = ACTIVITIES[act], st = G.state;
  const deb = st.screen === 'debrief';
  const built = mount($('#hmain'), `ctl-${act}-${st.round}`, () => `
    <div class="hud"><h1>${esc(a.name)}</h1><div class="bar"><i data-bar style="width:100%"></i></div><span class="timer" data-timer>--:--</span>
      <div class="row"><button class="btn ghost-w sm" data-act="addMin">Add 1 min</button><button class="btn ghost-w sm" data-act="endNow">End now</button></div></div>
    <div class="row" id="ctlBtns"></div>
    <div id="ctlBody"></div>`);
  patch($('#ctlBtns'), (deb ? `<button class="btn ghost" data-act="backToGame">Back to the game screen</button>` : `<button class="btn green" data-act="debrief">Show the real-world debrief to everyone</button>`) +
    `<button class="btn ghost" data-act="toLobby">Back to lobby</button>` + (deb ? `<span class="muted">Players are seeing the debrief.</span>` : ''));
  if (deb) { mount($('#ctlBody'), 'deb', () => `<div class="card">${renderDebrief(act)}</div>`); return; }
  if ($('#ctlBody').dataset.key === 'deb') $('#ctlBody').dataset.key = '';
  ({ spot: ctlSpot, twenty: ctlTwenty, auction: ctlAuction, vague: ctlVague })[act](built);
}

function ctlSpot() {
  const sp = G.spot || {};
  mount($('#ctlBody'), 'spot', () => `<div class="card"><div class="row between"><h2>Progress</h2><button class="btn ghost sm" data-act="spotReveal" id="revBtn">Reveal answers</button></div><div id="spotProg" style="display:flex;flex-direction:column;gap:12px"></div>
    <div class="row" style="margin-top:14px;font-size:13px"><span class="row"><span style="width:12px;height:12px;border-radius:3px;background:var(--green)"></span>Found</span><span class="row"><span style="width:12px;height:12px;border-radius:3px;background:var(--orange)"></span>Found with a hint (half points)</span></div></div>
    <div class="card"><h2>The ${Object.keys(SPOT_DIFFS).length} differences</h2><div class="row">${Object.values(SPOT_DIFFS).map((d) => `<span class="chip ok">${esc(d)}</span>`).join('')}</div></div>`);
  const ids = Object.keys(SPOT_DIFFS);
  patch($('#spotProg'), sides(G).map((s) => {
    const f = sp.found?.[s.id] || {};
    return `<div class="prog"><strong>${esc(s.name)}</strong><div class="cells">${ids.map((id) => `<span class="${f[id] ? (f[id].hint ? 'h' : 'f') : ''}" title="${esc(SPOT_DIFFS[id])}"></span>`).join('')}</div>
      <span>${Object.keys(f).length} of ${ids.length}</span><strong style="text-align:right">${G.scores?.[s.id] || 0}</strong></div>`;
  }).join('') || '<p class="empty">No players yet.</p>');
  $('#revBtn').disabled = !!sp.reveal;
}

function ctlTwenty() {
  const t = G.twenty || {};
  mount($('#ctlBody'), 'twenty', () => `<div class="card dark row between" style="align-items:flex-start"><div><div class="light muted">Players see</div><h2 style="font-size:24px">${esc(t.fault?.title)}</h2>
    <div class="light muted" style="margin-top:10px">Only you see the cause</div><p style="margin:4px 0 0;color:var(--green);font-weight:700;font-size:17px">${esc(t.fault?.answer)}</p></div>
    <button class="btn green" data-act="twentyReveal" id="tRev">Reveal the answer</button></div>
    <div class="grid2"><div class="card"><div class="row between"><h2>Questions</h2><span class="chip g" id="tCount"></span></div><ul class="qlist" id="tQs"></ul></div>
    <div class="card"><h2>Guesses</h2><ul class="qlist" id="tGs"></ul></div></div>`);
  const qs = list(t.questions).sort((a, b) => (a.id < b.id ? -1 : 1));
  const answered = qs.filter((q) => q.answer).length;
  patch($('#tCount'), `${answered} of ${TWENTY_LIMIT} used`);
  const lab = { yes: 'Yes', no: 'No', sortof: 'Sort of', irrelevant: 'Doesn\'t matter' };
  patch($('#tQs'), qs.length ? [...qs.filter((q) => !q.answer), ...qs.filter((q) => q.answer).reverse()].map((q) => `<li><div class="qbody">${esc(q.text)}<div class="who">${esc(q.name)}, ${esc(sideName(G, q.side))}</div>
    ${q.answer ? '' : `<div class="row" style="margin-top:8px">${Object.entries(lab).map(([k, v]) => `<button class="btn sm ${k === 'yes' ? 'ok' : k === 'no' ? 'bad' : 'ghost'}" data-act="answer" data-q="${q.id}" data-v="${k}">${v}</button>`).join('')}</div>`}</div>
    ${q.answer ? `<span class="ans ${q.answer === 'no' ? 'no' : q.answer === 'irrelevant' ? 'wait' : 'yes'}">${lab[q.answer]}</span>` : ''}</li>`).join('') : '<p class="empty">Questions appear here as teams ask them.</p>');
  const gs = list(t.guesses).sort((a, b) => (a.id < b.id ? 1 : -1));
  patch($('#tGs'), gs.length ? gs.map((g) => `<li><div class="qbody">${esc(g.text)}<div class="who">${esc(sideName(G, g.side))}</div>
    ${g.verdict ? '' : `<div class="row" style="margin-top:8px"><button class="btn sm ok" data-act="guessRight" data-g="${g.id}">Correct</button><button class="btn sm bad" data-act="guessWrong" data-g="${g.id}">Not quite (-25)</button></div>`}</div>
    ${g.verdict === 'right' ? '<span class="ans yes">Correct</span>' : g.verdict === 'wrong' ? '<span class="ans no">Not quite</span>' : ''}</li>`).join('') : '<p class="empty">No guesses yet.</p>');
  $('#tRev').disabled = !!t.revealed;
}

function ctlAuction() {
  const au = G.auction || {};
  const sc = AUCTIONS.find((x) => x.id === au.scenario); if (!sc) return;
  mount($('#ctlBody'), 'auction', () => `<div class="card dark row between" style="align-items:flex-start"><div><h2 style="font-size:22px">${esc(sc.title)}</h2>
    <p style="margin:8px 0 0;color:var(--green);font-weight:700">Answer: ${esc(sc.causes[sc.correct])}</p></div><button class="btn green" data-act="auReveal" id="aRev">Reveal key questions</button></div>
    <div class="card"><h2>Teams</h2><div id="auTable"></div></div>
    <div class="card"><h2>Key questions</h2><ul class="qlist">${sc.questions.filter((q) => q.key).map((q) => `<li><div class="qbody"><strong>${esc(q.q)}</strong> (${q.cost} pts)<div class="who">${esc(q.a)}</div></div></li>`).join('')}</ul></div>`);
  patch($('#auTable'), `<table style="width:100%;border-collapse:collapse;color:var(--logo)"><thead><tr style="text-align:left;font-size:13px;color:var(--grey)"><th style="padding:6px 0">Team</th><th>Questions bought</th><th>Points left</th><th>Wrong guesses</th><th>Status</th></tr></thead><tbody>
    ${sides(G).map((s) => { const b = Object.keys(au.bought?.[s.id] || {}).length; const d = au.diagnosis?.[s.id]; const w = Object.keys(au.wrong?.[s.id] || {}).length;
      return `<tr style="border-top:1px solid var(--line)"><td style="padding:10px 0;font-weight:700">${esc(s.name)}</td><td>${b}</td><td>${AUCTION_BUDGET - (au.spent?.[s.id] || 0)}</td><td>${w}</td><td>${d?.correct ? '<span class="chip g">Solved</span>' : '<span class="muted">Investigating</span>'}</td></tr>`; }).join('')}</tbody></table>`);
  $('#aRev').disabled = !!au.revealed;
}

function ctlVague() {
  const v = G.vague || {};
  const per = PERSONAS.find((x) => x.id === v.persona); if (!per) return;
  mount($('#ctlBody'), 'vague', () => `<div class="grid2">
    <div class="card dark"><div class="light muted">You are ${esc(per.customer)}. Your opening line:</div><div class="speech" style="margin-top:8px">"${esc(per.opening)}"</div>
      <div class="light muted" style="margin-top:14px">The real problem (players don't see this)</div><p style="margin:4px 0 0;color:var(--green);font-weight:700">${esc(per.cause)}</p>
      <div class="light muted" style="margin-top:14px">Only share these if someone asks the right question</div><ul class="facts">${per.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <button class="btn green" data-act="vReveal" id="vRev" style="margin-top:14px">Reveal the real problem</button></div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <form class="card" id="vComposer"><h2 id="vTo">Pick a question to reply to</h2>
        <label for="vReply" class="sr">Your reply</label><input id="vReply" class="input" maxlength="200" placeholder="Answer only what they asked" disabled>
        <div class="quick" style="margin-top:10px">${per.replies.map((r) => `<button type="button" data-act="quick" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
        <div class="row" style="margin-top:12px"><button class="btn" id="vSend" disabled>Send reply</button><label class="row" style="color:var(--logo);font-weight:500"><input type="checkbox" id="vStar"> Star this question (+25)</label></div></form>
      <div class="card"><h2>Diagnoses</h2><ul class="qlist" id="vDiag"></ul></div></div></div>
    <div class="card"><h2>Questions from teams</h2><ul class="qlist" id="vQs" style="max-height:none"></ul></div>`);
  const qs = list(v.questions).sort((a, b) => (a.id < b.id ? 1 : -1));
  patch($('#vQs'), qs.length ? [...qs.filter((q) => !q.reply), ...qs.filter((q) => q.reply)].map((q) => `<li style="${replyTo === q.id ? 'outline:3px solid var(--blue)' : ''}"><div class="qbody"><strong>${esc(q.text)}</strong>
    <div class="who">${esc(q.name)}, ${esc(sideName(G, q.side))}</div>${q.reply ? `<div style="margin-top:4px">${esc(per.customer)}: ${esc(q.reply)}</div>` : ''}</div>
    ${q.star ? `<span class="chip g">${icon('star', 14, '#044D66')} +25</span>` : ''}${q.reply ? '' : `<button class="btn sm" data-act="replyTo" data-q="${q.id}">Reply</button>`}</li>`).join('') : '<p class="empty">Questions appear here as teams ask them.</p>');
  const ds = list(v.diagnosis).sort((a, b) => (a.id < b.id ? 1 : -1));
  patch($('#vDiag'), ds.length ? ds.map((d) => `<li><div class="qbody">${esc(d.text)}<div class="who">${esc(sideName(G, d.side))}</div>
    ${d.verdict ? '' : `<div class="row" style="margin-top:8px"><button class="btn sm ok" data-act="vRight" data-d="${d.id}">Correct</button><button class="btn sm bad" data-act="vWrong" data-d="${d.id}">Not quite</button></div>`}</div>
    ${d.verdict === 'right' ? '<span class="ans yes">Correct</span>' : d.verdict === 'wrong' ? '<span class="ans no">Not quite</span>' : ''}</li>`).join('') : '<p class="empty">No diagnoses yet.</p>');
  $('#vRev').disabled = !!v.revealed;
}

// ---------- Results ----------
function results() {
  const showing = G.state?.screen === 'results';
  mount($('#hmain'), 'results', () => `<div class="card"><div class="row between"><h1 class="big">Final results</h1><div class="row" id="resBtns"></div></div><div id="resBoard" style="margin-top:18px"></div></div>
    <div class="card dark"><h2>Badges unlocked</h2><div id="resBadges"></div></div>`);
  patch($('#resBtns'), (showing ? '<span class="chip g">Showing on everyone\'s screen</span>' : '<button class="btn green" data-act="showResults">Show results to everyone</button>') +
    (G.meta.status === 'ended' ? '<span class="chip o">Game ended</span>' : '<button class="btn ghost" data-act="endGame">End game</button>'));
  const r = ranked(G);
  patch($('#resBoard'), `<div class="grid3" style="align-items:end">${[1, 0, 2].map((i) => r[i] ? `<div style="text-align:center"><strong style="color:var(--logo);font-size:18px">${esc(r[i].name)}</strong>
    <div class="muted">${r[i].score} pts</div><div style="height:${[190, 140, 100][i]}px;background:${['#BBD437', '#007AC6', '#044D66'][i]};color:${i ? '#fff' : '#044D66'};border-radius:14px 14px 0 0;margin-top:8px;display:grid;place-items:start center;padding-top:12px;font-size:56px;font-weight:900">${i + 1}</div></div>` : '<div></div>').join('')}</div>`);
  patch($('#resBadges'), renderBadges(G));
}

// ---------- Actions ----------
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const toast = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); };
const copy = (t, msg) => navigator.clipboard?.writeText(t).then(() => toast(msg), () => prompt('Copy this:', t));

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b || !code) return;
  const act = b.dataset.act;
  const st = G?.state || {};
  switch (act) {
    case 'copyLink': return copy(joinUrl(), 'Join link copied. Paste it in the Teams chat.');
    case 'copyCode': return copy(code, 'Code copied');
    case 'view': view = b.dataset.v; $('#hmain').dataset.key = ''; return render();
    case 'shuffle': {
      const ids = Object.keys(G.teams || {}); const ps = Object.keys(G.players || {}).sort(() => Math.random() - 0.5);
      const upd = {}; ps.forEach((p, i) => { upd[`players/${p}/team`] = ids[i % ids.length]; });
      return db.update(P(''), upd);
    }
    case 'move': {
      const ids = Object.keys(G.teams || {}); const cur = G.players[b.dataset.p]?.team;
      return db.set(P(`players/${b.dataset.p}/team`), ids[(ids.indexOf(cur) + 1) % ids.length]);
    }
    case 'kick': if (confirm('Remove this player from the game?')) db.remove(P(`players/${b.dataset.p}`)); return;
    case 'start': {
      const a = b.dataset.a; const mins = Math.max(1, Math.min(30, +($('#pMins')?.value) || ACTIVITIES[a].minutes));
      const pick = $('#pPick')?.value;
      const init = { spot: { started: true }, twenty: { fault: FAULTS.find((f) => f.id === pick) || FAULTS[0] }, auction: { scenario: pick || AUCTIONS[0].id }, vague: { persona: pick || PERSONAS[0].id } }[a];
      replyTo = null;
      return db.update(P(''), { state: { screen: 'activity', act: a, endsAt: Date.now() + mins * 60000, duration: mins * 60000, round: Date.now() }, [a]: init });
    }
    case 'addMin': return db.update(P('state'), { endsAt: Math.max(Date.now(), st.endsAt || 0) + 60000, duration: (st.duration || 0) + 60000 });
    case 'endNow': return db.set(P('state/endsAt'), Date.now());
    case 'debrief': return db.update(P('state'), { screen: 'debrief', endsAt: Math.min(st.endsAt || 0, Date.now()) });
    case 'backToGame': return db.set(P('state/screen'), 'activity');
    case 'toLobby': view = 'lobby'; return db.update(P('state'), { screen: 'lobby', endsAt: 0 });
    case 'showResults': return db.update(P('state'), { screen: 'results', endsAt: 0 });
    case 'endGame': if (confirm('End the game? Players can no longer join with this code.')) { db.set(P('meta/status'), 'ended'); db.set(P('state/screen'), 'results'); localStorage.removeItem('ff-host-code'); } return;
    case 'spotReveal': return db.set(P('spot/reveal'), true);
    case 'answer': return db.set(P(`twenty/questions/${b.dataset.q}/answer`), b.dataset.v);
    case 'guessRight': {
      const g = G.twenty.guesses[b.dataset.g]; if (G.twenty.solved?.[g.side]) return db.set(P(`twenty/guesses/${b.dataset.g}/verdict`), 'right');
      const used = list(G.twenty.questions).filter((q) => q.answer).length;
      db.update(P('twenty'), { [`guesses/${b.dataset.g}/verdict`]: 'right', [`solved/${g.side}`]: { qUsed: used, ts: Date.now() } });
      addScore(code, g.side, 50 + 10 * Math.max(0, TWENTY_LIMIT - used));
      return toast(`${sideName(G, g.side)} solved it after ${plural(used, 'question')}`);
    }
    case 'guessWrong': { const g = G.twenty.guesses[b.dataset.g]; db.set(P(`twenty/guesses/${b.dataset.g}/verdict`), 'wrong'); return addScore(code, g.side, -25); }
    case 'twentyReveal': return db.set(P('twenty/revealed'), true);
    case 'auReveal': return db.set(P('auction/revealed'), true);
    case 'replyTo': {
      replyTo = b.dataset.q; const q = G.vague.questions[replyTo];
      $('#vTo').textContent = `Reply to: "${q.text}"`; $('#vReply').disabled = false; $('#vSend').disabled = false; $('#vStar').checked = false; $('#vReply').focus();
      $('#vQs')._html = undefined; return render();
    }
    case 'quick': { if (!replyTo) return toast('Pick a question to reply to first'); $('#vReply').value = b.dataset.r; return $('#vReply').focus(); }
    case 'vRight': {
      const d = G.vague.diagnosis[b.dataset.d];
      const first = !list(G.vague.diagnosis).some((x) => x.verdict === 'right');
      const already = list(G.vague.diagnosis).some((x) => x.verdict === 'right' && x.side === d.side);
      db.set(P(`vague/diagnosis/${b.dataset.d}/verdict`), 'right');
      if (!already) addScore(code, d.side, 100 + (first ? 50 : 0));
      return;
    }
    case 'vWrong': return db.set(P(`vague/diagnosis/${b.dataset.d}/verdict`), 'wrong');
    case 'vReveal': return db.set(P('vague/revealed'), true);
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'vComposer') {
    e.preventDefault();
    const text = $('#vReply').value.trim(); if (!replyTo || !text) return;
    const q = G.vague.questions[replyTo]; const star = $('#vStar').checked;
    db.update(P(`vague/questions/${replyTo}`), { reply: text, star });
    if (star) { addScore(code, q.side, 25); bump(code, q.pid, 'stars'); }
    replyTo = null; $('#vReply').value = ''; $('#vReply').disabled = true; $('#vSend').disabled = true; $('#vStar').checked = false;
    $('#vTo').textContent = 'Pick a question to reply to';
  }
  if (e.target.id === 'chatForm') {
    e.preventDefault();
    const inp = $('#chatInput'); if (!inp.value.trim()) return;
    sendChat(code, { host: true, name: G.meta.hostName || 'Host', text: inp.value, to: 'all' });
    inp.value = '';
  }
});

setInterval(() => {
  if (!G) return;
  const t = timeLeft(G);
  document.querySelectorAll('[data-timer]').forEach((el) => { el.textContent = t === null ? '--:--' : fmt(t); el.classList.toggle('low', t !== null && t < 30000); });
  const dur = G.state?.duration || 1;
  document.querySelectorAll('[data-bar]').forEach((el) => { el.style.width = (t === null ? 100 : Math.max(0, Math.min(100, (t / dur) * 100))) + '%'; });
}, 250);
void sideColor;
