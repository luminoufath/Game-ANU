/* BLOCK PINCH-ZOOM & MULTI-TOUCH ON MOBILE */
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

const ROOT = 'anu-fathhh-v2/';
const COL = {
  r: { name: 'Merah', tL: '#ff6b6b', tM: '#e62e2d', tD: '#7a0c0c', bg1: '#a81c14', bg2: '#3b0806', glow: 'rgba(230,46,45,.72)' },
  t: { name: 'Biru', tL: '#60b5ff', tM: '#1589f0', tD: '#083675', bg1: '#114e9c', bg2: '#071d42', glow: 'rgba(21,137,240,.72)' },
  m: { name: 'Kuning', tL: '#ffe76b', tM: '#f7c316', tD: '#875c00', bg1: '#9c6f09', bg2: '#362303', glow: 'rgba(247,195,22,.72)' },
  u: { name: 'Hijau', tL: '#6ce07e', tM: '#2eb844', tD: '#0e5219', bg1: '#166e28', bg2: '#07290e', glow: 'rgba(46,184,68,.72)' },
  w: { name: 'Wild', tL: '#5a5a70', tM: '#333340', tD: '#121218', bg1: '#6b21a8', bg2: '#24093b', glow: 'rgba(168,85,247,.6)' }
};
const AVATARS = [
  { tag: 'linear-gradient(90deg,#0288d1,#26c6da)', body: '#e53935', eye: '#ffd54f' },
  { tag: 'linear-gradient(90deg,#f57c00,#ffb300)', body: '#7e57c2', eye: '#ffca28' },
  { tag: 'linear-gradient(90deg,#00897b,#4db6ac)', body: '#26a69a', eye: '#fff176' },
  { tag: 'linear-gradient(90deg,#3949ab,#5c6bc0)', body: '#42a5f5', eye: '#80deea' },
  { tag: 'linear-gradient(90deg,#d81b60,#f06292)', body: '#ec407a', eye: '#fff59d' }
];
const BOT_NAMES = ['Amba', 'Rusdi', 'Imut', 'Jacobi'];
const TEAMS = [
  { name: 'Tim Biru', short: 'BIRU', icon: '🔵', cls: 'tm0' },
  { name: 'Tim Oranye', short: 'ORANYE', icon: '🟠', cls: 'tm1' }
];
const initRoom = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

$('#sparks').innerHTML = Array.from({ length: 16 }, (_, i) => {
  const l = (i * 6.3) % 100;
  const d = 6 + (i % 7) * 1.4;
  const dl = -(i * 0.9);
  return `<i style="left:${l}%;animation-duration:${d}s;animation-delay:${dl}s"></i>`;
}).join('');

let pid;
try {
  pid = sessionStorage.pid || (sessionStorage.pid = Math.random().toString(36).slice(2));
} catch (e) {
  pid = Math.random().toString(36).slice(2);
}

let mq, conn, isHost = false, code = '', P = [], G = null, V = null, wild = null, muted = false;
let botTimer = null, catchTimer = null, connTimer = null, savedName = '', entering = false;
let gameMode = 'solo', allyOpen = false;

/* AUDIO INIT */
let ac, last = '';
addEventListener('click', () => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { }
});

/* 1. SPLASH SCREEN: FULLSCREEN & LOCK LANDSCAPE ON FIRST TAP */
function splash() {
  entering = false;
  $('#app').innerHTML = `
  <div class="splash" onclick="enterGame()">
    <div class="splash-logo">ANU!</div>
    <button class="splash-btn" type="button" onclick="event.stopPropagation();enterGame()">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 9V5a1 1 0 0 1 1-1h4"/>
        <path d="M15 4h4a1 1 0 0 1 1 1v4"/>
        <path d="M20 15v4a1 1 0 0 1-1 1h-4"/>
        <path d="M9 20H5a1 1 0 0 1-1-1v-4"/>
      </svg>
      Ketuk untuk Mulai
    </button>
    <div class="splash-hint">WAJIB Layar Miring &amp; Klik agar full screen </div>
  </div>`;
}

async function enterGame() {
  if (entering) return;
  entering = true;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { }
  const el = document.documentElement;
  try {
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
      await Promise.resolve(req.call(el)).catch(() => { });
    }
  } catch (e) { }
  try {
    if (screen.orientation && screen.orientation.lock) {
      await Promise.resolve(screen.orientation.lock('landscape')).catch(() => { });
    }
  } catch (e) { }
  setTimeout(() => home(), 120);
}

function lobbyWrap(inner, extraCls = '') {
  const fan = [
    { c: 'r', v: '+2' },
    { c: 'm', v: '⇄' },
    { c: 'w', v: '✦' },
    { c: 'u', v: '⊘' },
    { c: 't', v: '7' }
  ].map((card, i) => `<div class="fan-card fc${i + 1}">${cardSvg(card)}</div>`).join('');

  return `
  <div class="lobby-wrap ${extraCls ? extraCls + '-wrap' : ''}">
    <div class="lobby-fan" aria-hidden="true">${fan}</div>
    <div class="lobby ${extraCls}">${inner}</div>
  </div>`;
}

/* 2. MAIN MENU: HANYA NAMA + BIKIN ROOM & GABUNG */
function home(msg = '') {
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <div class="sub">Game Kartu Judi (tapi boong)</div>
    ${msg ? `<p class="lobby-error">${esc(msg)}</p>` : ''}
    <input id="name" maxlength="12" placeholder="Nama kamu" value="${esc(savedName)}">
    <div class="menu-btns">
      <button class="btn" onclick="openModeClick()">Bikin Room</button>
      <button class="btn sec" onclick="openJoinClick()">Gabung</button>
    </div>
  `);
}

/* 2B. PILIH MODE PERMAINAN (SOLO / FREE-FOR-ALL VS TIM 2 VS 2) */
function openModeClick() {
  const name = myName();
  if (!name) return;
  openMode();
}

function openMode() {
  if (!savedName) return home();
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <div class="sub">Hai, ${esc(savedName)}! Pilih mode permainan</div>
    <div class="mode-grid">
      <button class="mode-card" onclick="create('solo')">
        <span class="mode-icon">👤</span>
        <span class="mode-name">SOLO</span>
        <span class="mode-desc">1–5 player</span>
      </button>
      <button class="mode-card team" onclick="create('team')">
        <span class="mode-icon">👥vs👥</span>
        <span class="mode-name">TEAM</span>
        <span class="mode-desc">2 vs 2</span>
      </button>
    </div>
    <button class="btn red full" onclick="home()">Kembali</button>
  `);
}

/* 3. JOIN ROOM MENU (MUNCUL SAAT KLIK GABUNG) */
function openJoinClick() {
  const name = myName();
  if (!name) return;
  openJoin();
}

function openJoin(msg = '') {
  if (!savedName) return home(msg);
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <div class="sub">Hai, ${esc(savedName)}! Masukkan kode room</div>
    ${msg ? `<p class="lobby-error">${esc(msg)}</p>` : ''}
    <input id="code" class="code-input" maxlength="5" placeholder="Kode room" value="${esc(code || initRoom)}">
    <div class="menu-btns">
      <button class="btn red" onclick="code='';home()">Kembali</button>
      <button class="btn sec" onclick="join()">Gabung</button>
    </div>
  `);
}

function backToMenu() {
  clearTimeout(botTimer);
  clearTimeout(catchTimer);
  clearTimeout(connTimer);
  clearTimeout(spinTimer);
  removeSpinOverlay();
  removeAllyOverlay();
  if (mq) {
    try { mq.end(true); } catch (e) { }
  }
  mq = null;
  conn = null;
  isHost = false;
  gameMode = 'solo';
  code = '';
  P = [];
  G = null;
  V = null;
  wild = null;
  last = '';
  home();
}

function myName() {
  const el = $('#name');
  const n = (el ? el.value : savedName).trim();
  if (!n) {
    alert('Isi nama dulu');
    return '';
  }
  savedName = n;
  return n;
}

function wait(t) {
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <p style="margin:14px 0">${t}</p>
    <button class="btn sec" onclick="backToMenu()">Batal</button>
  `);
}

