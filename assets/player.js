// Player (learner) page.
import { db, demoMode } from './db.js';
import {
  esc, list, uid, patch, mount, icon, LOGO, AVATAR_KEYS, isTeams, sideOf, sideName, sideColor, sides,
  gamePath, addScore, bump, fmt, timeLeft, timeUp, renderChat, sendChat, renderLeaderboard, renderBadges, renderDebrief, ranked
} from './core.js';
import { ACTIVITIES, SPOT_DIFFS, spotPanel, TWENTY_LIMIT, AUCTIONS, AUCTION_BUDGET, PERSONAS } from './content.js';

const $ = (s) => document.querySelector(s);
let code = null, pid = null, G = null, chatTab = 'all', avatar = 'lens';
const P = (p) => gamePath(code, p);

if (demoMode) $('#demoBar').classList.remove('hidden');
$('#joinLogo').insertAdjacentHTML('afterbegin', LOGO);
$('#appLogo').insertAdjacentHTML('afterbegin', LOGO);

// ---------- Join ----------
const params = new URLSearchParams(location.search);
$('#jCode').value = (params.get('code') || '').toUpperCase();
function drawAvatars() {
  $('#avatars').innerHTML = AVATAR_KEYS.map((k) => `<button type="button" data-act="avatar" data-k="${k}" aria-label="Avatar ${k}" aria-pressed="${k === avatar}"
    style="aspect-ratio:1;border-radius:14px;border:3px solid ${k === avatar ? 'var(--green)' : 'transparent'};background:${k === avatar ? 'var(--logo)' : 'var(--bg)'};display:grid;place-items:center;padding:0">
    ${icon(k, 26, k === avatar ? '#BBD437' : '#044D66')}</button>`).join('');
}
drawAvatars();

$('#joinForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const c = $('#jCode').value.trim().toUpperCase();
  const name = $('#jName').value.trim();
  const err = $('#joinErr');
  if (c.length !== 6) { err.textContent = 'Game codes are 6 characters. Check the code in the Teams chat.'; return; }
  if (!name) { err.textContent = 'Enter your name so your team knows who you are.'; return; }
  err.textContent = 'Joining...';
  const meta = await db.get(gamePath(c, 'meta'));
  if (!meta) { err.textContent = `No game found with code ${c}. Check the code with your trainer.`; return; }
  if (meta.status === 'ended') { err.textContent = 'That game has ended. Ask your trainer for the new code.'; return; }
  code = c;
  pid = sessionStorage.getItem('ff-pid-' + c) || uid();
  sessionStorage.setItem('ff-pid-' + c, pid);
  localStorage.setItem('ff-name', name);
  const players = (await db.get(P('players'))) || {};
  let team = players[pid]?.team || '';
  if (meta.mode === 'teams' && !team) {
    const teams = (await db.get(P('teams'))) || {};
    const counts = Object.keys(teams).map((t) => [t, Object.values(players).filter((p) => p.team === t).length]);
    counts.sort((a, b) => a[1] - b[1]);
    team = counts[0]?.[0] || '';
  }
  await db.set(P('players/' + pid), { name, avatar, team, joined: Date.now(), online: true });
  db.onDisconnectSet(P('players/' + pid + '/online'), false);
  history.replaceState(null, '', '?code=' + c);
  $('#join').classList.add('hidden');
  $('#app').classList.remove('hidden');
  db.on(gamePath(c), (v) => { G = v; render(); });
});
$('#jName').value = localStorage.getItem('ff-name') || '';

// ---------- Render ----------
const side = () => sideOf(G, pid);
const me = () => G?.players?.[pid];

