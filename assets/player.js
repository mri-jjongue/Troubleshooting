// Player (learner) page.
import { db, demoMode } from './db.js';
import {
  esc, list, uid, patch, mount, icon, LOGO, AVATAR_KEYS, isTeams, sideOf, sideName, sideColor, sides,
  gamePath, addScore, bump, fmt, timeLeft, timeUp, renderChat, sendChat, renderLeaderboard, renderBadges, renderDebrief, ranked, setWarmup, seededShuffle, howText, personChip
} from './core.js';
import { sound, soundButton, clockFx, maybeIntro, scoreFx, resetScoreFx, confetti, art } from './fx.js';
import { ACTIVITIES, SPOTS, spotPanel, TWENTY_LIMIT, AUCTIONS, AUCTION_BUDGET, PERSONAS, REFLECT_PROMPTS, SORT_CATS, TRIAGE_SETS, ESCALATE_SETS, ORDER_SETS, BLIND, blindPanel, REPLIES } from './content.js';
const spotSc = () => SPOTS[G?.spot?.scenario] || SPOTS.charges;
let reflectPrompt = '';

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
sound.init('ff-sound', true);
$('#joinHero').innerHTML = art('join-hero.jpg', 'lens', 'hero-art');
// Avatars are only for Teams games, so the picker appears once the code points to one.
let lastLooked = '';
async function lookUpMode() {
  const c = $('#jCode').value.trim().toUpperCase();
  if (c.length !== 6) { $('#avatarSet').classList.add('hidden'); lastLooked = ''; return; }
  if (c === lastLooked) return; lastLooked = c;
  const meta = await db.get(gamePath(c, 'meta'));
  $('#avatarSet').classList.toggle('hidden', meta?.mode !== 'teams');
}
$('#jCode').addEventListener('input', lookUpMode);
lookUpMode();
let unsub = null;

$('#joinForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  sound.unlock();
  const c = $('#jCode').value.trim().toUpperCase();
  const name = $('#jName').value.trim();
  const err = $('#joinErr');
  err.style.color = '';
  if (c.length !== 6) { err.textContent = 'Game codes are 6 characters. Check the code in the Teams chat.'; return; }
  if (!name) { err.textContent = 'Enter your name so everyone knows who you are.'; return; }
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
    const counts = Object.keys(teams).map((t) => [t, Object.values(players).filter((p) => p.team === t && !p.left).length]);
    counts.sort((a, b) => a[1] - b[1]);
    team = counts[0]?.[0] || '';
  }
  await db.set(P('players/' + pid), { name, avatar: meta.mode === 'teams' ? avatar : '', team, joined: players[pid]?.joined || Date.now(), online: true });
  db.onDisconnectSet(P('players/' + pid + '/online'), false);
  history.replaceState(null, '', '?code=' + c);
  $('#join').classList.add('hidden');
  $('#app').classList.remove('hidden');
  resetScoreFx();
  if (unsub) unsub();
  unsub = db.on(gamePath(c), (v) => { G = v; render(); });
});
$('#jName').value = localStorage.getItem('ff-name') || '';

// ---------- Render ----------
const side = () => sideOf(G, pid);
const me = () => G?.players?.[pid];