/* MQTT MULTIPLAYER ENGINE */
function net(willTopic, will, subs, onMsg, onReady) {
  mq = mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
    connectTimeout: 10000,
    will: { topic: willTopic, payload: JSON.stringify(will), qos: 1 }
  });
  mq.on('connect', () => mq.subscribe(subs, { qos: 1 }, e => { if (!e) onReady(); }));
  mq.on('message', (t, m) => {
    try { onMsg(JSON.parse(m.toString())); } catch (e) { console.error(e); }
  });
}

const pub = (t, o) => mq.publish(t, JSON.stringify(o), { qos: 1 });

function fail(msg, toJoin = false) {
  clearTimeout(botTimer);
  clearTimeout(catchTimer);
  clearTimeout(connTimer);
  clearTimeout(spinTimer);
  removeSpinOverlay();
  removeAllyOverlay();
  if (mq) {
    try { mq.end(true); } catch (e) { }
  }
  mq = null;
  conn = null;
  isHost = false;
  gameMode = 'solo';
  V = null;
  toJoin ? openJoin(msg) : home(msg);
}

const maxPlayers = () => (gameMode === 'team' ? 4 : 5);
const sameTeam = (a, b) => gameMode === 'team' && P[a] && P[b] && P[a].team === P[b].team;
const pickTeam = () => {
  const c0 = P.filter(p => p.team === 0).length;
  const c1 = P.filter(p => p.team === 1).length;
  return c0 <= c1 ? 0 : 1;
};

function switchTeam(i) {
  if (!isHost || G || gameMode !== 'team' || !P[i]) return;
  const target = 1 - P[i].team;
  if (P.filter(p => p.team === target).length < 2) {
    P[i].team = target;
    sync();
  }
}

function hostToggleTeam(i) {
  if (!isHost || G || gameMode !== 'team' || !P[i]) return;
  const p = P[i];
  const target = 1 - p.team;
  if (P.filter(x => x.team === target).length < 2) {
    p.team = target;
    return sync();
  }
  const swapIdx = P.findIndex((x, idx) => idx !== i && x.team === target && idx !== 0);
  const finalIdx = swapIdx !== -1 ? swapIdx : P.findIndex((x, idx) => idx !== i && x.team === target);
  if (finalIdx !== -1) {
    const oldTeam = p.team;
    p.team = target;
    P[finalIdx].team = oldTeam;
    sync();
  }
}

function create(mode = 'solo') {
  const name = myName();
  if (!name) return;
  gameMode = mode === 'team' ? 'team' : 'solo';
  code = Math.random().toString(36).slice(2, 7).toUpperCase();
  wait('Membuat room…');
  const base = ROOT + code + '/';
  const links = {};
  net(base + 'all', { t: 'end' }, base + 'host', d => {
    if (d.t === 'join') {
      return addPlayer(links[d.pid] || (links[d.pid] = { open: true, send: o => pub(base + 'p/' + d.pid, o) }), d);
    }
    const i = P.findIndex(p => p.pid === d.pid);
    if (i < 0) return;
    if (d.t === 'emote') {
      const e = String(d.e).slice(0, 4);
      showEmote(i, e);
      pub(base + 'all', { t: 'emote', idx: i, e });
      return;
    }
    if (i < 1) return;
    if (d.t === 'bye') drop(P[i].conn);
    else if (d.t === 'switchTeam') switchTeam(i);
    else act(i, d);
  }, () => {
    clearTimeout(connTimer);
    isHost = true;
    if (!P.length) P = [{ pid, name, hand: [], team: 0 }];
    sync();
  });
  clearTimeout(connTimer);
  connTimer = setTimeout(() => {
    if (!isHost) fail('Ga bisa nyambung ke server. Cek internet, lalu coba lagi.');
  }, 12000);
}

function addPlayer(c, d) {
  const old = P.find(p => p.pid === d.pid);
  if (old) {
    old.conn = c;
    old.off = false;
    return sync();
  }
  if (G) {
    c.send({ t: 'no', why: 'Game sudah mulai' });
    return;
  }
  const cap = maxPlayers();
  if (P.length >= cap) {
    const botIdx = P.findIndex(p => p.isBot);
    if (botIdx > 0) P.splice(botIdx, 1);
    else {
      c.send({ t: 'no', why: 'Room penuh (maks. ' + cap + ')' });
      return;
    }
  }
  P.push({ pid: String(d.pid), name: String(d.name).slice(0, 12), conn: c, hand: [], team: pickTeam() });
  sync();
}

function drop(c) {
  const p = P.find(x => x.conn === c);
  if (!p) return;
  if (G) p.off = true;
  else P.splice(P.indexOf(p), 1);
  sync();
}

function addBot() {
  if (!isHost || G || P.length >= maxPlayers()) return;
  const used = new Set(P.map(p => p.name));
  const bName = BOT_NAMES.find(n => !used.has(n)) || ('Bot ' + P.length);
  P.push({ pid: 'bot-' + Math.random().toString(36).slice(2, 7), name: bName, hand: [], isBot: true, team: pickTeam() });
  sync();
}

function removeBot() {
  if (!isHost || G) return;
  for (let i = P.length - 1; i >= 1; i--) {
    if (P[i].isBot) {
      P.splice(i, 1);
      return sync();
    }
  }
}

function join() {
  if (!savedName) return home('Isi nama dulu');
  code = $('#code').value.trim().toUpperCase();
  if (!code) return alert('Isi kode room');
  wait('Menyambung…');
  const base = ROOT + code + '/';
  V = null;
  conn = { send: o => pub(base + 'host', { ...o, pid }) };
  net(base + 'host', { t: 'bye', pid }, [base + 'p/' + pid, base + 'all'], d => {
    if (d.t === 'no') return fail(d.why, true);
    if (d.t === 'end') {
      if (V) {
        V.msg = 'Host putus, tunggu sebentar…';
        render();
      }
      return;
    }
    if (d.t === 'emote') {
      showEmote(d.idx, d.e);
      return;
    }
    if (d.t === 'spinGo') { startSpinAnim(d.idx); return; }
    if (d.t === 'peekRes') { showPeekPopup(d.name, d.cards); return; }
    clearTimeout(connTimer);
    V = d;
    render();
  }, () => conn.send({ t: 'join', name: savedName }));
  clearTimeout(connTimer);
  connTimer = setTimeout(() => {
    if (!V) fail('Room ga ketemu. Cek kodenya dan pastikan host masih buka game.', true);
  }, 12000);
}

/* GAME LOGIC & BOT ENGINE */
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeDeck() {
  const d = [];
  const add = (c, v) => d.push({ id: d.length, c, v: String(v) });
  for (const c of 'rtmu') {
    add(c, 0);
    for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, '⊘', '⇄', '+2']) {
      add(c, v);
      add(c, v);
    }
  }
  for (let i = 0; i < 4; i++) {
    add('w', '✦');
    add('w', '+4');
  }
  return shuffle(d);
}