function render() {
  if (!G || !G.meta) { $('#main').innerHTML = '<div class="card"><h2>This game has closed</h2><p>Ask your trainer for a new code.</p></div>'; return; }
  if (!me()) { $('#main').innerHTML = '<div class="card"><h2>You\'ve been removed from this game</h2><p>Refresh the page to join again.</p></div>'; return; }
  const s = side();
  const teamName = isTeams(G) ? sideName(G, s) : 'Solo';
  patch($('#teamPill'), esc(teamName));
  patch($('#meBar'), `<span><strong style="font-size:18px">${G.scores?.[s] || 0}</strong> pts</span>
    <span style="display:flex;align-items:center;gap:8px;background:var(--logo);border-radius:999px;padding:4px 14px 4px 4px">
    <span class="av" style="width:30px;height:30px;background:var(--green)">${icon(me().avatar, 16, '#044D66', 2.6)}</span>${esc(me().name)}</span>`);
  patch($('#board'), renderLeaderboard(G, s));
  renderChatArea();
  const st = G.state || { screen: 'lobby' };
  if (G.meta.status === 'ended' && st.screen !== 'results') return showResults();
  if (st.screen === 'activity' && ACTIVITIES[st.act]) return showActivity(st);
  if (st.screen === 'debrief') return mount($('#main'), 'debrief-' + st.act + st.round, () => `<div class="card">${renderDebrief(st.act)}</div>`);
  if (st.screen === 'results') return showResults();
  showLobby();
}

function renderChatArea() {
  const teams = isTeams(G);
  if (!teams) chatTab = 'all';
  patch($('#chatTabs'), `<button type="button" data-act="chatTab" data-t="all" aria-pressed="${chatTab === 'all'}">Everyone</button>` +
    (teams ? `<button type="button" data-act="chatTab" data-t="team" aria-pressed="${chatTab === 'team'}">My team</button>` : ''));
  const list = $('#chatList');
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  const want = chatTab === 'team' ? side() : 'all';
  const chat = Object.fromEntries(Object.entries(G.chat || {}).filter(([, m]) => m.to === want));
  patch(list, renderChat({ ...G, chat }, { side: side(), isHost: false }));
  if (atBottom) list.scrollTop = list.scrollHeight;
  $('#chatInput').placeholder = chatTab === 'team' ? 'Message your team' : 'Message everyone';
}
$('#chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('#chatInput');
  if (!inp.value.trim()) return;
  sendChat(code, { pid, name: me().name, avatar: me().avatar, text: inp.value, to: chatTab === 'team' ? side() : 'all' });
  bump(code, pid, 'chats');
  inp.value = '';
});

// ---------- Lobby ----------
function showLobby() {
  mount($('#main'), 'lobby', () => `
    <div class="card dark" style="padding:30px">
      <span class="row" style="color:var(--green);font-weight:500"><span style="width:10px;height:10px;border-radius:50%;background:var(--green)"></span>Waiting for ${esc(G.meta.hostName || 'your trainer')} to start</span>
      <h1 class="big" style="margin-top:10px">You're in, ${esc((me().name || '').split(' ')[0])}.</h1>
      <p class="lead light">Chat with your team while everyone joins. Games appear here as soon as your trainer starts them.</p>
    </div>
    <div class="card" id="lobbyTeam"></div>
    <div class="card"><h2>Today's activities</h2><div class="grid2" id="lobbyActs"></div></div>`);
  const s = side();
  if (isTeams(G)) {
    const mates = list(G.players).filter((p) => p.team === s);
    const c = sideColor(G, s);
    patch($('#lobbyTeam'), `<div class="row between" style="margin-bottom:14px"><h2 style="margin:0">Your team: ${esc(sideName(G, s))}</h2>
      <span class="chip" style="background:${c.color};color:${c.fg}">${mates.length} ${mates.length === 1 ? 'player' : 'players'}</span></div>
      <div class="grid3">${mates.map((m) => `<div class="card soft row" style="padding:12px">${avatarOf(m)}<div><strong style="color:var(--logo)">${esc(m.name)}</strong>
      <div class="muted">${m.id === pid ? 'You' : m.online === false ? 'Offline' : 'Ready'}</div></div></div>`).join('')}</div>`);
  } else {
    patch($('#lobbyTeam'), `<h2>Individual play</h2><p style="margin:0">Everyone plays for their own score. ${list(G.players).length} players have joined.</p>`);
  }
  const acts = Object.keys(G.meta.acts || {});
  patch($('#lobbyActs'), acts.map((a) => `<div class="card soft"><strong style="color:var(--logo)">${esc(ACTIVITIES[a].name)}</strong><div class="muted" style="margin-top:4px">${esc(ACTIVITIES[a].skill)}</div></div>`).join(''));
}
const avatarOf = (p) => `<span class="av" style="width:40px;height:40px">${icon(p.avatar, 22, '#BBD437', 2.4)}</span>`;

