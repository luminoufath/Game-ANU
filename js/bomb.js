/* === SUB-MODE CHAOS: BOM (OPER BOM & PUSING 5 DETIK) === */
const BOMB_FUSE_MS = 20000;      // Fuse meledak fix 30 detik
const BOMB_STUN_MS = 5000;       // Efek pusing/stun 5 detik
const BOMB_PENALTY_CARDS = 4;    // +3 kartu angka biasa (0-9)
const BOMB_INT_MIN = 10;         // Minimal jeda bom muncul (detik)
const BOMB_INT_MAX = 180;        // Maksimal jeda bom muncul (detik)
const BOMB_INT_STEP = 10;        // Kelipatan tombol - / + (detik)

let chaosSub = 'skill';          // 'skill' | 'bomb'
let bombIntervalSec = 60;        // Default jeda bom muncul: 60 detik
let bombTimer = null;
let bombSkipTimer = null;
let bombClientTick = null;
let bombLastTickSec = -1;
let bombLastPassSeq = 0;
let bombLastExplodeSeq = null;
let bombAudioCtx = null;

let bombClient = {
  active: false,
  fuseEndAt: 0,
  nextAt: 0,
  holder: -1,
  stunnedUntil: []
};

function isChaosBomb() {
  return typeof gameMode !== 'undefined' && gameMode === 'chaos' && chaosSub === 'bomb';
}

function isChaosSkill() {
  return typeof gameMode !== 'undefined' && gameMode === 'chaos' && chaosSub !== 'bomb';
}

const getBombIntervalMs = () => bombIntervalSec * 1000;

/* === AUDIO SFX (WEB AUDIO API) === */
function playBombSfx(kind, urgentLevel) {
  try {
    if (typeof muted !== 'undefined' && muted) return;
    if (typeof sfxMuted !== 'undefined' && sfxMuted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!bombAudioCtx) bombAudioCtx = new AC();
    if (bombAudioCtx.state === 'suspended') bombAudioCtx.resume();
    const ctx = bombAudioCtx;
    const now = ctx.currentTime;

    if (kind === 'tick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(urgentLevel ? 1180 : 880, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (kind === 'pass') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'boom') {
      // Sub-bass boom
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.54);

      // Ledakan noise
      const len = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const nGain = ctx.createGain();
      src.buffer = buf;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + 0.42);
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
    }
  } catch (_) {}
}

/* === POP-UP PILIH SUB-MODE CHAOS === */
let chaosSubEscBound = false;

function closeChaosSubPicker() {
  const el = document.getElementById('chaos-sub-overlay');
  if (el) el.remove();
}

function pickChaosSub(sub) {
  chaosSub = sub === 'bomb' ? 'bomb' : 'skill';
  closeChaosSubPicker();
  create('chaos');
}