function start() {
  clearTimeout(botTimer);
  clearTimeout(catchTimer);
  clearTimeout(spinTimer);
  removeSpinOverlay();
  removeAllyOverlay();
  P = P.filter(p => !p.off);
  if (gameMode === 'team') {
    if (P.length !== 4 || P.filter(p => p.team === 0).length !== 2) {
      G = null;
      return sync();
    }
    const hostP = P[0];
    const ally = P.find((p, idx) => idx > 0 && p.team === hostP.team);
    const foes = P.filter(p => p.team !== hostP.team);
    if (ally && foes.length === 2) {
      P = [hostP, foes[0], ally, foes[1]];
    }
  } else if (P.length < 2) {
    G = null;
    return sync();
  }
  const deck = makeDeck();
  P.forEach(p => {
    p.hand = deck.splice(0, 7);
    p.said = false;
    p.spinUsed = false;
    p.spinReward = null;
  });
  const k = deck.findIndex(c => c.c !== 'w' && c.v.length === 1 && !'⊘⇄'.includes(c.v));
  const first = deck.splice(k, 1)[0];
  wild = null;
  G = { deck, pile: [first], color: first.c, turn: 0, dir: 1, drawn: null, vuln: null, win: null, msg: gameMode === 'team' ? 'Tim 2 vs 2 dimulai!' : 'Game dimulai', nextId: 200, spinReady: false };
  sync();
  spinTimer = setTimeout(() => {
    if (G && G.win === null) {
      G.spinReady = true;
      G.msg = '🎰 Roulette Bonus terbuka!';
      sync();
    }
  }, 10000);
}

const nextIdx = s => ((G.turn + G.dir * s) % P.length + P.length) % P.length;

function advance(s) {
  G.turn = nextIdx(s);
  G.drawn = null;
}

function give(i, n) {
  while (n--) {
    if (!G.deck.length) {
      const top = G.pile.pop();
      G.deck = shuffle(G.pile);
      G.pile = [top];
    }
    if (G.deck.length) P[i].hand.push(G.deck.pop());
  }
  P[i].said = false;
}

function canPlay(c, hand) {
  if (c.v === '+4') return !hand.some(x => x.c === G.color);
  return c.c === 'w' || c.c === G.color || c.v === G.pile[G.pile.length - 1].v;
}

function act(i, m) {
  if (m.t === 'emote') {
    const e = String(m.e).slice(0, 4);
    showEmote(i, e);
    if (mq) pub(ROOT + code + '/all', { t: 'emote', idx: i, e });
    return;
  }
  if (!G || G.win !== null) return;
  const p = P[i];
  if (m.t === 'anu') {
    if (p.hand.length > 2) return;
    p.said = true;
    if (G.vuln === i) G.vuln = null;
    G.msg = p.name + ' teriak ANU!';
    return sync();
  }
  if (m.t === 'catch') {
    if (G.vuln === null || G.vuln === i || sameTeam(G.vuln, i)) return;
    give(G.vuln, 2);
    G.msg = P[G.vuln].name + ' lupa bilang ANU, ambil 2';
    G.vuln = null;
    return sync();
  }
  if (m.t === 'spin') {
    if (!G.spinReady || p.spinUsed || p.isBot) return;
    const idx = Math.random() * SPIN_ITEMS.length | 0;
    p.spinUsed = true;
    p.spinReward = SPIN_ITEMS[idx].key;
    sendSpinTo(i, { t: 'spinGo', idx });
    return sync();
  }
  if (m.t === 'spinDone') {
    if (!p.spinReward || p.spinReward === 'peek') return;
    const key = p.spinReward;
    p.spinReward = null;
    return applySpinReward(i, key);
  }
  if (m.t === 'peek') {
    if (p.spinReward !== 'peek') return;
    const target = Number(m.target);
    if (!Number.isInteger(target) || target < 0 || target >= P.length || target === i || sameTeam(target, i)) return;
    p.spinReward = null;
    G.msg = p.name + ' mengintip kartu ' + P[target].name + '!';
    sendSpinTo(i, { t: 'peekRes', name: P[target].name, cards: P[target].hand });
    return sync();
  }
  if (i !== G.turn) return;
  if (G.vuln !== i) G.vuln = null;
  if (m.t === 'play') {
    const c = p.hand.find(x => x.id === m.id);
    if (!c || !canPlay(c, p.hand) || (G.drawn !== null && c.id !== G.drawn)) return;
    if (c.c === 'w' && !['r', 't', 'm', 'u'].includes(m.color)) return;
    p.hand.splice(p.hand.indexOf(c), 1);
    G.pile.push(c);
    G.color = c.c === 'w' ? m.color : c.c;
    G.msg = p.name + ' buang ' + c.v + ' ' + COL[G.color].name;
    if (!p.hand.length) {
      G.win = i;
      return sync();
    }
    if (p.hand.length === 1) {
      if (!p.said) G.vuln = i;
    } else {
      p.said = false;
    }
    let step = 1;
    if (c.v === '⇄') {
      G.dir *= -1;
      if (P.length === 2) step = 2;
    }
    if (c.v === '⊘') step = 2;
    if (c.v === '+2' || c.v === '+4') {
      give(nextIdx(1), +c.v[1]);
      step = 2;
    }
    advance(step);
  } else if (m.t === 'draw' && G.drawn === null) {
    give(i, 1);
    const c = p.hand[p.hand.length - 1];
    G.msg = p.name + ' ambil kartu';
    if (c && canPlay(c, p.hand)) G.drawn = c.id;
    else advance(1);
  } else if (m.t === 'pass' && G.drawn !== null) {
    advance(1);
  } else {
    return;
  }
  sync();
}

function scheduleBot() {
  clearTimeout(botTimer);
  clearTimeout(catchTimer);
  if (!isHost || !G || G.win !== null) return;
  if (G.vuln !== null) {
    const catcher = P.findIndex((p, idx) => p.isBot && idx !== G.vuln && !sameTeam(G.vuln, idx));
    if (catcher !== -1) {
      catchTimer = setTimeout(() => {
        if (G && G.win === null && G.vuln !== null && G.vuln !== catcher) {
          act(catcher, { t: 'catch' });
        }
      }, 2000);
    }
  }
  const cur = P[G.turn];
  if (cur && cur.isBot) {
    botTimer = setTimeout(() => runBot(G.turn), G.drawn !== null ? 850 : 1200);
  }
}

function runBot(idx) {
  if (!isHost || !G || G.win !== null || G.turn !== idx) return;
  const b = P[idx];
  if (!b || !b.isBot) return;
  const playable = b.hand.filter(c => canPlay(c, b.hand) && (G.drawn === null || c.id === G.drawn));
  if (playable.length) {
    const prio = c => (c.v === '+2' || c.v === '+4' ? 3 : '⊘⇄'.includes(c.v) ? 2 : c.c === 'w' ? 0 : 1);
    playable.sort((a, z) => prio(z) - prio(a));
    const pick = playable[0];
    if (b.hand.length === 2 && !b.said) act(idx, { t: 'anu' });
    let color;
    if (pick.c === 'w') {
      const cnt = { r: 0, t: 0, m: 0, u: 0 };
      b.hand.forEach(x => { if (cnt[x.c] !== undefined) cnt[x.c]++; });
      color = Object.entries(cnt).sort((a, z) => z[1] - a[1])[0][0];
    }
    act(idx, { t: 'play', id: pick.id, color });
  } else if (G.drawn === null) {
    act(idx, { t: 'draw' });
  } else {
    act(idx, { t: 'pass' });
  }
}

function cardPts(hand) {
  return hand.reduce((sum, c) => sum + (c.c === 'w' ? 50 : ['⊘', '⇄', '+2'].includes(c.v) ? 20 : (+c.v || 0)), 0);
}

function buildRanks() {
  return P.map((p, idx) => ({ idx, name: p.name, n: p.hand.length, pts: cardPts(p.hand), isBot: !!p.isBot, team: gameMode === 'team' ? p.team : null }))
    .sort((a, b) => {
      if (a.idx === G.win) return -1;
      if (b.idx === G.win) return 1;
      if (gameMode === 'team') {
        const winTeam = P[G.win].team;
        if (a.team === winTeam && b.team !== winTeam) return -1;
        if (b.team === winTeam && a.team !== winTeam) return 1;
      }
      return a.n - b.n || a.pts - b.pts || a.idx - b.idx;
    });
}