// ---------- Activity shell ----------
function showActivity(st) {
  const a = ACTIVITIES[st.act];
  const built = mount($('#main'), `act-${st.act}-${st.round}`, () => `
    <div class="hud"><h1>${esc(a.name)}</h1><div class="bar"><i data-bar style="width:100%"></i></div>
      <span class="timer" data-timer>--:--</span><span id="hudExtra" class="row"></span></div>
    <div class="howto">${esc(a.how)}</div>
    <div class="timesup">Time's up. Watch the host's screen for results.</div>
    <div id="actBody"></div>`);
  const fn = { spot: playSpot, twenty: playTwenty, auction: playAuction, vague: playVague }[st.act];
  fn(built);
}

// ---------- Spot the Difference ----------
function playSpot(built) {
  const s = side(), sp = G.spot || {};
  if (built) {
    $('#actBody').innerHTML = `<p style="margin:0 0 10px;color:var(--logo)"><strong>The customer says:</strong> "Half our tenant charges have disappeared and I can't add new ones."</p>
      <div class="grid2"><div><div class="row between" style="margin-bottom:8px"><h2 style="font-size:17px">Working site</h2><span class="chip ok">Known good</span></div>${spotPanel('good')}</div>
      <div class="play-area"><div class="row between" style="margin-bottom:8px"><h2 style="font-size:17px">Customer's site</h2><span class="chip o">Click the differences</span></div><div id="custPanel" class="needs-time"></div></div></div>
      <div class="card row between" style="margin-top:16px"><div class="row" id="spotFound"></div>
      <button class="btn needs-time" data-act="spotHint" id="hintBtn">${icon('bulb', 18, '#BBD437')} Use a hint</button></div>`;
  }
  const found = Object.fromEntries(Object.keys(sp.found?.[s] || {}).map((k) => [k, true]));
  const hinted = sp.hinted?.[s] || {};
  const shownFound = sp.reveal ? Object.fromEntries(Object.keys(SPOT_DIFFS).map((k) => [k, true])) : found;
  patch($('#custPanel'), spotPanel('cust', { found: shownFound, hinted }).replace('class="sim"', 'class="sim cust"'));
  const n = Object.keys(found).length, total = Object.keys(SPOT_DIFFS).length;
  patch($('#spotFound'), `<strong style="color:var(--logo)">Found ${n} of ${total}</strong>` +
    Object.keys(found).map((k) => `<span class="chip ok">${icon('check', 14, '#0F845A', 3)}${esc(SPOT_DIFFS[k])}</span>`).join('') +
    (sp.reveal ? '<span class="chip g">Answers revealed</span>' : ''));
  const used = sp.hints?.[s] || 0;
  $('#hintBtn').disabled = used >= 2 || n >= total || !!sp.reveal;
  $('#hintBtn').lastChild.textContent = ` Use a hint (${2 - used} left)`;
  const streak = sp.streak?.[s] || 0;
  patch($('#hudExtra'), streak >= 2 ? `<span class="chip o">${icon('bolt', 14, '#044D66')} Streak ${streak}${streak >= 3 ? ' x2' : ''}</span>` : '');
}
document.addEventListener('click', async (e) => {
  const panel = e.target.closest('#custPanel');
  if (!panel || !G || G.state?.act !== 'spot' || timeUp(G) || G.spot?.reveal) return;
  const s = side();
  const hot = e.target.closest('[data-diff]');
  if (hot) {
    const id = hot.dataset.diff;
    if (G.spot?.found?.[s]?.[id]) return;
    const hinted = !!G.spot?.hinted?.[s]?.[id];
    const res = await db.tx(P(`spot/found/${s}/${id}`), (v) => (v ? undefined : { by: pid, ts: Date.now(), hint: hinted }));
    if (res && res.committed === false) return;
    const streak = (G.spot?.streak?.[s] || 0) + 1;
    db.set(P(`spot/streak/${s}`), streak);
    addScore(code, s, (hinted ? 50 : 100) * (streak >= 3 ? 2 : 1));
    bump(code, pid, 'finds');
  } else if (!e.target.closest('[data-neutral]') && e.target.closest('.sim')) {
    db.set(P(`spot/streak/${s}`), 0);
    addScore(code, s, -25);
    panel.classList.remove('flash-bad'); void panel.offsetWidth; panel.classList.add('flash-bad');
  }
});