function render() {
  if (!G || !G.meta) { $('#main').innerHTML = '<div class="card"><h2>This game has closed</h2><p>Ask your trainer for a new code.</p></div>'; return; }
  if (!me()) { $('#main').innerHTML = '<div class="card"><h2>You\'ve been removed from this game</h2><p>Refresh the page to join again.</p></div>'; return; }
  const s = side();
  const teamName = isTeams(G) ? sideName(G, s) : 'Individual play';
  patch($('#teamPill'), esc(teamName));
  patch($('#meBar'), `<span class="score-anchor" id="myScore"><strong style="font-size:18px">${G.scores?.[s] || 0}</strong> pts</span>
    <span style="display:flex;align-items:center;gap:8px;background:var(--logo);border-radius:999px;padding:4px 14px 4px 4px">
    ${personChip(G, me(), 30)}${esc(me().name)}</span>${soundButton(sound.on)}<button class="btn ghost-w sm" data-act="leave">Leave</button>`);
  scoreFx(G.scores?.[s] || 0, $('#myScore'));
  maybeIntro(G);
  patch($('#board'), renderLeaderboard(G, s));
  renderChatArea();
  const st = G.state || { screen: 'lobby' };
  setWarmup(st.screen === 'activity' && !!st.warmup);
  if (G.meta.status === 'ended' && st.screen !== 'results' && st.screen !== 'reflect') return showResults();
  if (st.screen === 'activity' && ACTIVITIES[st.act]) return showActivity(st);
  if (st.screen === 'debrief') return mount($('#main'), 'debrief-' + st.act + st.round, () => `<div class="card">${renderDebrief(st.act, G)}</div>`);
  if (st.screen === 'reflect') return showReflect();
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
    <div class="card dark row" style="padding:30px;gap:28px;align-items:center"><div style="flex:1 1 320px">
      <span class="row" style="color:var(--green);font-weight:500"><span style="width:10px;height:10px;border-radius:50%;background:var(--green)"></span>Waiting for ${esc(G.meta.hostName || 'your trainer')} to start</span>
      <h1 class="big" style="margin-top:10px">You're in, ${esc((me().name || '').split(' ')[0])}.</h1>
      <p class="lead light">${isTeams(G) ? 'Chat with your team' : 'Say hello in the chat'} while everyone joins. Games appear here as soon as your trainer starts them.</p>
    </div>${art('lobby.jpg', 'people', 'side-art')}</div>
    <div class="card" id="lobbyTeam"></div>
    <div class="card"><h2>Today's activities</h2><div class="grid2" id="lobbyActs"></div></div>`);
  const s = side();
  if (isTeams(G)) {
    const mates = list(G.players).filter((p) => p.team === s && !p.left);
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
const avatarOf = (p) => personChip(G, p, 40);

// ---------- Activity shell ----------
function showActivity(st) {
  const a = ACTIVITIES[st.act];
  const built = mount($('#main'), `act-${st.act}-${st.round}`, () => `
    <div class="hud"><h1>${esc(a.name)}</h1><span class="chip ${st.warmup ? 'o' : 'g'}">Round ${G.rounds?.[st.act] || 1}${st.warmup ? ': warm-up' : ''}</span><div class="bar"><i data-bar style="width:100%"></i></div>
      <span class="timer" data-timer>--:--</span><span id="hudExtra" class="row"></span></div>
    <div class="howto">${st.warmup ? '<strong>Warm-up round: points don\'t count.</strong> ' : ''}${esc(howText(G, st.act))}</div>
    <div class="timesup">Time's up. Watch the host's screen for results.</div>
    <div id="actBody"></div>`);
  const fn = { spot: playSpot, twenty: playTwenty, auction: playAuction, vague: playVague, triage: playSort, escalate: playSort, order: playOrder, blind: playBlind, reply: playReply }[st.act];
  fn(built);
}

// ---------- Spot the Difference ----------
function playSpot(built) {
  const s = side(), sp = G.spot || {}, sc = spotSc(), DIFFS = sc.diffs;
  if (built) {
    $('#actBody').innerHTML = `<p style="margin:0 0 10px;color:var(--logo)"><strong>The customer says:</strong> "${esc(sc.quote)}"</p>
      <div class="grid2"><div><div class="row between" style="margin-bottom:8px"><h2 style="font-size:17px">Working site</h2><span class="chip ok">Known good</span></div>${spotPanel(sp.scenario, 'good')}</div>
      <div class="play-area"><div class="row between" style="margin-bottom:8px"><h2 style="font-size:17px">Customer's site</h2><span class="chip o">Click the differences</span></div><div id="custPanel" class="needs-time"></div></div></div>
      <div class="card row between" style="margin-top:16px"><div class="row" id="spotFound"></div>
      <button class="btn needs-time" data-act="spotHint" id="hintBtn">${icon('bulb', 18, '#BBD437')} Use a hint</button></div>`;
  }
  const found = Object.fromEntries(Object.keys(sp.found?.[s] || {}).map((k) => [k, true]));
  const hinted = sp.hinted?.[s] || {};
  const shownFound = sp.reveal ? Object.fromEntries(Object.keys(DIFFS).map((k) => [k, true])) : found;
  patch($('#custPanel'), spotPanel(sp.scenario, 'cust', { found: shownFound, hinted }).replace('class="sim"', 'class="sim cust"'));
  const n = Object.keys(found).length, total = Object.keys(DIFFS).length;
  patch($('#spotFound'), `<strong style="color:var(--logo)">Found ${n} of ${total}</strong>` +
    Object.keys(found).map((k) => `<span class="chip ok">${icon('check', 14, '#0F845A', 3)}${esc(DIFFS[k])}</span>`).join('') +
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
  patch($('#tqAskNote'), solved ? (isTeams(G) ? 'Your team solved it. Nice work.' : 'You solved it. Nice work.') : pending ? 'Waiting for the host to answer your last question.' : answered >= TWENTY_LIMIT ? 'All 20 questions are used. Make your best guess.' : (isTeams(G) ? 'One question at a time per team.' : 'One question at a time each.') + ' Everyone sees every answer.');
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
    (done ? `<p style="color:var(--cool);font-weight:700;margin:6px 0 0">Correct! ${G.state?.warmup ? `That would have scored ${100 + left} points.` : `${isTeams(G) ? 'Your team' : 'You'} scored ${100 + left} points.`}</p>` : ''));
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

// ---------- Triage Tower / Escalate or Own It ----------
const sortSet = (act, id) => (act === 'triage' ? TRIAGE_SETS : ESCALATE_SETS).find((x) => x.id === id);
const catLabel = (act, id) => SORT_CATS[act].find((c) => c.id === id)?.label || id;
function sortScore(act, set, ans) {
  return set.items.reduce((t, it) => {
    if (ans[it.id] === it.answer) return t + 25;
    if (act === 'triage' && ans[it.id] && Math.abs(+ans[it.id].slice(1) - +it.answer.slice(1)) === 1) return t + 10;
    return t;
  }, 0);
}
function playSort(built) {
  const act = G.state.act, node = G[act] || {}, s = side();
  const set = sortSet(act, node.set); if (!set) return;
  if (built) {
    $('#actBody').innerHTML = `<div class="card dark"><h2 style="font-size:24px">${esc(set.name)}</h2><p class="lead light" style="margin-top:6px">${esc(set.intro)}</p></div>
      <div id="sortList" style="display:flex;flex-direction:column;gap:12px"></div>
      <div class="card row between"><strong style="color:var(--logo)" id="sortStatus"></strong><button class="btn lg green needs-time" data-act="sortLock" id="sortLock">Lock in ${isTeams(G) ? 'our' : 'my'} answers</button></div>`;
  }
  const ans = node.ans?.[s] || {}, locked = node.locked?.[s], rev = !!node.reveal;
  const items = seededShuffle(set.items, G.state.round);
  patch($('#sortList'), items.map((it) => {
    const ok = ans[it.id] === it.answer;
    return `<div class="sitem ${rev ? (ok ? 'ok' : 'bad') : ''}"><p>${esc(it.text)}</p>
      <div class="pick needs-time">${SORT_CATS[act].map((c) => `<button data-act="sortPick" data-i="${it.id}" data-c="${c.id}" aria-pressed="${ans[it.id] === c.id}" ${locked || rev ? 'disabled' : ''}>${esc(c.label)}</button>`).join('')}</div>
      ${rev ? `<div class="why"><strong>${ok ? 'Correct' : 'Answer'}: ${esc(catLabel(act, it.answer))}.</strong> ${esc(it.why)}</div>` : ''}</div>`;
  }).join(''));
  const n = Object.keys(ans).filter((k) => set.items.some((i) => i.id === k)).length;
  patch($('#sortStatus'), locked ? `Locked in: ${locked.score} points${G.state.warmup ? ' (warm-up, not counted)' : ''}` : `${n} of ${set.items.length} answered`);
  $('#sortLock').disabled = !!locked || rev || n < set.items.length;
  patch($('#hudExtra'), locked ? '<span class="chip g">Locked in</span>' : '');
}

// ---------- Order the Steps ----------
const orderSet = (id) => ORDER_SETS.find((x) => x.id === id);
const orderStart = (set) => seededShuffle(set.steps.map((_, i) => 's' + i), G.state.round).join(',');
function playOrder(built) {
  const node = G.order || {}, s = side(), set = orderSet(node.set); if (!set) return;
  if (built) {
    $('#actBody').innerHTML = `<div class="card dark"><h2 style="font-size:24px">${esc(set.name)}</h2><p class="lead light" style="margin-top:6px">Put these steps in the order you'd do them.${isTeams(G) ? ' Anyone in your team can move them.' : ''}</p></div>
      <ol class="olist" id="ordList"></ol>
      <div class="card row between"><strong style="color:var(--logo)" id="ordStatus"></strong><button class="btn lg green needs-time" data-act="ordLock" id="ordLock">Lock in ${isTeams(G) ? 'our' : 'my'} order</button></div>`;
  }
  const ids = (node.ord?.[s] || orderStart(set)).split(','), locked = node.locked?.[s], rev = !!node.reveal;
  patch($('#ordList'), ids.map((id, pos) => {
    const right = +id.slice(1) === pos;
    return `<li class="${rev ? (right ? 'ok' : 'bad') : ''}"><span class="onum">${pos + 1}</span><span class="otxt">${esc(set.steps[+id.slice(1)])}${rev && !right ? `<span class="why">Should be step ${+id.slice(1) + 1}</span>` : ''}</span>
      <span class="omove needs-time"><button data-act="ordMove" data-p="${pos}" data-d="-1" aria-label="Move up" ${pos === 0 || locked || rev ? 'disabled' : ''}>&#9650;</button><button data-act="ordMove" data-p="${pos}" data-d="1" aria-label="Move down" ${pos === ids.length - 1 || locked || rev ? 'disabled' : ''}>&#9660;</button></span></li>`;
  }).join(''));
  patch($('#ordStatus'), locked ? `Locked in: ${locked.score} points${G.state.warmup ? ' (warm-up, not counted)' : ''}` : 'Move the steps, then lock in.');
  $('#ordLock').disabled = !!locked || rev;
  patch($('#hudExtra'), locked ? '<span class="chip g">Locked in</span>' : '');
}

// ---------- Blind Diagnosis ----------
function describerOf(G, s) {
  const chosen = G.blind?.describer?.[s];
  if (chosen && G.players?.[chosen]?.team === s) return chosen;
  return list(G.players).filter((p) => p.team === s).sort((a, b) => a.joined - b.joined || (a.id < b.id ? -1 : 1))[0]?.id;
}
function playBlind(built) {
  const node = G.blind || {}, s = side();
  if (!isTeams(G)) { patch($('#actBody'), '<div class="card"><h2>Blind Diagnosis needs teams</h2><p>Ask your host to switch to another activity.</p></div>'); return; }
  const sc = BLIND[node.screen]; if (!sc) return;
  const desc = describerOf(G, s), amDesc = desc === pid;
  const view = node.reveal ? 'reveal' : amDesc ? 'describer' : 'guesser';
  const key = 'blind-' + view;
  if (built || $('#actBody').dataset.view !== key) {
    $('#actBody').dataset.view = key;
    $('#actBody').innerHTML = `<div class="card ${amDesc ? 'dark' : ''}" id="blindRole"></div>
      <div class="grid2" style="align-items:start"><div><div class="row between" style="margin-bottom:8px"><h2 style="font-size:17px">${amDesc || node.reveal ? 'Customer\'s screen' : 'Your working screen'}</h2>
      <span class="chip ${amDesc || node.reveal ? 'o' : 'ok'}">${amDesc ? 'Only you can see this' : node.reveal ? 'Answers revealed' : 'Click what\'s different'}</span></div><div id="blindPanel" class="needs-time"></div></div>
      <div class="card"><h2>Found so far</h2><div class="row" id="blindFound"></div><p class="muted" style="margin-top:12px">${amDesc ? 'Tip: go through the screen top to bottom and read out exact words and numbers.' : 'Tip: ask your describer to read out exact words, numbers and dates.'}</p></div></div>`;
  }
  const descName = G.players?.[desc]?.name || 'Nobody yet';
  patch($('#blindRole'), amDesc
    ? `<h2>You're the describer</h2><p class="lead light" style="margin-top:6px">The customer says: "${esc(sc.quote)}" Describe your screen to your team in the team chat or out loud. Don't share your screen.</p>`
    : `<div class="row between"><div><h2>${esc(descName)} is your describer</h2><p class="lead" style="margin-top:6px">The customer says: "${esc(sc.quote)}" Ask ${esc(descName.split(' ')[0])} what they see, then click the differences on your screen.</p></div>
      <button class="btn ghost" data-act="beDescriber">I'll be the describer</button></div>`);
  const found = node.found?.[s] || {};
  patch($('#blindPanel'), view === 'describer' ? blindPanel(node.screen, 'describer') : view === 'reveal' ? blindPanel(node.screen, 'reveal') : blindPanel(node.screen, 'guesser', found));
  patch($('#blindFound'), `<strong style="color:var(--logo)">${Object.keys(found).length} of ${Object.keys(sc.diffs).length}</strong>` + Object.keys(found).map((k) => `<span class="chip ok">${icon('check', 14, '#0F845A', 3)}${esc(sc.diffs[k])}</span>`).join(''));
}
document.addEventListener('click', async (e) => {
  const panel = e.target.closest('#blindPanel');
  if (!panel || !G || G.state?.act !== 'blind' || timeUp(G) || G.blind?.reveal) return;
  const s = side(); if (describerOf(G, s) === pid) return;
  const hot = e.target.closest('[data-diff]');
  if (hot) {
    const id = hot.dataset.diff; if (G.blind?.found?.[s]?.[id]) return;
    const res = await db.tx(P(`blind/found/${s}/${id}`), (v) => (v ? undefined : { by: pid, ts: Date.now() }));
    if (res && res.committed === false) return;
    addScore(code, s, 100); bump(code, pid, 'finds');
  } else if (!e.target.closest('[data-neutral]') && e.target.closest('.sim')) {
    addScore(code, s, -25);
    panel.classList.remove('flash-bad'); void panel.offsetWidth; panel.classList.add('flash-bad');
  }
});

// ---------- Write the Reply ----------
function playReply(built) {
  const node = G.reply || {}, s = side(); const sc = REPLIES.find((x) => x.id === node.scenario); if (!sc) return;
  const phase = node.phase || 'writing';
  if (built || $('#actBody').dataset.view !== phase) {
    $('#actBody').dataset.view = phase;
    $('#actBody').innerHTML = `<div class="grid2" style="align-items:start"><div class="card dark"><div class="muted light">The customer wrote</div><div class="speech" style="margin-top:8px">"${esc(sc.message)}"</div>
      <div class="muted light" style="margin-top:14px">What you know</div><ul class="facts">${sc.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div id="replyMain"></div></div><div id="replyList"></div>`;
    if (phase === 'writing') {
      $('#replyMain').innerHTML = `<form class="card needs-time" data-form="reply"><label class="lbl" for="rpText">${isTeams(G) ? 'Your team\'s reply' : 'Your reply'}</label>
        <textarea id="rpText" class="input" rows="9" maxlength="1200" style="height:auto;padding:12px;line-height:1.5" placeholder="Hi Sam,"></textarea>
        <div class="row between" style="margin-top:10px"><span class="muted">${isTeams(G) ? 'Agree on it in your team chat. Anyone can submit, and a new submission replaces the old one.' : 'You can resubmit until voting starts.'}</span><button class="btn">Submit reply</button></div>
        <div id="rpMine" style="margin-top:12px"></div></form>`;
    }
  }
  if (phase === 'writing') {
    const mine = node.replies?.[s];
    patch($('#rpMine'), mine ? `<div class="card soft"><strong style="color:var(--cool)">Submitted by ${esc(mine.name)}</strong><p style="white-space:pre-wrap;margin:6px 0 0;color:var(--logo)">${esc(mine.text)}</p></div>` : '');
    patch($('#replyList'), '');
    return;
  }
  const order = seededShuffle(Object.keys(node.replies || {}).sort(), G.state.round);
  const myVote = node.votes?.[pid];
  const counts = {}; Object.values(node.votes || {}).forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
  patch($('#replyMain'), phase === 'voting'
    ? `<div class="card"><h2>Vote for the best reply</h2><p style="margin:0">Read them all, then vote for the one you'd most like to receive. You can't vote for your own, and you can change your vote.</p></div>`
    : `<div class="card"><h2>What a great reply includes</h2><ul class="facts" style="color:var(--logo)">${sc.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`);
  patch($('#replyList'), `<div class="wall" style="margin-top:20px">${order.map((sd, i) => {
    const r = node.replies[sd]; const own = sd === s;
    return `<div class="post ${node.pick === sd ? 'lit' : ''}"><span class="post-p">Reply ${String.fromCharCode(65 + i)}${phase === 'reveal' ? `: ${esc(sideName(G, sd))}` : own ? ' (yours)' : ''}</span><p>${esc(r.text)}</p>
      ${phase === 'voting' ? (own ? '<span class="muted">Your reply</span>' : `<button class="btn sm ${myVote === sd ? 'green' : 'ghost'}" data-act="vote" data-s="${sd}">${myVote === sd ? 'Your vote' : 'Vote for this'}</button>`)
        : `<div class="row between"><strong style="color:var(--logo)">${counts[sd] || 0} ${counts[sd] === 1 ? 'vote' : 'votes'}</strong>${node.pick === sd ? '<span class="chip g">Host\'s pick</span>' : ''}</div>`}</div>`;
  }).join('') || '<div class="card"><p class="empty">No replies were submitted.</p></div>'}</div>`);
}

// ---------- Reflections ----------
function showReflect() {
  const r = G.reflect || {};
  const prompts = Object.keys(r.prompts || REFLECT_PROMPTS).filter((k) => REFLECT_PROMPTS[k]);
  if (!prompts.includes(reflectPrompt)) reflectPrompt = prompts[0];
  mount($('#main'), 'reflect-' + G.state.round, () => `<div class="card dark">${art('reflect.jpg', 'chat', 'banner-art')}<h1 class="big">Reflections</h1>
      <p class="lead light">Pick a prompt and share a thought with the group. You can post more than once, and like other people's reflections.</p><div id="rSpot"></div></div>
    <form class="card" data-form="reflect"><span class="lbl">Choose a prompt</span><div class="row" id="rPrompts" style="margin-bottom:14px"></div>
      <label class="sr" for="rText">Your reflection</label><textarea id="rText" class="input" maxlength="280" rows="3" style="height:auto;padding:12px" placeholder="Type your reflection"></textarea>
      <div class="row between" style="margin-top:10px"><span class="muted">Your name is shown with your post.</span><button class="btn">Post to the wall</button></div></form>
    <div class="wall" id="rWall"></div>`);
  patch($('#rPrompts'), prompts.map((k) => `<button type="button" class="btn sm ${k === reflectPrompt ? '' : 'ghost'}" data-act="rPrompt" data-k="${k}" aria-pressed="${k === reflectPrompt}">${esc(REFLECT_PROMPTS[k])}</button>`).join(''));
  const sp = r.spotlight && r.posts?.[r.spotlight];
  patch($('#rSpot'), sp ? `<div class="spot-card"><span class="post-p">${esc(REFLECT_PROMPTS[sp.prompt] || '')}</span><p>"${esc(sp.text)}"</p><strong>${esc(sp.name)}</strong></div>` : '');
  const posts = list(r.posts).sort((a, b) => (a.id < b.id ? 1 : -1));
  patch($('#rWall'), posts.length ? posts.map((p) => {
    const n = Object.keys(p.likes || {}).length, mine = !!p.likes?.[pid];
    return `<div class="post ${r.spotlight === p.id ? 'lit' : ''}"><span class="post-p">${esc(REFLECT_PROMPTS[p.prompt] || '')}</span><p>${esc(p.text)}</p>
      <div class="row between"><span class="row">${personChip(G, p, 28)}<strong style="color:var(--logo)">${esc(p.name)}${p.pid === pid ? ' (you)' : ''}</strong></span>
      ${p.pid === pid ? `<span class="likes">${icon('heart', 16, '#FF6C36')} ${n}</span>` : `<button class="like ${mine ? 'on' : ''}" data-act="like" data-p="${p.id}" aria-pressed="${mine}" aria-label="Like ${esc(p.name)}'s reflection">${icon('heart', 16, mine ? '#FFFFFF' : '#FF6C36')} ${n}</button>`}</div></div>`;
  }).join('') : '<div class="card"><p class="empty">Be the first to post a reflection.</p></div>');
}

// ---------- Results ----------
function showResults() {
  const fresh = mount($('#main'), 'results', () => `<div class="card" style="position:relative;overflow:hidden">${art('results.jpg', 'star', 'banner-art')}<h1 class="big">Final results</h1><p class="lead">Thanks for playing. Here's how everyone did.</p><div id="resBoard" style="margin-top:16px"></div></div>
    <div class="card dark"><h2>Badges unlocked</h2><div id="resBadges"></div></div>`);
  const r = ranked(G);
  patch($('#resBoard'), `<div class="grid3" style="align-items:end">${[1, 0, 2].map((i) => r[i] ? `<div style="text-align:center"><strong style="color:var(--logo);font-size:18px">${esc(r[i].name)}</strong>
    <div class="muted">${r[i].score} pts</div><div style="height:${[190, 140, 100][i]}px;background:${['#BBD437', '#007AC6', '#044D66'][i]};color:${i ? '#fff' : '#044D66'};border-radius:14px 14px 0 0;margin-top:8px;display:grid;place-items:start center;padding-top:12px;font-size:56px;font-weight:900">${i + 1}</div></div>` : '<div></div>').join('')}</div>`);
  patch($('#resBadges'), renderBadges(G));
  if (fresh) confetti($('#main .card'));
}

// ---------- Actions ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'avatar') { avatar = b.dataset.k; drawAvatars(); return; }
  if (act === 'soundToggle') { sound.toggle(); $('#meBar')._html = undefined; return render(); }
  if (act === 'leave') { $('#leaveDlg').showModal(); return; }
  if (act === 'leaveCancel') { $('#leaveDlg').close(); return; }
  if (act === 'leaveConfirm') {
    $('#leaveDlg').close();
    db.update(P('players/' + pid), { left: true, online: false });
    if (unsub) unsub(); unsub = null;
    const c = code; G = null; code = null;
    $('#main').innerHTML = ''; $('#main').dataset.key = '';
    $('#app').classList.add('hidden'); $('#join').classList.remove('hidden');
    $('#jCode').value = c; lookUpMode();
    $('#joinErr').textContent = `You've left the game. Your points are kept: join again with code ${c} any time.`;
    $('#joinErr').style.color = '#044D66';
    return;
  }
  if (act === 'chatTab') { chatTab = b.dataset.t; $('#chatList')._html = undefined; renderChatArea(); return; }
  if (act === 'rPrompt') { reflectPrompt = b.dataset.k; return showReflect(); }
  if (act === 'like') { const liked = G.reflect?.posts?.[b.dataset.p]?.likes?.[pid]; return db.set(P(`reflect/posts/${b.dataset.p}/likes/${pid}`), liked ? null : true); }
  if (act === 'vote') { if (!G || b.dataset.s === side() || G.reply?.phase !== 'voting') return; return db.set(P(`reply/votes/${pid}`), b.dataset.s); }
  if (!G || timeUp(G)) return;
  const s = side();
  if (act === 'sortPick') {
    const a = G.state.act; if (G[a]?.locked?.[s] || G[a]?.reveal) return;
    return db.set(P(`${a}/ans/${s}/${b.dataset.i}`), b.dataset.c);
  }
  if (act === 'sortLock') {
    const a = G.state.act, set = sortSet(a, G[a]?.set); if (!set) return;
    const score = sortScore(a, set, G[a]?.ans?.[s] || {});
    db.tx(P(`${a}/locked/${s}`), (v) => (v ? undefined : { score, ts: Date.now(), by: pid })).then((r) => { if (!r || r.committed !== false) addScore(code, s, score); });
    return;
  }
  if (act === 'ordMove') {
    const set = orderSet(G.order?.set); if (!set || G.order?.locked?.[s] || G.order?.reveal) return;
    const ids = (G.order?.ord?.[s] || orderStart(set)).split(','); const p = +b.dataset.p, q = p + +b.dataset.d;
    if (q < 0 || q >= ids.length) return; [ids[p], ids[q]] = [ids[q], ids[p]];
    return db.set(P(`order/ord/${s}`), ids.join(','));
  }
  if (act === 'ordLock') {
    const set = orderSet(G.order?.set); if (!set) return;
    const ids = (G.order?.ord?.[s] || orderStart(set)).split(',');
    const right = ids.filter((id, pos) => +id.slice(1) === pos).length;
    const score = right * 20 + (right === ids.length ? 50 : 0);
    db.tx(P(`order/locked/${s}`), (v) => (v ? undefined : { score, right, ts: Date.now(), by: pid })).then((r) => { if (!r || r.committed !== false) addScore(code, s, score); });
    return;
  }
  if (act === 'beDescriber') return db.set(P(`blind/describer/${s}`), pid);
  if (act === 'spotHint') {
    const found = G.spot?.found?.[s] || {}, hinted = G.spot?.hinted?.[s] || {};
    const id = Object.keys(spotSc().diffs).find((k) => !found[k] && !hinted[k]);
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
  if (!G) return;
  if (f.dataset.form === 'reflect') {
    const el = f.querySelector('#rText'); const text = el.value.trim(); if (!text) return;
    db.push(P('reflect/posts'), { pid, name: me().name, avatar: me().avatar || 'lens', prompt: reflectPrompt, text: text.slice(0, 280), ts: Date.now() });
    el.value = ''; return;
  }
  if (timeUp(G)) return;
  const s = side(), nm = me().name;
  const take = (sel) => { const el = f.querySelector(sel); const v = el.value.trim(); el.value = ''; return v; };
  if (f.dataset.form === 'reply') {
    const text = f.querySelector('#rpText').value.trim(); if (!text || G.reply?.phase !== 'writing') return;
    db.set(P(`reply/replies/${s}`), { text: text.slice(0, 1200), name: nm, by: pid, ts: Date.now() });
    return;
  }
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
  clockFx(G);
}, 125);

// Rejoin automatically after a refresh.
(async () => {
  const c = (params.get('code') || '').toUpperCase();
  const saved = c && sessionStorage.getItem('ff-pid-' + c);
  if (saved && localStorage.getItem('ff-name')) {
    const p = await db.get(gamePath(c, 'players/' + saved));
    if (p && !p.left) { avatar = p.avatar || avatar; $('#jName').value = p.name; $('#joinForm').requestSubmit(); }
  }
})();
void sides;