function view(i) {
  const v = {
    t: 'state',
    mode: gameMode,
    code,
    you: i,
    players: P.map((p, idx) => {
      const info = {
        name: p.name,
        n: p.hand.length,
        off: p.off,
        said: p.said,
        isBot: !!p.isBot,
        team: gameMode === 'team' ? p.team : null
      };
      if (gameMode === 'team' && G && idx !== i && p.team === P[i].team) {
        info.cards = p.hand;
      }
      return info;
    })
  };
  if (G) {
    Object.assign(v, {
      started: true,
      top: G.pile[G.pile.length - 1],
      recent: G.pile.slice(-4),
      color: G.color,
      turn: G.turn,
      dir: G.dir,
      drawn: G.drawn,
      vuln: G.vuln,
      win: G.win,
      msg: G.msg,
      spinReady: G.spinReady,
      canSpin: !!(G.spinReady && !P[i].spinUsed && !P[i].isBot),
      ranks: G.win !== null ? buildRanks() : null,
      hand: P[i].hand.map(c => ({
        ...c,
        ok: G.turn === i && canPlay(c, P[i].hand) && (G.drawn === null || G.drawn === c.id)
      }))
    });
  }
  return v;
}

function sync() {
  P.forEach((p, i) => {
    if (i && p.conn && p.conn.open) p.conn.send(view(i));
  });
  V = view(0);
  render();
  scheduleBot();
}

function send(m) {
  isHost ? act(0, m) : conn.send(m);
}

/* AUDIO & EMOTES */
function beep(...f) {
  if (muted || !ac) return;
  f.forEach((hz, i) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    const t = ac.currentTime + i * 0.12;
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.12);
  });
}

function sound(s) {
  if (!s.started) {
    last = '';
    return;
  }
  const k = [s.msg, s.turn, s.win, s.top.id].join('|');
  if (k === last) return;
  last = k;
  if (s.win !== null) beep(523, 659, 784, 1047);
  else if (s.msg.includes('ANU')) beep(880, 660, 880);
  else if (s.turn === s.you) beep(660, 990);
  else beep(330);
}

function showEmote(idx, e) {
  const el = document.querySelector(`[data-seat="${idx}"]`);
  if (!el) return;
  const old = el.querySelector('.emote-pop');
  if (old) old.remove();
  const d = document.createElement('div');
  d.className = 'emote-pop';
  d.textContent = e;
  el.appendChild(d);
}

/* PURE SVG CARD & TABLE ART (ANTI-DARK-MODE SAFE) */
function backSvg() {
  return `<svg viewBox="0 0 72 106">
    <rect x="1.5" y="1.5" width="69" height="103" rx="10" fill="#181822" stroke="#f8fafc" stroke-width="3.5"/>
    <ellipse cx="36" cy="53" rx="28" ry="20" transform="rotate(-28 36 53)" fill="#e62e2d" stroke="#ffe033" stroke-width="2.5"/>
    <text x="36" y="54" text-anchor="middle" dominant-baseline="central" transform="rotate(-14 36 53)"
      font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#ffe033" stroke="#1a0500" stroke-width="1" paint-order="stroke">ANU</text>
  </svg>`;
}

function miniBackSvg(rot) {
  return `<svg class="mini-svg" style="transform:rotate(${rot}deg)" viewBox="0 0 36 54">
    <rect x="1" y="1" width="34" height="52" rx="5" fill="#161620" stroke="#f8fafc" stroke-width="2.2"/>
    <ellipse cx="18" cy="27" rx="13" ry="9" transform="rotate(-28 18 27)" fill="#e62e2d" stroke="#ffe033" stroke-width="1.2"/>
    <text x="18" y="27.5" text-anchor="middle" dominant-baseline="central" transform="rotate(-14 18 27)"
      font-family="Fredoka,sans-serif" font-weight="700" font-size="8.5" fill="#ffe033">ANU</text>
  </svg>`;
}

function miniFrontSvg(c, rot, ml) {
  const fillMap = { r: '#e62e2d', t: '#1589f0', m: '#f7c316', u: '#2eb844', w: '#22222c' };
  const bg = fillMap[c.c] || '#22222c';
  const isW = c.c === 'w';
  const txtSz = c.v.length > 1 ? 15 : 19;
  const center = isW ? `
    <g transform="rotate(-24 18 28)">
      <path d="M18,28 L18,17 A12,11 0 0,1 30,28 Z" fill="#1589f0"/>
      <path d="M18,28 L30,28 A12,11 0 0,1 18,39 Z" fill="#f7c316"/>
      <path d="M18,28 L18,39 A12,11 0 0,1 6,28 Z" fill="#2eb844"/>
      <path d="M18,28 L6,28 A12,11 0 0,1 18,17 Z" fill="#e62e2d"/>
      <ellipse cx="18" cy="28" rx="12" ry="11" fill="none" stroke="#f8fafc" stroke-width="1.2"/>
    </g>
    <text x="18" y="28.5" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="${c.v === '+4' ? 14 : 13}" fill="#fffffe" stroke="#111116" stroke-width="2" paint-order="stroke">${c.v}</text>
  ` : `
    <ellipse cx="18" cy="28" rx="13" ry="11" transform="rotate(-24 18 28)" fill="#fffffe"/>
    <text x="18" y="28.5" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="${txtSz}" fill="${bg}" stroke="#111116" stroke-width="1.6" paint-order="stroke">${c.v}</text>
  `;
  return `<svg class="mini-front" style="margin-left:${ml}px;transform:rotate(${rot}deg)" viewBox="0 0 36 54">
    <rect x="1" y="1" width="34" height="52" rx="5" fill="${bg}" stroke="#f8fafc" stroke-width="2.2"/>
    ${center}
    <text x="7.5" y="9" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="${c.v.length > 1 ? 8.5 : 10}" fill="#fffffe" stroke="#111116" stroke-width="1.4" paint-order="stroke">${c.v}</text>
  </svg>`;
}

function cardSvg(c) {
  const fillMap = { r: '#e62e2d', t: '#1589f0', m: '#f7c316', u: '#2eb844', w: '#22222c' };
  const bg = fillMap[c.c] || '#22222c';
  const isW = c.c === 'w';
  const centerArt = isW ? `
    <g transform="rotate(-28 36 53)">
      <path d="M36,53 L36,33 A24,20 0 0,1 60,53 Z" fill="#1589f0"/>
      <path d="M36,53 L60,53 A24,20 0 0,1 36,73 Z" fill="#f7c316"/>
      <path d="M36,53 L36,73 A24,20 0 0,1 12,53 Z" fill="#2eb844"/>
      <path d="M36,53 L12,53 A24,20 0 0,1 36,33 Z" fill="#e62e2d"/>
      <ellipse cx="36" cy="53" rx="24" ry="20" fill="none" stroke="#f8fafc" stroke-width="2.2"/>
    </g>
    <text x="36" y="54" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="${c.v === '+4' ? 24 : 22}" fill="#fffffe" stroke="#111116" stroke-width="3" paint-order="stroke">${c.v}</text>
  ` : `
    <ellipse cx="36" cy="53" rx="28" ry="21" transform="rotate(-28 36 53)" fill="#fffffe"/>
    <text x="36" y="54" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="${c.v.length > 1 ? 28 : 35}" fill="${bg}" stroke="#111116" stroke-width="2.6" paint-order="stroke">${c.v}</text>
  `;
  return `<svg viewBox="0 0 72 106">
    <rect x="1.5" y="1.5" width="69" height="103" rx="10" fill="${bg}" stroke="#f8fafc" stroke-width="3.5"/>
    <rect x="5" y="5" width="62" height="96" rx="7" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1"/>
    ${centerArt}
    <text x="11" y="14" text-anchor="middle" dominant-baseline="central" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="13" fill="#fffffe" stroke="#111116" stroke-width="2" paint-order="stroke">${c.v}</text>
    <text x="61" y="92" text-anchor="middle" dominant-baseline="central" transform="rotate(180 61 92)" font-family="Fredoka,sans-serif" font-weight="700"
      font-size="13" fill="#fffffe" stroke="#111116" stroke-width="2" paint-order="stroke">${c.v}</text>
  </svg>`;
}