// ---------- 20 Questions ----------
function playTwenty(built) {
  const t = G.twenty || {}, s = side();
  if (built) {
    $('#actBody').innerHTML = `<div class="card dark"><div class="muted light">The host is thinking of this problem. Work out why it's happening.</div>
      <h2 style="font-size:28px;margin-top:6px" id="tqTitle"></h2><div id="tqReveal"></div></div>
      <div class="grid2">
        <div class="card"><div class="row between"><h2>Questions</h2><span class="chip g" id="tqCount"></span></div><ul class="qlist" id="tqList"></ul></div>
        <div style="display:flex;flex-direction:column;gap:20px">
          <form class="card needs-time" data-form="ask"><label class="lbl" for="tqAsk">Ask a yes/no question</label>
            <div class="row"><input id="tqAsk" class="input" maxlength="140" style="flex:1;min-width:0" placeholder="e.g. Does it have power?"><button class="btn" id="tqAskBtn">Ask</button></div>
            <p class="muted" id="tqAskNote" style="margin:8px 0 0"></p></form>
          <form class="card needs-time" data-form="guess"><label class="lbl" for="tqGuess">Ready to guess the cause?</label>
            <div class="row"><input id="tqGuess" class="input" maxlength="160" style="flex:1;min-width:0" placeholder="e.g. The batteries are flat"><button class="btn green" id="tqGuessBtn">Guess</button></div>
            <ul class="qlist" id="tqGuesses" style="margin-top:10px"></ul></form>
        </div></div>`;
  }
  patch($('#tqTitle'), esc(t.fault?.title || ''));
  patch($('#tqReveal'), t.revealed ? `<p class="lead" style="color:var(--green);font-weight:700">Answer: ${esc(t.fault?.answer)}</p>` : '');
  const qs = list(t.questions).sort((a, b) => (a.id < b.id ? -1 : 1));
  const answered = qs.filter((q) => q.answer).length;
  patch($('#tqCount'), `${answered} of ${TWENTY_LIMIT} used`);
  patch($('#tqList'), qs.length ? qs.map((q) => `<li><div class="qbody">${esc(q.text)}<div class="who">${esc(sideName(G, q.side))}</div></div>${ansTag(q.answer)}</li>`).join('') : '<p class="empty">No questions yet. Start broad.</p>');
  const pending = qs.some((q) => q.side === s && !q.answer);
  const solved = !!t.solved?.[s];
  $('#tqAskBtn').disabled = pending || solved || answered >= TWENTY_LIMIT || !!t.revealed;
  patch($('#tqAskNote'), solved ? 'Your team solved it. Nice work.' : pending ? 'Waiting for the host to answer your last question.' : answered >= TWENTY_LIMIT ? 'All 20 questions are used. Make your best guess.' : 'One question at a time per team. Everyone sees every answer.');
  const gs = list(t.guesses).filter((g) => g.side === s);
  $('#tqGuessBtn').disabled = solved || gs.some((g) => !g.verdict) || !!t.revealed;
  patch($('#tqGuesses'), gs.map((g) => `<li><div class="qbody">${esc(g.text)}</div>${g.verdict === 'right' ? '<span class="ans yes">Correct</span>' : g.verdict === 'wrong' ? '<span class="ans no">Not quite</span>' : '<span class="ans wait">Checking...</span>'}</li>`).join(''));
  patch($('#hudExtra'), solved ? '<span class="chip g">Solved</span>' : '');
}
const ansTag = (a) => ({ yes: '<span class="ans yes">Yes</span>', no: '<span class="ans no">No</span>', sortof: '<span class="ans yes">Sort of</span>', irrelevant: '<span class="ans wait">Doesn\'t matter</span>' }[a] || '<span class="ans wait">Waiting...</span>');

