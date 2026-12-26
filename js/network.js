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
let botTimer = null, catchTimer = null, connTimer = null, entering = false, initRoomUsed = false;
let savedName = '';
try { savedName = (localStorage.getItem('anu_name') || '').slice(0, 12); } catch (e) { }
let gameMode = 'solo', allyOpen = false;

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
  if (typeof resetSkillHost === 'function') resetSkillHost();
  if (typeof resetBombHost === 'function') resetBombHost();
  if (typeof resetSkillState === 'function') resetSkillState();
  if (mq) {
    try { mq.end(true); } catch (e) { }
  }
  mq = null;
  conn = null;
  isHost = false;
  gameMode = 'solo';
  V = null;
 toJoin ? openJoin(msg) : (savedName ? openMode(msg) : home(msg));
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
  gameMode = (mode === 'team' || mode === 'chaos') ? mode : 'solo';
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
    if (d.t === 'skillFx') { if (typeof playSkillFx === 'function') playSkillFx(d); return; }
    if (d.t === 'zapPick') { if (typeof openZapPicker === 'function') openZapPicker(d); return; }
    if (d.t === 'zapInfo') { if (typeof showSkillToast === 'function') showSkillToast(d.msg); return; }
    clearTimeout(connTimer);
    V = d;
    render();
  }, () => conn.send({ t: 'join', name: savedName }));
  clearTimeout(connTimer);
  connTimer = setTimeout(() => {
    if (!V) fail('Room ga ketemu. Cek kodenya dan pastikan host masih buka game.', true);
  }, 12000);
}