function tableSvg(theme) {
  const wedges = Array.from({ length: 12 }, (_, i) => {
    const a1 = (i * 30) * Math.PI / 180;
    const a2 = ((i + 1) * 30) * Math.PI / 180;
    const x1 = 100 + 100 * Math.cos(a1);
    const y1 = 100 + 100 * Math.sin(a1);
    const x2 = 100 + 100 * Math.cos(a2);
    const y2 = 100 + 100 * Math.sin(a2);
    return `<path d="M100,100 L${x1.toFixed(1)},${y1.toFixed(1)} A100,100 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i % 2 ? theme.tL : theme.tM}"/>`;
  }).join('');
  return `<svg class="table-svg" viewBox="0 0 200 200">
    ${wedges}
    <circle cx="100" cy="100" r="98" fill="none" stroke="${theme.tD}" stroke-width="10" opacity=".45"/>
    <circle cx="100" cy="100" r="84" fill="none" stroke="rgba(255,255,254,.35)" stroke-width="2"/>
  </svg>`;
}

function botSvg(idx) {
  const a = AVATARS[idx % AVATARS.length];
  return `<svg viewBox="0 0 64 64" width="48" height="48">
    <line x1="32" y1="6" x2="32" y2="15" stroke="#455a64" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="6" r="4" fill="${a.eye}"/>
    <rect x="14" y="15" width="36" height="26" rx="9" fill="${a.body}" stroke="#263238" stroke-width="2.5"/>
    <rect x="19" y="21" width="26" height="13" rx="5" fill="#1a1a24"/>
    <circle cx="26" cy="27.5" r="3.2" fill="${a.eye}"/>
    <circle cx="38" cy="27.5" r="3.2" fill="${a.eye}"/>
    <path d="M18 43h28l4 17H14z" fill="${a.body}" stroke="#263238" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="32" cy="51" r="4" fill="#fffffe" opacity=".6"/>
  </svg>`;
}

function avatarHtml(p, idx, isTurn, teamTagHtml = '', extraCls = '') {
  const a = AVATARS[idx % AVATARS.length];
  return `
  <div class="avatar-card ${isTurn ? 'on' : ''} ${extraCls}" data-seat="${idx}">
    ${p.n === 1 && p.said ? '<div class="anu-flag">ANU!</div>' : ''}
    <div class="av-name" style="background:${a.tag}">${esc(p.name)}</div>
    <div class="av-pic">${botSvg(idx)}</div>
    ${teamTagHtml}
    <div class="av-badge">${p.n}</div>
  </div>`;
}

function seatLayout(count) {
  if (count === 1) return ['seat-top'];
  if (count === 2) return ['seat-left', 'seat-right'];
  if (count === 3) return ['seat-left', 'seat-top', 'seat-right'];
  return ['seat-left', 'seat-tl', 'seat-tr', 'seat-right'];
}