// ---------- Question Auction ----------
function playAuction(built) {
  const au = G.auction || {}, s = side();
  const sc = AUCTIONS.find((x) => x.id === au.scenario);
  if (!sc) return;
  if (built) {
    $('#actBody').innerHTML = `<div class="card dark"><div class="muted light">The problem</div><h2 style="font-size:26px;margin:6px 0 12px">${esc(sc.title)}</h2>
      <div class="speech">${esc(sc.opening)}</div></div>
      <div class="card"><div class="row between"><h2>Buy questions</h2><span class="chip g" id="auBudget"></span></div><div class="buy needs-time" id="auBuy"></div></div>
      <div class="card"><h2>What's the root cause?</h2><p class="muted" style="margin:-6px 0 12px">Correct: 100 + points left. Wrong: costs 20.</p><div class="cause needs-time" id="auCause"></div></div>`;
  }
  const spent = au.spent?.[s] || 0, left = AUCTION_BUDGET - spent;
  const bought = au.bought?.[s] || {};
  const done = au.diagnosis?.[s]?.correct;
  patch($('#auBudget'), `${left} of ${AUCTION_BUDGET} points left`);
  patch($('#auBuy'), sc.questions.map((q) => {
    const has = bought[q.id] || au.revealed;
    return `<button data-act="buy" data-q="${q.id}" class="${has ? 'bought' : ''}" ${has || done || q.cost > left ? 'disabled' : ''}>
      <span class="cost">${q.cost} pts${au.revealed && q.key ? ' · Key question' : ''}</span><span>${esc(q.q)}</span>${has ? `<span class="a">${esc(q.a)}</span>` : ''}</button>`;
  }).join(''));
  const wrong = au.wrong?.[s] || {};
  patch($('#auCause'), sc.causes.map((c, i) => `<button data-act="diagnose" data-i="${i}" class="${wrong[i] ? 'wrong' : ''} ${done && i === sc.correct ? 'right' : ''}" ${done || wrong[i] ? 'disabled' : ''}>${esc(c)}</button>`).join('') +
    (done ? `<p style="color:var(--cool);font-weight:700;margin:6px 0 0">Correct! Your team scored ${100 + left} points.</p>` : ''));
  patch($('#hudExtra'), done ? '<span class="chip g">Solved</span>' : '');
}