function openChaosSubPicker() {
  closeChaosSubPicker();
  if (!chaosSubEscBound) {
    chaosSubEscBound = true;
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeChaosSubPicker();
    });
  }
  const ov = document.createElement('div');
  ov.id = 'chaos-sub-overlay';
  ov.className = 'spin-overlay';
  ov.onclick = e => { if (e.target === ov) closeChaosSubPicker(); };
  ov.innerHTML = `
    <div class="spin-box chaos-sub-box">
      <div class="spin-title">⚡ Pilih Mode CHAOS</div>
      <div class="chaos-sub-grid">
        <button type="button" class="chaos-sub-card skill" onclick="pickChaosSub('skill')">
          <span class="cs-ico">⚡</span>
          <span class="cs-name">Skill</span>
          <span class="cs-desc">Es • Petir • Tornado</span>
        </button>
        <button type="button" class="chaos-sub-card bomb" onclick="pickChaosSub('bomb')">
          <span class="cs-ico">💣</span>
          <span class="cs-name">Bom</span>
          <span class="cs-desc">Oper 30d • Pusing 5d</span>
        </button>
        <button type="button" class="chaos-sub-card roulette" disabled aria-disabled="true">
          <span class="cs-badge-soon">Segera</span>
          <span class="cs-ico">🎯</span>
          <span class="cs-name">Roulette</span>
          <span class="cs-desc">Mode Berikutnya</span>
        </button>
      </div>
      <div class="spin-actions">
        <button type="button" class="btn red sm" onclick="closeChaosSubPicker()">Batal</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

/* === PENGATURAN LOBBY BOM === */
function setBombInterval(sec) {
  if (!isHost || G || !isChaosBomb()) return;
  const n = Math.round(Number(sec));
  if (!Number.isFinite(n)) return;
  bombIntervalSec = Math.max(BOMB_INT_MIN, Math.min(BOMB_INT_MAX, n));
  sync();
}

function chaosLobbyBombHtml(s) {
  const sec = s.bombIntervalSec || bombIntervalSec || 60;
  if (isHost) {
    return `
    <div class="chaos-drop-setting is-bomb">
      <span class="cds-label">💣 Bom muncul tiap</span>
      <div class="cds-ctrl">
        <button type="button" class="cds-btn bomb" onclick="setBombInterval(${sec - BOMB_INT_STEP})" ${sec <= BOMB_INT_MIN ? 'disabled' : ''}>−</button>
        <span class="cds-val">${sec} detik</span>
        <button type="button" class="cds-btn bomb" onclick="setBombInterval(${sec + BOMB_INT_STEP})" ${sec >= BOMB_INT_MAX ? 'disabled' : ''}>+</button>
      </div>
    </div>`;
  }
  return `
  <div class="chaos-drop-setting is-bomb is-guest">
    <span class="cds-label">💣 Bom muncul tiap <b>${sec} detik</b></span>
  </div>`;
}

/* === LOGIKA HOST: BOM, OPER, MELEDAK & STUN === */
function resetBombHost() {
  if (bombTimer) { clearTimeout(bombTimer); bombTimer = null; }
  if (bombSkipTimer) { clearTimeout(bombSkipTimer); bombSkipTimer = null; }
  if (bombClientTick) { clearInterval(bombClientTick); bombClientTick = null; }
  bombLastTickSec = -1;
  bombLastPassSeq = 0;
  bombLastExplodeSeq = 0;
  bombClient = { active: false, fuseEndAt: 0, nextAt: 0, holder: -1, stunnedUntil: [] };
  clearBombVisuals();
}

function isPlayerDizzy(idx) {
  if (!G || !isChaosBomb() || !Array.isArray(G.bombStunList)) return false;
  return (G.bombStunList[idx] || 0) > Date.now();
}

function isClientDizzy(idx) {
  return (bombClient.stunnedUntil[idx] || 0) > Date.now();
}

function initBombGame() {
  resetBombHost();
  if (!isHost || !G || !isChaosBomb()) return;
  G.bombActive = false;
  G.bombHolder = -1;
  G.bombFuseEndAt = 0;
  G.bombNextAt = Date.now() + getBombIntervalMs();
  G.bombStunList = P.map(() => 0);
  G.bombPassSeq = 0;
  G.bombExplodeSeq = 0;
  G.bombLastVictimName = '';
  scheduleBombLoop();
}

function scheduleBombLoop() {
  if (bombTimer) { clearTimeout(bombTimer); bombTimer = null; }
  if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
  const now = Date.now();
  if (G.bombActive) {
    const rem = (G.bombFuseEndAt || now) - now;
    if (rem <= 0) {
      explodeBomb();
      return;
    }
    bombTimer = setTimeout(() => {
      if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
      explodeBomb();
    }, Math.max(25, rem));
  } else {
    const rem = (G.bombNextAt || now) - now;
    if (rem <= 0) {
      spawnBomb();
      return;
    }
    bombTimer = setTimeout(() => {
      if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
      spawnBomb();
    }, Math.max(25, rem));
  }
}

function spawnBomb() {
  if (!isHost || !G || G.win !== null || !isChaosBomb() || !P.length) return;
  const holder = (typeof G.turn === 'number' && G.turn >= 0 && G.turn < P.length) ? G.turn : 0;
  G.bombActive = true;
  G.bombHolder = holder;
  G.bombFuseEndAt = Date.now() + BOMB_FUSE_MS;
  G.bombNextAt = 0;
  G.bombPassSeq = (G.bombPassSeq || 0) + 1;
  G.msg = `💣 BOM muncul di ${P[holder].name}! Buang kartu untuk mengoper!`;
  scheduleBombLoop();
  sync();
}

function givePlainNumberCards(playerIdx, count) {
  if (!G || !P[playerIdx] || !Array.isArray(P[playerIdx].hand)) return;

  // Kumpulkan warna asli yang dipakai deck (kecuali wild 'w') + id terbesar biar unik
  const colorSet = new Set();
  let maxId = 0;
  const scanCard = c => {
    if (!c) return;
    if (typeof c.id === 'number' && c.id > maxId) maxId = c.id;
    if (c.c && c.c !== 'w') colorSet.add(c.c);
  };
  if (Array.isArray(G.deck)) G.deck.forEach(scanCard);
  if (Array.isArray(G.pile)) G.pile.forEach(scanCard);
  P.forEach(pl => { if (Array.isArray(pl.hand)) pl.hand.forEach(scanCard); });

  const colors = colorSet.size ? Array.from(colorSet) : ['r', 't', 'm', 'u'];
  const given = [];

  // Prioritas 1: ambil kartu angka 0-9 langsung dari G.deck
  if (Array.isArray(G.deck)) {
    for (let k = G.deck.length - 1; k >= 0 && given.length < count; k--) {
      const c = G.deck[k];
      if (c && c.c !== 'w' && /^[0-9]$/.test(String(c.v))) {
        given.push(G.deck.splice(k, 1)[0]);
      }
    }
  }

  // Prioritas 2: jika G.deck kehabisan angka biasa, buat kartu angka murni 0-9
 while (given.length < count) {
  const newId = typeof G.nextId === 'number' ? G.nextId++ : ++maxId;
  given.push({
    id: newId,
    c: colors[Math.floor(Math.random() * colors.length)],
    v: String(Math.floor(Math.random() * 10))
  });
}

  P[playerIdx].hand.push(...given);

  // Reset status ANU! bila sebelumnya tinggal 1 kartu
  if (typeof G.vuln !== 'undefined' && G.vuln === playerIdx) G.vuln = null;
  if (P[playerIdx].said) P[playerIdx].said = false;
  if (P[playerIdx].anu) P[playerIdx].anu = false;
}

function explodeBomb() {
  if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
  const victim = (typeof G.turn === 'number' && G.turn >= 0 && G.turn < P.length) ? G.turn : G.bombHolder;
  G.bombActive = false;
  G.bombHolder = -1;
  G.bombFuseEndAt = 0;

  if (victim >= 0 && victim < P.length) {
    givePlainNumberCards(victim, BOMB_PENALTY_CARDS);
    if (!Array.isArray(G.bombStunList)) G.bombStunList = P.map(() => 0);
    G.bombStunList[victim] = Date.now() + BOMB_STUN_MS;
    G.bombExplodeSeq = (G.bombExplodeSeq || 0) + 1;
    G.bombLastVictimIdx = victim;
    G.bombLastVictimName = P[victim].name;
    G.msg = `💥 BOOM! ${P[victim].name} +${BOMB_PENALTY_CARDS} kartu angka & pusing 5d!`;
  }

  G.bombNextAt = Date.now() + getBombIntervalMs();
  scheduleBombLoop();
  if (victim >= 0 && G.turn === victim) scheduleDizzySkip();
  sync();
}

function passBombOnPlay(prevPlayerIdx) {
  if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
  if (!G.bombActive) return;
  const next = (typeof G.turn === 'number' && G.turn >= 0 && G.turn < P.length) ? G.turn : prevPlayerIdx;
  if (next === prevPlayerIdx) return;
  G.bombHolder = next;
  G.bombPassSeq = (G.bombPassSeq || 0) + 1;
  G.msg = `💣 Bom dioper ke ${P[next].name}!`;
}

function scheduleDizzySkip() {
  if (bombSkipTimer) clearTimeout(bombSkipTimer);
  if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
  if (!isPlayerDizzy(G.turn)) return;
  const victim = G.turn;
  bombSkipTimer = setTimeout(() => {
    bombSkipTimer = null;
    if (!isHost || !G || G.win !== null || !isChaosBomb()) return;
    if (G.turn !== victim || !isPlayerDizzy(victim)) return;
    const n = P.length;
    G.turn = (G.turn + (G.dir || 1) + n) % n;
    G.msg = `💫 ${P[victim].name} masih pusing, giliran dilewati!`;
    if (isPlayerDizzy(G.turn)) scheduleDizzySkip();
    else if (typeof scheduleBot === 'function') scheduleBot();
    sync();
  }, 850);
}

function getBombView() {
  if (!G || !isChaosBomb()) return null;
  const now = Date.now();
  const activeHolder = (typeof G.turn === 'number' && G.turn >= 0 && G.turn < P.length) ? G.turn : -1;
  return {
    active: !!G.bombActive,
    holder: G.bombActive ? activeHolder : -1,
    fuseMs: G.bombActive ? Math.max(0, (G.bombFuseEndAt || 0) - now) : 0,
    nextMs: !G.bombActive ? Math.max(0, (G.bombNextAt || 0) - now) : 0,
    stunList: Array.isArray(G.bombStunList)
      ? G.bombStunList.map(t => Math.max(0, (t || 0) - now))
      : [],
    passSeq: G.bombPassSeq || 0,
    explodeSeq: G.bombExplodeSeq || 0,
    lastVictimIdx: typeof G.bombLastVictimIdx === 'number' ? G.bombLastVictimIdx : -1,
    lastVictimName: G.bombLastVictimName || ''
  };
}

/* === UI CLIENT: TIMER TENGAH TIPIS, BADGE BOM & EFEK PUSING === */
function formatBombClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function bombHudHtml(s) {
  if (!s || s.mode !== 'chaos' || s.chaosSub !== 'bomb' || !s.started || s.win !== null) return '';
  return `
  <div class="bomb-hud-bar is-cooldown" id="bomb-hud-bar">
    <div class="bhb-top">
      <span class="bhb-ico">💣</span>
      <span class="bhb-txt" id="bhb-txt">--:--</span>
    </div>
    <div class="bhb-fuse"><div class="bhb-fill" id="bhb-fill" style="width:0%"></div></div>
  </div>`;
}

function syncBombUi(s) {
  if (!s || s.mode !== 'chaos' || s.chaosSub !== 'bomb' || !s.started || s.win !== null || !s.bomb) {
    if (bombClientTick) { clearInterval(bombClientTick); bombClientTick = null; }
    clearBombVisuals();
    return;
  }
  const b = s.bomb;
  const now = Date.now();
  bombClient.active = !!b.active;
  bombClient.holder = typeof b.holder === 'number' ? b.holder : -1;
  bombClient.fuseEndAt = b.active ? now + (b.fuseMs || 0) : 0;
  bombClient.nextAt = !b.active ? now + (b.nextMs || 0) : 0;
  bombClient.stunnedUntil = Array.isArray(b.stunList)
    ? b.stunList.map(ms => (ms > 0 ? now + ms : 0))
    : [];

  if (b.passSeq && b.passSeq !== bombLastPassSeq) {
    const firstLoad = bombLastPassSeq === 0;
    bombLastPassSeq = b.passSeq;
    if (!firstLoad) playBombSfx('pass');
  }
  if (typeof b.explodeSeq === 'number') {
  if (bombLastExplodeSeq === null) {
    bombLastExplodeSeq = b.explodeSeq;
  } else if (b.explodeSeq > bombLastExplodeSeq) {
    bombLastExplodeSeq = b.explodeSeq;
    triggerBombExplosionFx(b.lastVictimName);
  }
}

  updateBombBar();
  ensureBombTick();
}

function ensureBombTick() {
  if (bombClientTick) return;
  bombClientTick = setInterval(() => {
    if (!V || V.mode !== 'chaos' || V.chaosSub !== 'bomb' || !V.started || V.win !== null) {
      clearInterval(bombClientTick);
      bombClientTick = null;
      clearBombVisuals();
      return;
    }
    updateBombBar();
  }, 150);
}

function clearBombVisuals() {
  document.querySelectorAll('.avatar-card.has-bomb, .avatar-card.is-dizzy').forEach(el => {
    el.classList.remove('has-bomb', 'is-dizzy', 'bomb-urgent');
  });
  document.querySelectorAll('.bomb-av-badge, .dizzy-overlay').forEach(el => el.remove());
}

function updateBombBar() {
  const now = Date.now();
  const bar = document.getElementById('bomb-hud-bar');
  const txt = document.getElementById('bhb-txt');
  const fill = document.getElementById('bhb-fill');
  const curHolder = (V && typeof V.turn === 'number') ? V.turn : bombClient.holder;
  let urgent = false;

  if (bar && txt && fill) {
    if (bombClient.active) {
      const rem = Math.max(0, bombClient.fuseEndAt - now);
      const sec = Math.ceil(rem / 1000);
      const pct = Math.max(0, Math.min(100, (rem / BOMB_FUSE_MS) * 100));
      urgent = sec <= 5 && sec > 0;
      const p = V && V.players && V.players[curHolder];
      const name = curHolder === (V && V.you) ? 'KAMU' : (p ? p.name : '?');

      bar.classList.remove('is-cooldown');
      bar.classList.toggle('is-urgent', urgent);
      txt.textContent = `${sec}d • ${name}`;
      fill.style.width = `${pct}%`;

      if (urgent && sec !== bombLastTickSec) {
        bombLastTickSec = sec;
        playBombSfx('tick', sec <= 2);
      } else if (!urgent) {
        bombLastTickSec = -1;
      }
    } else {
      const rem = Math.max(0, bombClient.nextAt - now);
      bombLastTickSec = -1;
      bar.classList.add('is-cooldown');
      bar.classList.remove('is-urgent');
      txt.textContent = formatBombClock(rem);
      fill.style.width = '0%';
    }
  }

  // Hapus badge bom kecil lama, cukup sinkronkan getar urgent & efek pusing
  if (V && Array.isArray(V.players)) {
    V.players.forEach((_, idx) => {
      const av = document.querySelector(`.avatar-card[data-seat="${idx}"]`);
      if (!av) return;

      av.classList.remove('has-bomb');
      const oldBadge = av.querySelector('.bomb-av-badge');
      if (oldBadge) oldBadge.remove();

      const hasBomb = bombClient.active && curHolder === idx;
      av.classList.toggle('bomb-urgent', hasBomb && urgent);

      const dRem = (bombClient.stunnedUntil[idx] || 0) - now;
      const dizzy = dRem > 0;
      av.classList.toggle('is-dizzy', dizzy);
      let dOv = av.querySelector('.dizzy-overlay');
      if (dizzy) {
        const dSec = Math.ceil(dRem / 1000);
        if (!dOv) {
          dOv = document.createElement('div');
          dOv.className = 'dizzy-overlay';
          dOv.innerHTML = `<span class="dizzy-stars">💫</span><b class="dizzy-sec">${dSec}d</b>`;
          av.appendChild(dOv);
        } else {
          const secEl = dOv.querySelector('.dizzy-sec');
          if (secEl) secEl.textContent = `${dSec}d`;
        }
      } else if (dOv) {
        dOv.remove();
      }
    });
  }
}

function triggerBombExplosionFx(victimName) {
  playBombSfx('boom');
  document.body.classList.remove('bomb-shake');
  void document.body.offsetWidth;
  document.body.classList.add('bomb-shake');
  setTimeout(() => document.body.classList.remove('bomb-shake'), 550);

  const old = document.getElementById('bomb-boom-banner');
  if (old) old.remove();
  const el = document.createElement('div');
  el.id = 'bomb-boom-banner';
  el.className = 'bomb-boom-banner';
  const safeName = typeof esc === 'function' ? esc(victimName || 'Pemain') : (victimName || 'Pemain');
  el.innerHTML = `💥 BOOM! <b>${safeName}</b>`;
  document.body.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 2300);
}