function render() {
  const s = V;
  sound(s);
  const theme = s.started ? COL[s.color] : COL.r;
  const rStyle = document.documentElement.style;
  rStyle.setProperty('--glow', theme.glow);
  rStyle.setProperty('--bg1', theme.bg1);
  rStyle.setProperty('--bg2', theme.bg2);

  /* LOBBY ROOM (TANPA TOMBOL FULL SCREEN) */
  if (!s.started) {
    removeAllyOverlay();
    const isTeam = s.mode === 'team';
    const maxP = isTeam ? 4 : 5;
    const botCount = s.players.filter(p => p.isBot).length;
    const canStart = isTeam
      ? (s.players.length === 4 && s.players.filter(p => p.team === 0).length === 2)
      : s.players.length >= 2;

    let lobbyListHtml = '';
    if (isTeam) {
      const colsHtml = [0, 1].map(tid => {
        const tm = TEAMS[tid];
        const members = s.players.map((p, i) => ({ ...p, i })).filter(p => p.team === tid);
        const rows = members.map(p => {
          const label = `${p.isBot ? '🤖 ' : ''}${esc(p.name)}${p.i === s.you ? ' (kamu)' : ''}${p.off ? ' (putus)' : ''}`;
          return isHost
            ? `<button class="team-chip" onclick="hostToggleTeam(${p.i})" title="Ketuk untuk pindah/tukar tim">${label} <span class="swap-ico">⇄</span></button>`
            : `<div class="team-chip">${label}</div>`;
        }).join('') || '<div class="team-empty">Kosong</div>';
        return `
        <div class="team-col ${tm.cls}">
          <div class="team-col-hdr">${tm.icon} ${tm.name} <span>(${members.length}/2)</span></div>
          <div class="team-members">${rows}</div>
        </div>`;
      }).join('');
      const myTeam = s.players[s.you] ? s.players[s.you].team : 0;
      const otherFull = s.players.filter(p => p.team === 1 - myTeam).length >= 2;
      lobbyListHtml = `
      <div class="team-grid">${colsHtml}</div>
      ${isHost
          ? '<p class="team-hint">Ketuk nama untuk pindah/tukar tim</p>'
          : `<div class="team-guest-act"><button class="btn sec sm" onclick="send({t:'switchTeam'})" ${otherFull ? 'disabled' : ''}>${otherFull ? TEAMS[1 - myTeam].name + ' Penuh' : 'Pindah ke ' + TEAMS[1 - myTeam].name}</button></div>`}`;
    } else {
      const chips = s.players.map((p, i) =>
        `<div class="team-chip">${p.isBot ? '🤖 ' : ''}${esc(p.name)}${i === s.you ? ' (you)' : ''}${p.off ? ' (putus)' : ''}</div>`
      ).join('');
      lobbyListHtml = `
      <div class="solo-box">
        <div class="solo-box-hdr">👤 Pemain <span>(${s.players.length}/${maxP})</span></div>
        <div class="solo-list">${chips}</div>
      </div>`;
    }

    $('#app').innerHTML = lobbyWrap(`
      <div class="anu-emblem">ANU!</div>
      <p class="lobby-label">Kode Room</p>
      <div class="lobby-code-row">
        <div class="lobby-code">${s.code}</div>
        <button class="lobby-copy-btn" onclick="copyLink(this)" title="Salin link room" aria-label="Salin link room">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
      </div>
      ${lobbyListHtml}
      ${isHost ? `
        <div class="bot-bar">
          <button class="btn sec sm" onclick="addBot()" ${s.players.length >= maxP ? 'disabled' : ''}>+ Bot</button>
          <button class="btn red sm" onclick="removeBot()" ${botCount === 0 ? 'disabled' : ''}>- Bot</button>
        </div>
        <button class="btn full" onclick="start()" ${canStart ? '' : 'disabled'}>${isTeam && !canStart ? `Butuh 4 Pemain (${s.players.length}/4)` : `Mulai Main (${s.players.length}/${maxP})`}</button>
      ` : '<p class="lobby-wait-msg">Menunggu host memulai game…</p>'}
    `, isTeam ? 'lobby-team' : '');
    return;
  }

  const mine = s.turn === s.you;
  const me = s.players[s.you];
  const canDraw = mine && s.drawn === null && s.win === null;
  const noPlayable = !s.hand.some(c => c.ok);
  const mustDraw = canDraw && noPlayable;

  const isTeam = s.mode === 'team';
  const isCompact = window.innerHeight <= 460 || window.innerWidth <= 520;
  const opps = [];
  for (let k = 1; k < s.players.length; k++) {
    const idx = (s.you + k) % s.players.length;
    opps.push({ ...s.players[idx], idx });
  }
  const posList = seatLayout(opps.length);
  const oppsHtml = opps.map((p, k) => {
    const isAlly = isTeam && p.team === me.team;
    const teamTag = isTeam
      ? `<div class="team-tag ${isAlly ? 'ally' : 'foe'} ${TEAMS[p.team].cls}">${isAlly ? 'TIM KAMU' : TEAMS[p.team].short}</div>`
      : '';
    const extraCls = isTeam ? `${isAlly ? 'ally-card' : 'foe-card'} ${TEAMS[p.team].cls}` : '';
    if (isAlly && Array.isArray(p.cards)) {
      const shown = p.cards.slice(0, 12);
      const extra = p.cards.length - shown.length;
      const ml = shown.length <= 5 ? (isCompact ? -4 : 2)
        : shown.length <= 8 ? (isCompact ? -9 : -6)
          : (isCompact ? -13 : -10);
      const allyCardsHtml = shown.map((c, j) => {
        const rot = shown.length > 1 ? (j - (shown.length - 1) / 2) * Math.min(2.8, 16 / shown.length) : 0;
        return miniFrontSvg(c, rot, j === 0 ? 0 : ml);
      }).join('');
      return `
      <div class="opp-seat ${posList[k]} ally ${p.off ? 'off' : ''}">
        ${avatarHtml(p, p.idx, s.turn === p.idx && s.win === null, teamTag, extraCls)}
        <button type="button" class="opp-fan-box ally-fan-box" onclick="openAllyModal()" title="Ketuk untuk perbesar kartu rekan">
          <div class="ally-fan">${allyCardsHtml || '<span class="ally-empty-txt">Habis!</span>'}${extra > 0 ? `<span class="ally-more">+${extra}</span>` : ''}</div>
          <span class="ally-zoom-hint">🔍</span>
        </button>
      </div>`;
    }
    const cnt = Math.min(p.n, 10);
    const fan = Array.from({ length: cnt }, (_, j) => miniBackSvg((j - (cnt - 1) / 2) * 3.8)).join('');
    return `
    <div class="opp-seat ${posList[k]} ${p.off ? 'off' : ''}">
      ${avatarHtml(p, p.idx, s.turn === p.idx && s.win === null, teamTag, extraCls)}
      <div class="opp-fan-box">
        <div class="opp-fan">${fan}</div>
        <div class="opp-fan-reflect">${fan}</div>
      </div>
    </div>`;
  }).join('');

  const recent = s.recent || [s.top];
  const pileHtml = recent.map((c, idx) => {
    const isTop = idx === recent.length - 1;
    const rot = isTop ? -4 : ((c.id * 31) % 34) - 17;
    const ox = isTop ? 0 : ((c.id % 3) - 1) * 5;
    return `<div class="pile-item" style="transform:translateX(${ox}px) rotate(${rot}deg);z-index:${idx + 1}">${cardSvg(c)}</div>`;
  }).join('');

  /* LARGE CURVED HAND FAN */
  const hLen = s.hand.length;
  const cardW = isCompact ? 62 : 78;
  const availW = Math.min(window.innerWidth - (isCompact ? 165 : 260), 820);
  const stepW = hLen > 1 ? Math.min(cardW - (isCompact ? 16 : 15), Math.max(16, (availW - cardW) / (hLen - 1))) : cardW;
  const ml = Math.round(stepW - cardW);

  const handHtml = s.hand.map((c, idx) => {
    const ang = hLen > 1 ? (idx - (hLen - 1) / 2) * Math.min(4.6, 32 / hLen) : 0;
    const norm = hLen > 1 ? (idx - (hLen - 1) / 2) / ((hLen - 1) / 2) : 0;
    const archY = norm * norm * (isCompact ? 9 : 13);
    const lift = c.ok && s.win === null ? -11 : 0;
    return `<button class="hand-card" style="margin-left:${ml}px;transform:translateY(${lift + archY}px) rotate(${ang}deg)" ${c.ok && s.win === null ? '' : 'disabled'} onclick="play(${c.id},'${c.c}')">${cardSvg(c)}</button>`;
  }).join('');

  const pieStyle = wild !== null && mine ? 'display:flex' : 'display:none';
  const canCatch = s.vuln !== null && s.vuln !== s.you && !(isTeam && s.players[s.vuln] && s.players[s.vuln].team === me.team) && s.win === null;
  const canAnu = me.n <= 2 && s.win === null;

  /* RANKING OVERLAY WHEN GAME FINISHES */
  let rankModalHtml = '';
  if (s.win !== null) {
    const ranks = s.ranks || s.players
      .map((p, idx) => ({ idx, name: p.name, n: p.n, isBot: p.isBot, team: p.team }))
      .sort((a, b) => a.idx === s.win ? -1 : b.idx === s.win ? 1 : a.n - b.n);
    let modalTitle = '🏆 HASIL PERTANDINGAN';
    let rowsHtml = '';
    if (isTeam) {
      const winTeam = s.players[s.win].team;
      const loseTeam = 1 - winTeam;
      modalTitle = `🏆 ${TEAMS[winTeam].name.toUpperCase()} MENANG!🏆`;
      rowsHtml = [winTeam, loseTeam].map((tid, pos) => {
        const tm = TEAMS[tid];
        const members = ranks.filter(r => r.team === tid);
        const totalCards = members.reduce((sum, m) => sum + m.n, 0);
        const hasMe = members.some(m => m.idx === s.you);
        const namesTxt = members.map(m => `${m.isBot ? '🤖 ' : ''}${esc(m.name)}${m.idx === s.you ? ' (Kamu)' : ''} (${m.n})`).join(' • ');
        return `
        <div class="rank-row rank-team ${pos === 0 ? 'r1' : ''} ${hasMe ? 'me' : ''} ${tm.cls}">
          <div class="rank-left">
            <span class="rank-pos">${pos === 0 ? '🥇' : '🥈'}</span>
            <div class="rank-team-info">
              <span class="rank-name">${tm.icon} ${tm.name}</span>
              <span class="rank-members">${namesTxt}</span>
            </div>
          </div>
          <span class="rank-cards">${pos === 0 ? 'MENANG!' : totalCards + ' kartu'}</span>
        </div>`;
      }).join('');
    } else {
      const medals = ['🥇', '🥈', '🥉'];
      rowsHtml = ranks.map((r, pos) => {
        const icon = medals[pos] || `#${pos + 1}`;
        const isFirst = pos === 0;
        const isMe = r.idx === s.you;
        return `
        <div class="rank-row ${isFirst ? 'r1' : ''} ${isMe ? 'me' : ''}">
          <div class="rank-left">
            <span class="rank-pos">${icon}</span>
            <span class="rank-name">${r.isBot ? '🤖 ' : ''}${esc(r.name)}${isMe ? ' (Kamu)' : ''}</span>
          </div>
          <span class="rank-cards">${isFirst ? 'MENANG!' : r.n + ' kartu'}</span>
        </div>`;
      }).join('');
    }

    rankModalHtml = `
    <div class="rank-overlay">
      <div class="rank-card">
        <div class="rank-title">${modalTitle}</div>
        <div class="rank-sub">${esc(s.players[s.win].name)} menghabiskan kartu lebih dulu!</div>
        <div class="rank-list">${rowsHtml}</div>
        <div class="rank-actions">
          <button class="btn red" onclick="backToMenu()">Kembali ke Menu</button>
          ${isHost
        ? `<button class="btn" onclick="start()">Main Lagi</button>`
        : `<button class="btn" disabled>Menunggu Host…</button>`}
        </div>
      </div>
    </div>`;
  }

  $('#app').innerHTML = `
  <div class="hud">
    <div class="hud-group">
      <div class="pill">Room: <b>${s.code}</b> <button class="icon-btn copy-inline" onclick="copyLink(this)">Salin</button></div>
      ${isTeam ? `<span class="team-pill ${TEAMS[me.team].cls}">${TEAMS[me.team].icon} ${TEAMS[me.team].short}</span>` : ''}
    </div>
    <div class="hud-group">
      ${['😂', '😭', '🔥', '😱', '👏'].map(e => `<button class="icon-btn emote-btn" onclick="send({t:'emote',e:'${e}'})">${e}</button>`).join('')}
      <button class="icon-btn" onclick="muted=!muted;render()">${muted ? '🔇' : '🔊'}</button>
    </div>
  </div>

  <div class="stage">
    ${oppsHtml}
    <div class="table-wrap">
      <div class="table-3d">
        ${tableSvg(theme)}
        <svg class="arrows-svg ${s.dir < 0 ? 'rev' : ''}" viewBox="0 0 200 200">
          <defs>
            <marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,254,0.52)"/>
            </marker>
          </defs>
          <path d="M 38 72 A 70 70 0 0 1 162 72" fill="none" stroke="rgba(255,255,254,0.42)" stroke-width="11" stroke-linecap="round" marker-end="url(#ah)"/>
          <path d="M 162 128 A 70 70 0 0 1 38 128" fill="none" stroke="rgba(255,255,254,0.42)" stroke-width="11" stroke-linecap="round" marker-end="url(#ah)"/>
        </svg>
      </div>

      <div class="center-zone">
        <button class="draw-pile ${mustDraw ? 'pulse' : ''}" onclick="send({t:'draw'})" ${canDraw ? '' : 'disabled'} title="Ambil kartu">
          ${mustDraw ? `<svg class="deck-aura" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ffe033" opacity=".88"/><circle cx="50" cy="50" r="34" fill="#fffffe" opacity=".75"/></svg>` : ''}
          <div class="card-svg-wrap">${backSvg()}</div>
        </button>
        <div class="discard-pile">${pileHtml}</div>

        <div id="pick" style="${pieStyle}">
          <svg class="pie-3d" viewBox="0 0 220 200">
            <g class="pie-slice" onclick="choose('t')">
              <path d="M 104 92 L 32 92 L 32 108 A 72 54 0 0 0 104 108 Z" fill="#00838f"/>
              <path d="M 104 92 L 32 92 A 72 54 0 0 1 104 38 Z" fill="#18ffff" stroke="#fffffe" stroke-width="2"/>
            </g>
            <g class="pie-slice" onclick="choose('u')">
              <path d="M 116 92 L 116 38 A 72 54 0 0 1 188 92 Z" fill="#2ee64b" stroke="#fffffe" stroke-width="2"/>
            </g>
            <g class="pie-slice" onclick="choose('m')">
              <path d="M 116 102 L 188 102 L 188 120 A 72 54 0 0 1 116 174 Z" fill="#d48806"/>
              <path d="M 116 102 L 188 102 A 72 54 0 0 1 116 156 Z" fill="#fff200" stroke="#fffffe" stroke-width="2"/>
            </g>
            <g class="pie-slice" onclick="choose('r')">
              <path d="M 104 102 L 104 156 A 72 54 0 0 1 32 102 L 32 120 A 72 54 0 0 0 104 174 Z" fill="#990f0f"/>
              <path d="M 104 102 L 104 156 A 72 54 0 0 1 32 102 Z" fill="#ff2a2a" stroke="#fffffe" stroke-width="2"/>
            </g>
          </svg>
          <button class="btn sec sm pie-cancel" onclick="choose()">Batal</button>
        </div>
      </div>
    </div>
  </div>

  <div class="bottom-dock">
    <div class="my-seat">${avatarHtml(me, s.you, mine && s.win === null, isTeam ? `<div class="team-tag ally ${TEAMS[me.team].cls}">${TEAMS[me.team].short}</div>` : '', isTeam ? `ally-card ${TEAMS[me.team].cls}` : '')}</div>

    <div class="hand-zone">
      <div class="status-strip">
        <span class="turn-pill ${mine ? 'mine' : ''}">${s.win !== null ? (isTeam ? TEAMS[s.players[s.win].team].name : esc(s.players[s.win].name)) + ' menang! 🎉' : (mine ? 'Giliran kamu!' : 'Giliran ' + esc(s.players[s.turn].name))}</span>
        <span class="msg-txt">${esc(s.msg)}</span>
        ${mine && s.drawn !== null && s.win === null ? `<button class="btn sec sm" onclick="send({t:'pass'})">Lewati</button>` : ''}
        ${isHost && s.players[s.turn].off && s.win === null ? '<button class="btn sec sm" onclick="skipOff()">Lewati Putus</button>' : ''}
      </div>
      <div class="my-hand">${handHtml}</div>
    </div>

    <div class="anu-call-wrap">
      ${canCatch
      ? `<button class="anu-circle-btn catch-mode" onclick="send({t:'catch'})">TANGKAP!<small>+2 LUPA ANU</small></button>`
      : `<button class="anu-circle-btn ${canAnu ? 'ready' : ''}" onclick="send({t:'anu'})">ANU!</button>`}
    </div>
  </div>
  ${rankModalHtml}`;

  if (!s.started || s.win !== null) {
    spinPrompted = false;
    removeSpinOverlay();
    removeAllyOverlay();
  } else {
    if (allyOpen) syncAllyOverlay();
    if (!s.spinReady) {
      spinPrompted = false;
    } else if (s.canSpin && !spinPrompted) {
      spinPrompted = true;
      openSpinModal();
    }
  }
}

addEventListener('resize', () => { if (V) render(); });

function skipOff() {
  G.vuln = null;
  advance(1);
  sync();
}

function play(id, c) {
  if (!V || V.turn !== V.you || V.win !== null) return;
  if (c !== 'w') {
    wild = null;
    return send({ t: 'play', id });
  }
  wild = id;
  render();
}

function choose(color) {
  const id = wild;
  wild = null;
  render();
  if (color && id !== null) send({ t: 'play', id, color });
}

function copyLink(b) {
  if (b.dataset.busy) return;
  const url = location.origin + location.pathname + '?room=' + code;
  const isIcon = b.classList.contains('lobby-copy-btn');
  const old = isIcon ? b.innerHTML : b.textContent;
  navigator.clipboard.writeText(url).then(() => {
    b.dataset.busy = '1';
    if (isIcon) {
      b.classList.add('copied');
      b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    } else {
      b.textContent = 'Link tersalin!';
    }
    setTimeout(() => {
      if (isIcon) {
        b.classList.remove('copied');
        b.innerHTML = old;
      } else {
        b.textContent = old;
      }
      delete b.dataset.busy;
    }, 1500);
  }, () => prompt('Salin link ini', url));
}

/* === ROULETTE SPIN BONUS (1x PER GAME, MUNCUL SETELAH 10 DETIK) === */
const SPIN_ITEMS = [
  { key: '+2', label: '+2 Acak', short: '🃏<br> card +2', bg: '#e62e2d' },
  { key: '+4', label: 'Kartu +4', short: '🃏<br>card +4', bg: '#2b2b38' },
  { key: 'wild', label: 'Ganti Warna', short: '🃏<br>card 🎨', bg: '#8e24aa' },
  { key: 'skip', label: 'Block (⊘)', short: '🃏<br>card ⊘', bg: '#1589f0' },
  { key: 'rev', label: 'Putar Arah', short: '🃏<br>card ⇄', bg: '#2eb844' },
  { key: 'peek', label: 'Intip Kartu', short: '👁️<br>Intip', bg: '#f57c00' },
  { key: 'foto', label: 'Foto Bidadari', short: '🤩<br>Jackpot', bg: '#d81b60' }
];

// Ganti dengan nama file foto yang diupload (mis. 'bidadari.jpg') atau link URL gambar langsung
const TROLL_IMG = 'bidadari.jpg';

let spinTimer = null, spinAnimTimer = null, spinBusy = false, spinPrompted = false;

function removeSpinOverlay() {
  clearTimeout(spinAnimTimer);
  spinBusy = false;
  const el = document.getElementById('spin-overlay');
  if (el) el.remove();
}

function sendSpinTo(i, obj) {
  if (i === 0) {
    if (obj.t === 'spinGo') startSpinAnim(obj.idx);
    if (obj.t === 'peekRes') showPeekPopup(obj.name, obj.cards);
  } else if (P[i] && P[i].conn && P[i].conn.open) {
    P[i].conn.send(obj);
  }
}

function applySpinReward(i, key) {
  const p = P[i];
  if (!p) return;
  const cols = ['r', 't', 'm', 'u'];
  const rc = cols[Math.random() * 4 | 0];
  const cardMap = {
    '+2': { c: rc, v: '+2' },
    '+4': { c: 'w', v: '+4' },
    'wild': { c: 'w', v: '✦' },
    'skip': { c: rc, v: '⊘' },
    'rev': { c: rc, v: '⇄' }
  };
  if (cardMap[key]) {
    p.hand.push({ id: G.nextId++, ...cardMap[key] });
    p.said = false;
    if (G.vuln === i) G.vuln = null;
    G.msg = p.name + ' dapat ' + cardMap[key].v + ' dari Spin!';
    sync();
  } else if (key === 'foto') {
    G.msg = p.name + ' kena ZONK: Foto Bidadari! 😭';
    sync();
  }
}

function openSpinModal(force = false) {
  if (!V || !V.started || V.win !== null || (!force && !V.canSpin) || document.getElementById('spin-overlay')) return;
  const seg = 360 / SPIN_ITEMS.length;
  const stops = SPIN_ITEMS.map((it, k) => `${it.bg} ${(k * seg).toFixed(2)}deg ${((k + 1) * seg).toFixed(2)}deg`).join(',');
  const labels = SPIN_ITEMS.map((it, k) =>
    `<div class="spin-lbl" style="--ang:${((k + 0.5) * seg).toFixed(2)}deg">${it.short}</div>`
  ).join('');

  const ov = document.createElement('div');
  ov.id = 'spin-overlay';
  ov.className = 'spin-overlay';
  ov.innerHTML = `
    <div class="spin-box">
      <div class="spin-title">🎰 SPIN BONUS (1x)</div>
      <div class="spin-wheel-wrap">
        <div class="spin-pointer">▼</div>
        <div class="spin-wheel" id="spin-wheel" style="background:conic-gradient(${stops})">${labels}</div>
        <div class="spin-hub">ANU</div>
      </div>
      <div class="spin-info" id="spin-info">Sekali per game! Tekan tombol buat muter.</div>
      <div class="spin-actions" id="spin-actions">
        <button class="btn" onclick="this.disabled=true;send({t:'spin'})">PUTAR SEKARANG!</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

function startSpinAnim(idx) {
  if (spinBusy) return;
  spinBusy = true;
  if (!document.getElementById('spin-overlay')) openSpinModal(true);
  const wheel = document.getElementById('spin-wheel');
  const info = document.getElementById('spin-info');
  const actions = document.getElementById('spin-actions');
  if (!wheel) { spinBusy = false; return; }
  actions.innerHTML = '<button class="btn" disabled>Sedang berputar…</button>';
  info.textContent = 'Semoga hoki…';

  const seg = 360 / SPIN_ITEMS.length;
  const target = 360 * 5 + (360 - (idx + 0.5) * seg);
  void wheel.offsetWidth;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      wheel.style.transform = `rotate(${target.toFixed(2)}deg)`;
    });
  });

  spinAnimTimer = setTimeout(() => {
    const item = SPIN_ITEMS[idx];
    spinBusy = false;
    if (item.key === 'peek') {
      beep(660, 880, 1100);
      showPeekPicker();
    } else if (item.key === 'foto') {
      send({ t: 'spinDone' });
      beep(240, 200, 160);
      showFotoTroll();
    } else {
      send({ t: 'spinDone' });
      beep(523, 659, 784);
      info.innerHTML = `Kamu dapat: <b>${esc(item.label)}</b>!`;
      actions.innerHTML = '<button class="btn" onclick="removeSpinOverlay()">Ambil &amp; Tutup</button>';
    }
  }, 4200);
}