// ---------- The Vague Customer ----------
function playVague(built) {
  const v = G.vague || {}, s = side();
  const per = PERSONAS.find((x) => x.id === v.persona);
  if (!per) return;
  if (built) {
    $('#actBody').innerHTML = `<div class="card dark"><div class="muted light">${esc(per.customer)} is on the line</div>
      <div class="speech" style="margin-top:10px">"${esc(per.opening)}"</div><div id="vgReveal"></div></div>
      <div class="grid2">
        <div class="card"><h2>Your conversation</h2><ul class="qlist" id="vgThread"></ul></div>
        <div style="display:flex;flex-direction:column;gap:20px">
          <form class="card needs-time" data-form="vask"><label class="lbl" for="vgAsk">Ask ${esc(per.customer)} a question</label>
            <div class="row"><input id="vgAsk" class="input" maxlength="160" style="flex:1;min-width:0" placeholder="Ask one thing at a time"><button class="btn">Ask</button></div></form>
          <form class="card needs-time" data-form="vdiag"><label class="lbl" for="vgDiag">What's really going on?</label>
            <div class="row"><input id="vgDiag" class="input" maxlength="200" style="flex:1;min-width:0" placeholder="Your diagnosis"><button class="btn green" id="vgDiagBtn">Send</button></div>
            <ul class="qlist" id="vgDiags" style="margin-top:10px"></ul></form>
        </div></div>`;
  }
  patch($('#vgReveal'), v.revealed ? `<p class="lead" style="color:var(--green);font-weight:700">The real problem: ${esc(per.cause)}</p>` : '');
  const qs = list(v.questions).filter((q) => q.side === s).sort((a, b) => (a.id < b.id ? -1 : 1));
  patch($('#vgThread'), qs.length ? qs.map((q) => `<li><div class="qbody"><strong>${esc(q.name)}:</strong> ${esc(q.text)}
    <div style="margin-top:6px;color:var(--grey)">${q.reply ? `<strong style="color:var(--blue)">${esc(per.customer)}:</strong> ${esc(q.reply)}` : '<em>Waiting for a reply...</em>'}</div></div>
    ${q.star ? `<span class="chip g">${icon('star', 14, '#044D66')} +25</span>` : ''}</li>`).join('') : '<p class="empty">Ask your first question.</p>');
  const ds = list(v.diagnosis).filter((d) => d.side === s);
  const solved = ds.some((d) => d.verdict === 'right');
  $('#vgDiagBtn').disabled = solved || ds.some((d) => !d.verdict) || !!v.revealed;
  patch($('#vgDiags'), ds.map((d) => `<li><div class="qbody">${esc(d.text)}</div>${d.verdict === 'right' ? '<span class="ans yes">Correct</span>' : d.verdict === 'wrong' ? '<span class="ans no">Not quite</span>' : '<span class="ans wait">Checking...</span>'}</li>`).join(''));
  patch($('#hudExtra'), solved ? '<span class="chip g">Solved</span>' : '');
}

// ---------- Results ----------
function showResults() {
  mount($('#main'), 'results', () => `<div class="card"><h1 class="big">Final results</h1><p class="lead">Thanks for playing. Here's how everyone did.</p><div id="resBoard" style="margin-top:16px"></div></div>
    <div class="card dark"><h2>Badges unlocked</h2><div id="resBadges"></div></div>`);
  const r = ranked(G);
  patch($('#resBoard'), `<div class="grid3" style="align-items:end">${[1, 0, 2].map((i) => r[i] ? `<div style="text-align:center"><strong style="color:var(--logo);font-size:18px">${esc(r[i].name)}</strong>
    <div class="muted">${r[i].score} pts</div><div style="height:${[190, 140, 100][i]}px;background:${['#BBD437', '#007AC6', '#044D66'][i]};color:${i ? '#fff' : '#044D66'};border-radius:14px 14px 0 0;margin-top:8px;display:grid;place-items:start center;padding-top:12px;font-size:56px;font-weight:900">${i + 1}</div></div>` : '<div></div>').join('')}</div>`);
  patch($('#resBadges'), renderBadges(G));
}