function showPeekPicker() {
  const info = document.getElementById('spin-info');
  const actions = document.getElementById('spin-actions');
  if (!info || !actions || !V) return;
  info.textContent = 'Pilih pemain yang mau diintip kartunya:';
  const myTeam = V.players[V.you] ? V.players[V.you].team : null;
  const btns = V.players
    .map((p, idx) => {
      if (idx === V.you) return '';
      if (V.mode === 'team' && p.team === myTeam) return '';
      return `<button class="btn sec sm" onclick="send({t:'peek',target:${idx}})">${esc(p.name)} (${p.n})</button>`;
    })
    .join('');
  actions.innerHTML = btns
    ? `<div class="peek-btns">${btns}</div>`
    : '<button class="btn" onclick="removeSpinOverlay()">Tutup</button>';
}

function showPeekPopup(name, cards) {
  const ov = document.getElementById('spin-overlay') || (() => {
    const d = document.createElement('div');
    d.id = 'spin-overlay';
    d.className = 'spin-overlay';
    document.body.appendChild(d);
    return d;
  })();
  const cardsHtml = cards.map(c => `<div class="peek-card">${cardSvg(c)}</div>`).join('');
  ov.innerHTML = `
    <div class="spin-box">
      <div class="spin-title">👁️ Kartu ${esc(name)}</div>
      <div class="peek-grid">${cardsHtml || '<p>Kartu habis!</p>'}</div>
      <div class="spin-actions">
        <button class="btn" onclick="removeSpinOverlay()">Tutup</button>
      </div>
    </div>`;
}