// ---------- Actions ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'avatar') { avatar = b.dataset.k; drawAvatars(); return; }
  if (act === 'chatTab') { chatTab = b.dataset.t; $('#chatList')._html = undefined; renderChatArea(); return; }
  if (!G || timeUp(G)) return;
  const s = side();
  if (act === 'spotHint') {
    const found = G.spot?.found?.[s] || {}, hinted = G.spot?.hinted?.[s] || {};
    const id = Object.keys(SPOT_DIFFS).find((k) => !found[k] && !hinted[k]);
    if (!id) return;
    db.update(P('spot'), { [`hinted/${s}/${id}`]: true, [`hints/${s}`]: (G.spot?.hints?.[s] || 0) + 1 });
  }
  if (act === 'buy') {
    const sc = AUCTIONS.find((x) => x.id === G.auction?.scenario); const q = sc?.questions.find((x) => x.id === b.dataset.q);
    const spent = G.auction?.spent?.[s] || 0;
    if (!q || G.auction?.bought?.[s]?.[q.id] || spent + q.cost > AUCTION_BUDGET) return;
    db.update(P('auction'), { [`spent/${s}`]: spent + q.cost, [`bought/${s}/${q.id}`]: true });
  }
  if (act === 'diagnose') {
    const sc = AUCTIONS.find((x) => x.id === G.auction?.scenario); const i = +b.dataset.i;
    if (!sc || G.auction?.diagnosis?.[s]?.correct) return;
    const spent = G.auction?.spent?.[s] || 0;
    if (i === sc.correct) {
      db.set(P(`auction/diagnosis/${s}`), { correct: true, ts: Date.now(), by: pid });
      addScore(code, s, 100 + (AUCTION_BUDGET - spent));
    } else {
      db.update(P('auction'), { [`wrong/${s}/${i}`]: true, [`spent/${s}`]: Math.min(AUCTION_BUDGET, spent + 20) });
    }
  }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  if (!G || timeUp(G)) return;
  const s = side(), nm = me().name;
  const take = (sel) => { const el = f.querySelector(sel); const v = el.value.trim(); el.value = ''; return v; };
  if (f.dataset.form === 'ask') {
    const text = take('#tqAsk'); if (!text) return;
    db.push(P('twenty/questions'), { side: s, pid, name: nm, text, answer: '', ts: Date.now() }); bump(code, pid, 'asked');
  }
  if (f.dataset.form === 'guess') {
    const text = take('#tqGuess'); if (!text) return;
    db.push(P('twenty/guesses'), { side: s, pid, name: nm, text, verdict: '', ts: Date.now() });
  }
  if (f.dataset.form === 'vask') {
    const text = take('#vgAsk'); if (!text) return;
    db.push(P('vague/questions'), { side: s, pid, name: nm, text, reply: '', star: false, ts: Date.now() }); bump(code, pid, 'asked');
  }
  if (f.dataset.form === 'vdiag') {
    const text = take('#vgDiag'); if (!text) return;
    db.push(P('vague/diagnosis'), { side: s, pid, name: nm, text, verdict: '', ts: Date.now() });
  }
});

// ---------- Clock ----------
setInterval(() => {
  if (!G) return;
  const t = timeLeft(G);
  const live = G.state?.screen === 'activity';
  document.body.classList.toggle('timeup', live && t !== null && t <= 0);
  document.querySelectorAll('[data-timer]').forEach((el) => { el.textContent = t === null ? '--:--' : fmt(t); el.classList.toggle('low', t !== null && t < 30000); });
  const dur = G.state?.duration || 1;
  document.querySelectorAll('[data-bar]').forEach((el) => { el.style.width = (t === null ? 100 : Math.max(0, Math.min(100, (t / dur) * 100))) + '%'; });
}, 250);

// Rejoin automatically after a refresh.
(async () => {
  const c = (params.get('code') || '').toUpperCase();
  const saved = c && sessionStorage.getItem('ff-pid-' + c);
  if (saved && localStorage.getItem('ff-name')) {
    const p = await db.get(gamePath(c, 'players/' + saved));
    if (p) { avatar = p.avatar || avatar; $('#jName').value = p.name; $('#joinForm').requestSubmit(); }
  }
})();
void sides;