function showFotoTroll() {
  const ov = document.getElementById('spin-overlay') || (() => {
    const d = document.createElement('div');
    d.id = 'spin-overlay';
    d.className = 'spin-overlay';
    document.body.appendChild(d);
    return d;
  })();
  ov.innerHTML = `
    <div class="spin-box troll-box">
      <div class="spin-title">😇 SELAMAT! KAMU DAPAT...</div>
      <div class="troll-frame">
        <img src="${TROLL_IMG}" alt="Foto Bidadari" class="troll-img"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
        <div class="troll-placeholder">Slot Foto Bidadari<br><small>Upload <b>${esc(TROLL_IMG)}</b> atau ganti nilai TROLL_IMG</small></div>
      </div>
      <div class="spin-info">Wkwk kena trap! Tidak dapat kartu bonus 😭</div>
      <div class="spin-actions">
        <button class="btn red" onclick="removeSpinOverlay()">Tutup</button>
      </div>
    </div>`;
}

/* === POPUP ZOOM KARTU REKAN SATU TIM (LIVE UPDATE) === */
function removeAllyOverlay() {
  allyOpen = false;
  const el = document.getElementById('ally-overlay');
  if (el) el.remove();
}

function openAllyModal() {
  if (!V || !V.started || V.win !== null || V.mode !== 'team') return;
  allyOpen = true;
  syncAllyOverlay();
}

function syncAllyOverlay() {
  if (!allyOpen || !V || !V.started || V.win !== null || V.mode !== 'team') {
    removeAllyOverlay();
    return;
  }
  const me = V.players[V.you];
  const ally = me ? V.players.find((p, idx) => idx !== V.you && p.team === me.team) : null;
  if (!ally || !Array.isArray(ally.cards)) {
    removeAllyOverlay();
    return;
  }
  let ov = document.getElementById('ally-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'ally-overlay';
    ov.className = 'spin-overlay ally-overlay';
    ov.onclick = e => { if (e.target === ov) removeAllyOverlay(); };
    document.body.appendChild(ov);
  }
  const cardsHtml = ally.cards.map(c => `<div class="peek-card">${cardSvg(c)}</div>`).join('');
  ov.innerHTML = `
    <div class="spin-box ally-box">
      <div class="spin-title">Kartu ${esc(ally.name)} (${ally.cards.length})</div>
      <div class="spin-info">Team</div>
      <div class="peek-grid">${cardsHtml || '<p>Kartu habis!</p>'}</div>
      <div class="spin-actions">
        <button class="btn" onclick="removeAllyOverlay()">Tutup</button>
      </div>
    </div>`;
}

splash();
