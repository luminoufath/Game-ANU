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

/* 2. LAYAR AWAL: HANYA NAMA + TOMBOL MASUK */
function home(msg = '') {
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <div class="sub">Game Kartu Judi (tapi boong)</div>
    ${msg ? `<p class="lobby-error">${esc(msg)}</p>` : ''}
    <input id="name" maxlength="12" placeholder="Nama kamu" value="${esc(savedName)}" onkeydown="if(event.key==='Enter')enterHub()">
    <button class="btn full" onclick="enterHub()">Masuk</button>
  `);
}

function enterHub() {
  const name = myName();
  if (!name) return;
  try { localStorage.setItem('anu_name', name); } catch (e) { }
  if (initRoom && !initRoomUsed) {
    initRoomUsed = true;
    return openJoin();
  }
  openMode();
}

const PP_MENU = 'assets/pp0.jpeg';

function menuAvatarHtml() {
  return `<img class="pp-img" src="${PP_MENU}" alt="" draggable="false">`;
}

/* FOTO PROFIL KOSONG GAYA WHATSAPP (INLINE SVG) */
/* 5 FOTO PROFIL TETAP (TIDAK BISA DIUBAH DI GAME) */
const PP_PHOTOS = [
  'assets/pp1.jpeg',
  'assets/pp2.jpeg',
  'assets/pp3.jpeg',
  'assets/pp4.jpeg',
  'assets/pp5.jpeg'
];

function blankAvatarSvg(idx = 0) {
  const safeIdx = Math.abs(Number(idx) || 0) % PP_PHOTOS.length;
  return `<img class="pp-img" src="${PP_PHOTOS[safeIdx]}" alt="" draggable="false">`;
}

/* 2B. LAYAR HUB: PROFIL ATAS + 2 KARTU MODE (SOLO & TEAM) + GABUNG ROOM */
/* 2B. LAYAR HUB: PROFIL ATAS + 3 KARTU (SOLO, TEAM, GABUNG) */
function openMode(msg = '') {
  if (!savedName) return home(msg);
  removeProfileModal();
  const soloFan = [
    { c: 'r', v: '+2' },
    { c: 'm', v: '7' },
    { c: 'u', v: '⊘' }
  ].map((card, i) => `<div class="hc-mini hc-m${i + 1}">${cardSvg(card)}</div>`).join('');

  const teamFan = [
    { c: 't', v: '⇄' },
    { c: 'w', v: '✦' },
    { c: 'r', v: '+4' }
  ].map((card, i) => `<div class="hc-mini hc-m${i + 1}">${cardSvg(card)}</div>`).join('');

  const joinFan = [
    { c: 'm', v: '+2' },
    { c: 'u', v: '⇄' },
    { c: 't', v: '7' }
  ].map((card, i) => `<div class="hc-mini hc-m${i + 1}">${cardSvg(card)}</div>`).join('');

  const chaosFan = [
    { c: 't', v: '⊘' },
    { c: 'w', v: '+4' },
    { c: 'm', v: '⇄' }
  ].map((card, i) => `<div class="hc-mini hc-m${i + 1}">${cardSvg(card)}</div>`).join('');

  $('#app').innerHTML = `
  <div class="hub-screen">
    <header class="hub-topbar">
      <button class="hub-profile" type="button" onclick="openProfileModal()" title="Ubah nama">
       <span class="hub-avatar">${menuAvatarHtml()}</span>
        <span class="hub-profile-txt">
          <span class="hub-profile-name">${esc(savedName)}</span>
          <span class="hub-profile-sub">Ketuk untuk ubah</span>
        </span>
      </button>
      <div class="hub-brand">ANU!</div>
    </header>

    <main class="hub-center">
      ${msg ? `<p class="hub-error">${esc(msg)}</p>` : ''}
      <div class="hub-head-row">
      <div class="hub-heading">Pilih Mode Permainan</div>
      <button type="button" class="hub-help-btn" onclick="openModeInfo()" aria-label="Info mode permainan" title="Info Mode">?</button>
     </div>
      <div class="hub-cards">
        <button class="hub-card solo" type="button" onclick="create('solo')">
          <div class="hub-card-inner">
            <div class="hub-card-oval"></div>
            <div class="hub-card-art">${soloFan}</div>
            <div class="hub-card-title">SOLO</div>
            <div class="hub-card-pill">1–5 Pemain</div>
          </div>
        </button>

        <button class="hub-card team" type="button" onclick="create('team')">
          <div class="hub-card-inner">
            <div class="hub-card-oval"></div>
            <div class="hub-card-art">${teamFan}</div>
            <div class="hub-card-title">TEAM</div>
            <div class="hub-card-pill">2 vs 2</div>
          </div>
        </button>

        <button class="hub-card chaos" type="button" onclick="typeof openChaosSubPicker==='function'?openChaosSubPicker():create('chaos')">
       <div class="hub-card-inner">
         <div class="hub-card-oval"></div>
         <div class="hub-card-art">${chaosFan}</div>
         <div class="hub-card-title">CHAOS</div>
         <div class="hub-card-pill">1–5 • Skill</div>
       </div>
     </button>

        <button class="hub-card join" type="button" onclick="openJoin()">
          <div class="hub-card-inner">
            <div class="hub-card-oval"></div>
            <div class="hub-card-art">${joinFan}</div>
            <div class="hub-card-title">JOIN</div>
            <div class="hub-card-pill">Kode Room</div>
          </div>
        </button>
      </div>
    </main>

    <footer class="hub-bottom">
      <span class="hub-hint">Silahkan Buat Room atau Join</span>
    </footer>
  </div>`;
}

function openModeClick() {
  enterHub();
}

function openProfileModal() {
  removeProfileModal();
  clearDrawAnim();
  clearPlayAnim();
  prevTopId = null;
  prevCounts = null;
  prevTurn = null;
  pendingPlay = null;
  const d = document.createElement('div');
  d.id = 'profile-overlay';
  d.className = 'spin-overlay';
  d.onclick = e => { if (e.target === d) removeProfileModal(); };
  d.innerHTML = `
    <div class="spin-box profile-box">
      <div class="spin-title">Profil Kamu</div>
      <div class="profile-preview-av">${menuAvatarHtml()}</div>
      <input id="profile-name-input" class="profile-input" maxlength="12" placeholder="Nama kamu" value="${esc(savedName)}" onkeydown="if(event.key==='Enter')saveProfileName()">
      <div class="menu-btns">
        <button class="btn red sm" type="button" onclick="removeProfileModal()">Batal</button>
        <button class="btn sm" type="button" onclick="saveProfileName()">Simpan</button>
      </div>
      <button class="btn sec sm full" style="margin-top:8px" type="button" onclick="removeProfileModal();home()">Kembali ke Layar Awal</button>
    </div>`;
  document.body.appendChild(d);
  setTimeout(() => {
    const inp = $('#profile-name-input');
    if (inp) { inp.focus(); inp.select(); }
  }, 50);
}

function removeProfileModal() {
  const el = document.getElementById('profile-overlay');
  if (el) el.remove();
}

function saveProfileName() {
  const el = $('#profile-name-input');
  const n = (el ? el.value : '').trim().slice(0, 12);
  if (!n) return alert('Isi nama dulu');
  savedName = n;
  try { localStorage.setItem('anu_name', savedName); } catch (e) { }
  removeProfileModal();
  openMode();
}

/* 3. JOIN ROOM MENU (MUNCUL SAAT KLIK GABUNG) */
function openJoinClick() {
  enterHub();
}

function openJoin(msg = '') {
  if (!savedName) return home(msg);
  $('#app').innerHTML = lobbyWrap(`
    <div class="anu-emblem">ANU!</div>
    <div class="sub">Hai, ${esc(savedName)}! Masukkan kode room</div>
    ${msg ? `<p class="lobby-error">${esc(msg)}</p>` : ''}
    <input id="code" class="code-input" maxlength="5" placeholder="Kode room" value="${esc(code || initRoom)}" onkeydown="if(event.key==='Enter')join()">
    <div class="menu-btns">
      <button class="btn red" onclick="code='';openMode()">Kembali</button>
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
  removeProfileModal();
  if (typeof resetSkillHost === 'function') resetSkillHost();
  if (typeof resetBombHost === 'function') resetBombHost();
  if (typeof resetSkillState === 'function') resetSkillState();
  clearDrawAnim();
  clearPlayAnim();
  prevTopId = null;
  prevCounts = null;
  prevTurn = null;
  pendingPlay = null;
  prevHandIds = null;
  prevInGame = false;
  prevWinState = false;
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
  savedName ? openMode() : home();
}

function myName() {
  const el = $('#name');
  const n = (el ? el.value : savedName).trim().slice(0, 12);
  if (!n) {
    alert('Isi nama dulu');
    return '';
  }
  savedName = n;
  return n;
}

function wait(t) {
  $('#app').innerHTML = lobbyWrap(`
    <button class="lobby-back-ico" type="button" onclick="backToMenu()" title="Kembali ke Pilih Mode" aria-label="Kembali">←</button>
    <div class="anu-emblem">ANU!</div>
    <p style="margin:14px 0">${t}</p>
    <button class="btn sec" onclick="backToMenu()">Batal</button>
  `);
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
    const isChaos = s.mode === 'chaos';
    const maxP = isTeam ? 4 : 5;
    const botCount = s.players.filter(p => p.isBot).length;
    const canStart = isTeam
      ? (s.players.length === 4 && s.players.filter(p => p.team === 0).length === 2)
      : s.players.length >= 2;

    let lobbyListHtml = '';
    const plusSvg = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
   <line x1="12" y1="5" x2="12" y2="19"></line>
   <line x1="5" y1="12" x2="19" y2="12"></line>
 </svg>`;
    const emptySlotHtml = `<div class="solo-slot empty" aria-label="Slot kosong"><span class="solo-slot-plus" aria-hidden="true">${plusSvg}</span></div>`;
    const filledSlotHtml = (p, idx, opts = {}) => {
      const isMe = idx === s.you;
      const suffix = isMe ? (opts.meTxt || ' (you)') : '';
      const nameTxt = `${p.isBot ? '🤖 ' : ''}${esc(p.name)}${suffix}${p.off ? ' (putus)' : ''}`;
      const cls = `solo-slot filled${isMe ? ' is-me' : ''}${p.off ? ' is-off' : ''}${opts.extraCls ? ' ' + opts.extraCls : ''}`;
      const inner = `
     ${opts.swapBadge ? '<span class="slot-swap" aria-hidden="true">⇄</span>' : ''}
     <span class="solo-slot-av">${blankAvatarSvg(idx)}</span>
     <span class="solo-slot-name">${nameTxt}</span>`;
      if (opts.onclick) {
        return `<button type="button" class="${cls}" onclick="${opts.onclick}" title="${opts.title || ''}">${inner}</button>`;
      }
      return `<div class="${cls}">${inner}</div>`;
    };

    if (isTeam) {
      const colsHtml = [0, 1].map(tid => {
        const tm = TEAMS[tid];
        const members = s.players.map((p, i) => ({ ...p, i })).filter(p => p.team === tid);
        const slots = Array.from({ length: 2 }, (_, slotIdx) => {
          const p = members[slotIdx];
          if (!p) return emptySlotHtml;
          return filledSlotHtml(p, p.i, {
            meTxt: ' (kamu)',
            extraCls: 'team-slot',
            swapBadge: isHost,
            onclick: isHost ? `hostToggleTeam(${p.i})` : '',
            title: isHost ? 'Ketuk untuk pindah/tukar tim' : ''
          });
        }).join('');
        return `
     <div class="team-col ${tm.cls}">
       <div class="team-col-hdr">${tm.icon} ${tm.name} <span>(${members.length}/2)</span></div>
       <div class="team-slots">${slots}</div>
     </div>`;
      }).join('');
      const myTeam = s.players[s.you] ? s.players[s.you].team : 0;
      const otherFull = s.players.filter(p => p.team === 1 - myTeam).length >= 2;
      lobbyListHtml = `
   <div class="team-grid">${colsHtml}</div>
   ${isHost
          ? '<p class="team-hint">Ketuk pemain untuk pindah/tukar tim</p>'
          : `<div class="team-guest-act"><button class="btn sec sm" onclick="send({t:'switchTeam'})" ${otherFull ? 'disabled' : ''}>${otherFull ? TEAMS[1 - myTeam].name + ' Penuh' : 'Pindah ke ' + TEAMS[1 - myTeam].name}</button></div>`}`;
    } else {
      const visibleSlots = s.players.length > 4 ? 5 : 4;
      const slots = Array.from({ length: visibleSlots }, (_, i) => {
        const p = s.players[i];
        if (!p) return emptySlotHtml;
        return filledSlotHtml(p, i, {
          meTxt: ' (you)',
          extraCls: i === 4 ? 'slot-5' : ''
        });
      }).join('');
      lobbyListHtml = `
   <div class="solo-box">
     <div class="solo-box-hdr">👤 Pemain <span>(${s.players.length}/${maxP})</span></div>
     <div class="solo-slots">${slots}</div>
   </div>`;
    }

    $('#app').innerHTML = lobbyWrap(`
      <button class="lobby-back-ico" type="button" onclick="backToMenu()" title="Kembali ke Pilih Mode" aria-label="Kembali">
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 14L4 9l5-5"/>
          <path d="M20 20v-7a4 4 0 0 0-4-4H4"/>
        </svg>
      </button>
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
      ${s.mode === 'chaos' && typeof chaosLobbySettingHtml === 'function' ? chaosLobbySettingHtml(s) : ''}
      ${lobbyListHtml}
      ${isHost ? `
        <div class="bot-bar">
          <button class="btn sec sm" onclick="addBot()" ${s.players.length >= maxP ? 'disabled' : ''}>+ Bot</button>
          <button class="btn red sm" onclick="removeBot()" ${botCount === 0 ? 'disabled' : ''}>- Bot</button>
        </div>
        <button class="btn full" onclick="start()" ${canStart ? '' : 'disabled'}>${isTeam && !canStart ? `Butuh 4 Pemain (${s.players.length}/4)` : `Mulai Main (${s.players.length}/${maxP})`}</button>
      ` : '<p class="lobby-wait-msg">Menunggu host memulai game…</p>'}
    `, isTeam ? 'lobby-team' : 'lobby-solo');
    return;
  }

  const mine = s.turn === s.you;
  const me = s.players[s.you];
  const canDraw = mine && s.drawn === null && s.win === null;
  const noPlayable = !s.hand.some(c => c.ok);
  const mustDraw = canDraw && noPlayable;

  const isTeam = s.mode === 'team';
  const isChaos = s.mode === 'chaos';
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
      <div class="opp-seat ${posList[k]} ally ${p.off ? 'off' : ''}" data-pidx="${p.idx}">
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
   <div class="opp-seat ${posList[k]} ${p.off ? 'off' : ''}" data-pidx="${p.idx}">
      ${avatarHtml(p, p.idx, s.turn === p.idx && s.win === null, teamTag, extraCls)}
      <div class="opp-fan-box">
        <div class="opp-fan">${fan}</div>
        <div class="opp-fan-reflect">${fan}</div>
      </div>
    </div>`;
  }).join('');

  /* DETEKSI KARTU YANG BARU DIBUANG (KITA / LAWAN / BOT) */
  let justPlayed = null;
  if (s.win === null && s.top) {
    const curCounts = s.players.map(p => p.n);
    if (prevTopId === null || !prevCounts) {
      prevTopId = s.top.id;
      prevCounts = curCounts;
      prevTurn = s.turn;
    } else if (s.top.id !== prevTopId) {
      let actorIdx = null;
      let startRectOverride = null;
      if (pendingPlay && pendingPlay.id === s.top.id && (Date.now() - pendingPlay.ts) < 5000) {
        actorIdx = s.you;
        startRectOverride = pendingPlay.rect;
        pendingPlay = null;
      } else {
        if (prevTurn !== null && prevCounts[prevTurn] > curCounts[prevTurn]) {
          actorIdx = prevTurn;
        } else {
          const dropIdx = curCounts.findIndex((n, i) => prevCounts[i] > n);
          if (dropIdx !== -1) actorIdx = dropIdx;
          else if (prevTurn !== null) actorIdx = prevTurn;
        }
        if (actorIdx === s.you && pendingPlay && (Date.now() - pendingPlay.ts) < 5000) {
          startRectOverride = pendingPlay.rect;
          pendingPlay = null;
        }
      }
      justPlayed = {
        card: s.top,
        actorIdx,
        isUs: actorIdx === s.you,
        isAlly: isTeam && actorIdx !== null && actorIdx !== s.you && s.players[actorIdx] && s.players[actorIdx].team === me.team,
        startRectOverride,
        accentColor: theme.glow
      };
      playHideTopId = s.top.id;
      prevTopId = s.top.id;
      prevCounts = curCounts;
      prevTurn = s.turn;
    } else {
      prevCounts = curCounts;
      prevTurn = s.turn;
    }
  }

  const recent = s.recent || [s.top];
  const pileHtml = recent.map((c, idx) => {
    const isTop = idx === recent.length - 1;
    const rot = isTop ? -4 : ((c.id * 31) % 34) - 17;
    const ox = isTop ? 0 : ((c.id % 3) - 1) * 5;
    const hideCls = isTop && playHideTopId === c.id ? ' play-hidden' : '';
    return `<div class="pile-item${hideCls}" data-topid="${c.id}" style="transform:translateX(${ox}px) rotate(${rot}deg);z-index:${idx + 1}">${cardSvg(c)}</div>`;
  }).join('');

  /* DETEKSI KARTU BARU (UNTUK ANIMASI AMBIL / +2 / +4) */
  let justDrawn = [];
  if (s.win === null) {
    if (!prevInGame || prevWinState || !prevHandIds) {
      prevHandIds = new Set(s.hand.map(c => c.id));
      startFanAt = Date.now();
    } else {
      justDrawn = s.hand.filter(c => !prevHandIds.has(c.id));
      prevHandIds = new Set(s.hand.map(c => c.id));
      if (justDrawn.length) {
        justDrawn.slice(0, 6).forEach(c => drawHideIds.add(c.id));
      }
    }
    prevInGame = true;
    prevWinState = false;
  } else {
    prevWinState = true;
  }

  /* LARGE CURVED HAND FAN */
  const hLen = s.hand.length;
  const cardW = isCompact ? 62 : 78;
  const availW = Math.min(window.innerWidth - (isCompact ? 165 : 260), 820);
  const stepW = hLen > 1 ? Math.min(cardW - (isCompact ? 16 : 15), Math.max(16, (availW - cardW) / (hLen - 1))) : cardW;
  const ml = Math.round(stepW - cardW);

  const fanElapsed = startFanAt ? Date.now() - startFanAt : 9999;
  const isFanning = fanElapsed < 600 && s.win === null;

  const handHtml = s.hand.map((c, idx) => {
    const ang = hLen > 1 ? (idx - (hLen - 1) / 2) * Math.min(4.6, 32 / hLen) : 0;
    const norm = hLen > 1 ? (idx - (hLen - 1) / 2) / ((hLen - 1) / 2) : 0;
    const archY = norm * norm * (isCompact ? 9 : 13);
    const lift = c.ok && s.win === null ? -11 : 0;
    const fanStyle = isFanning
      ? `;--fan-x:${Math.round(-idx * stepW)}px;--fan-y:${Math.round(-(lift + archY))}px;--fan-rot:${(-ang).toFixed(2)}deg;--fan-delay:${-fanElapsed}ms`
      : '';
    const fanCls = isFanning ? ' fan-in' : '';
    return `<button class="hand-card${drawHideIds.has(c.id) ? ' draw-hidden' : ''}${fanCls}" data-cid="${c.id}" style="margin-left:${ml}px;transform:translateY(${lift + archY}px) rotate(${ang}deg)${fanStyle}" ${c.ok && s.win === null ? '' : 'disabled'} onclick="play(${c.id},'${c.c}')">${cardSvg(c)}</button>`;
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

    const medalSvg = (rank) => {
      const pal = {
        1: { r1: '#ef4444', r2: '#b91c1c', c1: '#fff176', c2: '#f59e0b', ring: '#b45309', star: '#fffbe6' },
        2: { r1: '#3b82f6', r2: '#1d4ed8', c1: '#f8fafc', c2: '#94a3b8', ring: '#475569', star: '#ffffff' },
        3: { r1: '#a855f7', r2: '#7e22ce', c1: '#fdba74', c2: '#b45309', ring: '#78350f', star: '#fff7ed' }
      }[rank] || { r1: '#64748b', r2: '#334155', c1: '#e2e8f0', c2: '#64748b', ring: '#334155', star: '#ffffff' };
      return `<svg class="pd-medal" viewBox="0 0 48 54" aria-hidden="true">
        <defs>
          <linearGradient id="mg-${rank}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pal.c1}"/>
            <stop offset="100%" stop-color="${pal.c2}"/>
          </linearGradient>
        </defs>
        <polygon points="10,2 21,2 25,20 17,21" fill="${pal.r1}"/>
        <polygon points="27,2 38,2 31,21 23,20" fill="${pal.r2}"/>
        <circle cx="24" cy="34" r="15.5" fill="url(#mg-${rank})" stroke="${pal.ring}" stroke-width="2.5"/>
        <circle cx="24" cy="34" r="11" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>
        <polygon points="24.0,26.8 25.9,31.4 30.8,31.8 27.0,35.0 28.2,39.8 24.0,37.2 19.8,39.8 21.0,35.0 17.2,31.8 22.1,31.4" fill="${pal.star}" stroke="${pal.ring}" stroke-width="1.1" stroke-linejoin="round"/>
      </svg>`;
    };

    const badgeSvg = (rank) => {
      const pal = {
        1: { fill: '#facc15', stroke: '#92400e', text: '#451a03' },
        2: { fill: '#cbd5e1', stroke: '#334155', text: '#0f172a' },
        3: { fill: '#ea580c', stroke: '#431407', text: '#fff7ed' }
      }[rank] || { fill: '#64748b', stroke: '#1e293b', text: '#ffffff' };
      return `<svg class="pd-badge" viewBox="0 0 44 44" aria-hidden="true">
        <polygon points="22.0,4.0 40.1,17.1 33.2,38.4 10.8,38.4 3.9,17.1" fill="${pal.fill}" stroke="${pal.stroke}" stroke-width="3" stroke-linejoin="round"/>
        <text x="22" y="29" text-anchor="middle" fill="${pal.text}" font-size="18" font-weight="700" font-family="Fredoka, sans-serif">${rank}</text>
      </svg>`;
    };

    let subTitle = '';
    let podiumItems = [];
    let extraHtml = '';

    if (isTeam) {
      const winTeam = s.players[s.win].team;
      const loseTeam = 1 - winTeam;
      subTitle = `${TEAMS[winTeam].name} menghabiskan kartu lebih dulu!`;
      const teamData = [winTeam, loseTeam].map((tid, idx) => {
        const tm = TEAMS[tid];
        const members = ranks.filter(r => r.team === tid);
        const totalCards = members.reduce((sum, m) => sum + m.n, 0);
        return {
          rank: idx + 1,
          ppIdxs: members.map(m => m.idx),
          label: tm.name,
          cardsTxt: `${totalCards} kartu`,
          extraCls: `is-team ${tm.cls}`,
          isMe: false
        };
      });
      podiumItems = [teamData[1], teamData[0]];
    } else {
      subTitle = `${esc(s.players[s.win].name)} menghabiskan kartu lebih dulu!`;
      const soloData = ranks.map((r, idx) => ({
        rank: idx + 1,
        ppIdx: r.idx,
        label: `${r.isBot ? '🤖 ' : ''}${esc(r.name)}${r.idx === s.you ? ' (Kamu)' : ''}`,
        cardsTxt: `${r.n} kartu`,
        extraCls: r.idx === s.you ? 'is-me' : '',
        isMe: r.idx === s.you
      }));
      if (soloData.length === 2) {
        podiumItems = [soloData[1], soloData[0]];
      } else if (soloData.length >= 3) {
        podiumItems = [soloData[1], soloData[0], soloData[2]];
      } else {
        podiumItems = soloData;
      }
      if (soloData.length > 3) {
        extraHtml = `<div class="podium-extras">${soloData.slice(3).map(item =>
          `<div class="pd-extra ${item.isMe ? 'is-me' : ''}">#${item.rank} ${item.label} • <span>${item.cardsTxt}</span></div>`
        ).join('')}</div>`;
      }
    }

    const podiumColsHtml = podiumItems.map(item => {
      let topHtml;
      if (isTeam && Array.isArray(item.ppIdxs) && item.ppIdxs.length) {
        topHtml = `<div class="pd-pp-pair">${item.ppIdxs.map(i => `<div class="pd-pp">${blankAvatarSvg(i)}</div>`).join('')}</div>`;
      } else if (!isTeam && item.ppIdx !== undefined) {
        topHtml = `<div class="pd-pp">${blankAvatarSvg(item.ppIdx)}</div>`;
      } else {
        topHtml = medalSvg(item.rank);
      }
      return `
      <div class="pd-col r${item.rank} ${item.extraCls}">
        <div class="pd-medal-wrap">${topHtml}</div>
        <div class="pd-body">
          ${badgeSvg(item.rank)}
          <div class="pd-name">${item.label}</div>
          <div class="pd-cards">${item.cardsTxt}</div>
        </div>
      </div>`;
    }).join('');

    rankModalHtml = `
    <div class="rank-overlay">
      <div class="rank-card podium-mode">
        <div class="rank-title">HASIL PERTANDINGAN</div>
        <div class="rank-sub">${subTitle}</div>
        <div class="podium-stage ${podiumItems.length === 2 ? 'two-cols' : ''}">${podiumColsHtml}</div>
        ${extraHtml}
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
      ${['😂', '😭', '😱', '👏'].map(e => `<button class="icon-btn emote-btn" onclick="send({t:'emote',e:'${e}'})">${e}</button>`).join('')}
      <button class="icon-btn" onclick="muted=!muted;if(typeof setBgmMuted==='function')setBgmMuted(muted);if(muted&&typeof stopRouletteTicks==='function')stopRouletteTicks();render()">${muted ? '🔇' : '🔊'}</button>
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
  ${rankModalHtml}
  ${isChaos && s.win === null && typeof chaosHudHtml === 'function' ? chaosHudHtml(s) : ''}
  ${isChaos && s.chaosSub === 'bomb' && s.win === null && typeof bombHudHtml === 'function' ? bombHudHtml(s) : ''}`;

  if (!s.started || s.win !== null) {
    spinPrompted = false;
    removeSpinOverlay();
    removeAllyOverlay();
    if (typeof resetSkillState === 'function') resetSkillState();
    if (typeof resetBombHost === 'function') resetBombHost();
    if (typeof resetBombSticker === 'function') resetBombSticker();
    clearDrawAnim();
    clearPlayAnim();
    prevTopId = null;
    prevCounts = null;
    prevTurn = null;
    pendingPlay = null;
    prevHandIds = null;
    prevInGame = false;
    startFanAt = 0;
    prevWinState = false;
  } else {
    if (justPlayed) {
      playDiscardAnim(justPlayed.card, justPlayed.actorIdx, justPlayed.isUs, justPlayed.isAlly, justPlayed.startRectOverride, justPlayed.accentColor);
    }
    if (justDrawn.length) {
      playDrawAnim(justDrawn.slice(0, 6), justDrawn.length);
    }
    if (allyOpen) syncAllyOverlay();
    if (!isChaos) {
      if (!s.spinReady) {
        spinPrompted = false;
      } else if (s.canSpin && !spinPrompted) {
        spinPrompted = true;
        openSpinModal();
      }
    } else if (s.chaosSub === 'bomb' && typeof syncBombUi === 'function') {
      syncBombUi(s);
      if (typeof applyFullBombSticker === 'function') applyFullBombSticker(s);
    } else if (typeof syncSkillUi === 'function') {
      syncSkillUi(s);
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
  if (V.mode === 'chaos' && typeof isClientFrozen === 'function' && isClientFrozen(V.you)) return;
  if (V.mode === 'chaos' && V.chaosSub === 'bomb' && typeof isClientDizzy === 'function' && isClientDizzy(V.you)) return;
  const btn = document.querySelector(`.hand-card[data-cid="${id}"]`);
  pendingPlay = { id, rect: btn ? btn.getBoundingClientRect() : null, ts: Date.now() };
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
  if (color && id !== null) {
    if (pendingPlay && pendingPlay.id === id) pendingPlay.ts = Date.now();
    render();
    send({ t: 'play', id, color });
  } else {
    pendingPlay = null;
    render();
  }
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

/* === ANIMASI AMBIL / DAPAT KARTU (CEPAT & OTOMATIS) === */
let prevHandIds = null, prevInGame = false, prevWinState = false;
let drawHideIds = new Set(), drawTimers = [];
let startFanAt = 0;

function clearDrawAnim() {
  drawTimers.forEach(t => clearTimeout(t));
  drawTimers = [];
  drawHideIds.clear();
  const layer = document.getElementById('draw-anim-layer');
  if (layer) layer.remove();
  document.querySelectorAll('.hand-card.draw-hidden').forEach(el => el.classList.remove('draw-hidden'));
}

function playDrawAnim(added, totalAdded) {
  if (!added.length) return;
  let layer = document.getElementById('draw-anim-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'draw-anim-layer';
    layer.className = 'draw-anim-layer';
    document.body.appendChild(layer);
  }

  const isCompact = window.innerHeight <= 460 || window.innerWidth <= 520;
  const cardW = isCompact ? 72 : 92;
  const cardH = isCompact ? 106 : 136;
  const deck = document.querySelector('.draw-pile');
  const dRect = deck ? deck.getBoundingClientRect() : null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const startX = dRect ? (dRect.left + dRect.width / 2 - cardW / 2) : (vw / 2 - cardW / 2);
  const startY = dRect ? (dRect.top + dRect.height / 2 - cardH / 2) : (vh * 0.36 - cardH / 2);
  const startScale = dRect && dRect.width ? (dRect.width / cardW) : 0.72;

  const n = added.length;
  const maxFanW = vw * (isCompact ? 0.72 : 0.78);
  const idealStep = cardW * (n <= 2 ? 1.06 : n <= 4 ? 0.78 : 0.56);
  const step = n > 1 ? Math.min(idealStep, (maxFanW - cardW) / (n - 1)) : 0;
  const cScale = n === 1 ? (isCompact ? 1.18 : 1.32) : (isCompact ? 1.0 : 1.08);
  const holdMs = n === 1 ? 520 : 660;
  const stagger = 55;
  const flyInMs = 260;
  const holdEnd = 20 + (n - 1) * stagger + flyInMs + holdMs;

  if (totalAdded > 1) {
    const badge = document.createElement('div');
    badge.className = 'draw-badge';
    badge.textContent = `+${totalAdded} Kartu`;
    badge.style.top = `${Math.round(vh * (isCompact ? 0.40 : 0.43) + (cardH * cScale) / 2 + 10)}px`;
    layer.appendChild(badge);
    drawTimers.push(setTimeout(() => badge.classList.add('show'), 40));
    drawTimers.push(setTimeout(() => badge.classList.remove('show'), holdEnd - 80));
    drawTimers.push(setTimeout(() => badge.remove(), holdEnd + 140));
  }

  added.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'draw-fly-card';
    el.style.width = cardW + 'px';
    el.style.height = cardH + 'px';
    el.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(${startScale}) rotate(0deg)`;
    el.style.zIndex = String(10 + i);
    el.innerHTML = `<div class="df-inner"><div class="df-face df-back">${backSvg()}</div><div class="df-face df-front">${cardSvg(c)}</div></div>`;
    layer.appendChild(el);
    void el.offsetWidth;

    const cx = vw / 2 - cardW / 2 + (i - (n - 1) / 2) * step;
    const cy = vh * (isCompact ? 0.40 : 0.43) - cardH / 2 + Math.abs(i - (n - 1) / 2) * (n > 1 ? (isCompact ? 4 : 6) : 0);
    const cRot = n > 1 ? (i - (n - 1) / 2) * Math.min(8, 22 / n) : 0;

    drawTimers.push(setTimeout(() => {
      el.style.transition = `transform ${flyInMs}ms cubic-bezier(.18, .9, .3, 1.08), opacity 180ms ease`;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${cScale}) rotate(${cRot}deg)`;
      el.classList.add('is-flipped');
    }, 20 + i * stagger));

    drawTimers.push(setTimeout(() => {
      const target = document.querySelector(`.hand-card[data-cid="${c.id}"]`) || document.querySelector('.my-hand');
      const tRect = target ? target.getBoundingClientRect() : null;
      const endX = tRect ? (tRect.left + tRect.width / 2 - cardW / 2) : (vw / 2 - cardW / 2);
      const endY = tRect ? (tRect.top + tRect.height / 2 - cardH / 2) : (vh - cardH / 2 - 20);
      const endScale = tRect && tRect.width && target.classList.contains('hand-card') ? (tRect.width / cardW) : 0.58;
      el.style.transition = 'transform 260ms cubic-bezier(.4, 0, .2, 1), opacity 140ms ease 120ms';
      el.style.transform = `translate3d(${endX}px, ${endY}px, 0) scale(${endScale}) rotate(0deg)`;
      el.style.opacity = '0';
    }, holdEnd + i * 35));

    drawTimers.push(setTimeout(() => {
      drawHideIds.delete(c.id);
      const realCard = document.querySelector(`.hand-card[data-cid="${c.id}"]`);
      if (realCard) realCard.classList.remove('draw-hidden');
    }, holdEnd + i * 35 + 210));

    drawTimers.push(setTimeout(() => {
      el.remove();
      if (layer && !layer.children.length) layer.remove();
    }, holdEnd + i * 35 + 290));
  });
}

/* === ANIMASI BUANG KARTU (KITA & LAWAN/BOT + EFEK SPESIAL) === */
let prevTopId = null, prevCounts = null, prevTurn = null;
let pendingPlay = null, playHideTopId = null, playAnimTimers = [];

function clearPlayAnim() {
  playAnimTimers.forEach(t => clearTimeout(t));
  playAnimTimers = [];
  playHideTopId = null;
  const layer = document.getElementById('play-anim-layer');
  if (layer) layer.remove();
  document.querySelectorAll('.pile-item.play-hidden').forEach(el => el.classList.remove('play-hidden'));
  const tw = document.querySelector('.table-wrap');
  if (tw) tw.classList.remove('play-hit', 'play-hit-hard');
}

function getSpecialTag(card) {
  if (!card) return null;
  const v = String(card.v || '');
  if (v === '+4') return { label: '+4!', cls: 'sp-p4', hard: true };
  if (v === '+2') return { label: '+2!', cls: 'sp-p2', hard: true };
  if (v === '⊘') return { label: 'SKIP!', cls: 'sp-skip', hard: false };
  if (v === '⇄') return { label: 'BALIK!', cls: 'sp-rev', hard: false };
  if (card.c === 'w' || v === '✦') return { label: 'WILD!', cls: 'sp-wild', hard: false };
  return null;
}

function playDiscardAnim(card, actorIdx, isUs, isAlly, startRectOverride, accentColor) {
  if (!card) return;
  const pile = document.querySelector('.discard-pile');
  if (!pile) return;

  let layer = document.getElementById('play-anim-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'play-anim-layer';
    layer.className = 'play-anim-layer';
    document.body.appendChild(layer);
  }

  const topItem = pile.querySelector(`.pile-item[data-topid="${card.id}"]`) || pile.querySelector('.pile-item:last-child');
  const pRect = pile.getBoundingClientRect();
  const isCompact = window.innerHeight <= 460 || window.innerWidth <= 520;
  const cardW = (topItem && topItem.offsetWidth) || pRect.width || (isCompact ? 56 : 74);
  const cardH = (topItem && topItem.offsetHeight) || pRect.height || Math.round(cardW * 1.46);
  const endCx = pRect.left + pRect.width / 2;
  const endCy = pRect.top + pRect.height / 2;
  const endX = endCx - cardW / 2;
  const endY = endCy - cardH / 2;

  let sRect = startRectOverride || null;
  if (!sRect) {
    if (isUs) {
      const hand = document.querySelector('.my-hand');
      if (hand) sRect = hand.getBoundingClientRect();
    } else if (actorIdx !== null && actorIdx !== undefined) {
      const seat = document.querySelector(`.opp-seat[data-pidx="${actorIdx}"] .opp-fan-box`)
        || document.querySelector(`.opp-seat[data-pidx="${actorIdx}"]`);
      if (seat) sRect = seat.getBoundingClientRect();
    }
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const startCx = sRect ? (sRect.left + sRect.width / 2) : (vw / 2);
  const startCy = sRect ? (sRect.top + sRect.height / 2) : (isUs ? vh - 70 : 70);
  const startX = startCx - cardW / 2;
  const startY = startCy - cardH / 2;
  const startScale = isUs
    ? (sRect && sRect.width ? Math.min(1.35, Math.max(0.85, sRect.width / cardW)) : 1.08)
    : 0.56;
  const startRot = isUs
    ? Math.max(-14, Math.min(14, (startCx - endCx) / 22))
    : (startCx < endCx - 30 ? -22 : startCx > endCx + 30 ? 22 : (Math.random() > 0.5 ? 10 : -10));

  const flipIn = !isUs && !isAlly;
  const flyMs = isUs ? 230 : 280;

  const el = document.createElement('div');
  el.className = 'play-fly-card' + (flipIn ? '' : ' is-flipped');
  el.style.width = cardW + 'px';
  el.style.height = cardH + 'px';
  el.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(${startScale}) rotate(${startRot}deg)`;
  el.innerHTML = `<div class="pf-inner"><div class="pf-face pf-back">${backSvg()}</div><div class="pf-face pf-front">${cardSvg(card)}</div></div>`;
  layer.appendChild(el);
  void el.offsetWidth;

  el.style.transition = `transform ${flyMs}ms cubic-bezier(.18, .92, .32, 1.08)`;
  el.style.transform = `translate3d(${endX}px, ${endY}px, 0) scale(1) rotate(-4deg)`;
  if (flipIn) el.classList.add('is-flipped');

  const special = getSpecialTag(card);

  playAnimTimers.push(setTimeout(() => {
    const ring = document.createElement('div');
    ring.className = 'play-impact-ring' + (special ? ' is-special' : '');
    const ringSize = Math.max(cardW, cardH) * (special ? 1.15 : 0.85);
    ring.style.width = ringSize + 'px';
    ring.style.height = ringSize + 'px';
    ring.style.left = endCx + 'px';
    ring.style.top = endCy + 'px';
    if (special && accentColor) {
      ring.style.borderColor = accentColor;
      ring.style.boxShadow = `0 0 22px ${accentColor}, inset 0 0 12px ${accentColor}`;
    }
    layer.appendChild(ring);
    void ring.offsetWidth;
    ring.classList.add('boom');
    playAnimTimers.push(setTimeout(() => {
      ring.remove();
      if (layer && !layer.children.length) layer.remove();
    }, 420));

    if (special) {
      const pop = document.createElement('div');
      pop.className = `play-special-pop ${special.cls}`;
      pop.textContent = special.label;
      pop.style.left = endCx + 'px';
      pop.style.top = Math.max(46, endCy - cardH * 0.56) + 'px';
      layer.appendChild(pop);
      void pop.offsetWidth;
      pop.classList.add('show');
      playAnimTimers.push(setTimeout(() => {
        pop.remove();
        if (layer && !layer.children.length) layer.remove();
      }, 640));

      const tw = document.querySelector('.table-wrap');
      if (tw) {
        const hitCls = special.hard ? 'play-hit-hard' : 'play-hit';
        tw.classList.remove('play-hit', 'play-hit-hard');
        void tw.offsetWidth;
        tw.classList.add(hitCls);
        playAnimTimers.push(setTimeout(() => tw.classList.remove(hitCls), 280));
      }
    }
  }, Math.max(80, flyMs - 30)));

  playAnimTimers.push(setTimeout(() => {
    if (playHideTopId === card.id) playHideTopId = null;
    const realTop = document.querySelector(`.pile-item[data-topid="${card.id}"]`);
    if (realTop) realTop.classList.remove('play-hidden');
  }, flyMs - 15));

  playAnimTimers.push(setTimeout(() => {
    el.remove();
    if (layer && !layer.children.length) layer.remove();
  }, flyMs + 35));
}

/* === MODAL PENJELASAN MODE PERMAINAN === */
let modeInfoEscBound = false;

function closeModeInfo() {
  const el = document.getElementById('mode-info-overlay');
  if (el) el.remove();
}

function openModeInfo() {
  closeModeInfo();
  if (!modeInfoEscBound) {
    modeInfoEscBound = true;
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModeInfo();
    });
  }
  const ov = document.createElement('div');
  ov.id = 'mode-info-overlay';
  ov.className = 'spin-overlay';
  ov.onclick = e => { if (e.target === ov) closeModeInfo(); };
  ov.innerHTML = `
    <div class="spin-box mode-info-box">
      <div class="spin-title">Info Mode Permainan</div>
      <div class="mode-info-list">
        <div class="mode-info-item solo">
          <div class="mi-name">SOLO <span>1–5 Pemain</span></div>
          <p>Main ala UNO! Setelah 10 detik ada <b>1× Spin</b> acak berpeluang <b>JACKPOT</b> 🤩. Tergantung amal perbuatan yaa, well.</p>
        </div>
        <div class="mode-info-item team">
          <div class="mi-name">TEAM <span>2 vs 2</span></div>
          <p>Main bareng 1 rekan setim melawan 2 lawan. Saatnya uji kekompakan—tim kamu <b>BOT</b> atau <b>GOD</b>?</p>
        </div>
        <div class="mode-info-item chaos">
          <div class="mi-name">CHAOS <span>1–5 • Skill</span></div>
          <p>Tanpa spin, tapi tiap jeda waktu yang diatur dapat <b>1 skill acak</b> </p>
          <div class="mi-skills">
            <div>❄️  — Bekukan 1 lawan pilihan selama 8 detik.</div>
            <div>⚡  — Setrum dan tukar 1 kartu lawan pilihan.</div>
            <div>🌪️  — Angin otomatis menangkis skill lawan .</div>
          </div>
        </div>
        <div class="mode-info-item join">
          <div class="mi-name">JOIN <span>Kode Room</span></div>
          <p>Dapat undangan dari teman? Masukkan <b>5 huruf/angka</b> kode room lalu langsung gas ikut main di meja!</p>
        </div>
      </div>
      <div class="spin-actions">
        <button type="button" class="btn red sm" onclick="closeModeInfo()">Tutup</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

/* === FULL PP BOMB STICKER (OTOMATIS IKUT GILIRAN / s.turn) === */
let lastBombSeat = null;
let lastBombExplodeFxSeq = null;

function bombStickerSvg() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g>
      <circle cx="44" cy="59" r="27" fill="#ffffff" stroke="#ffffff" stroke-width="11"/>
      <rect x="-9.5" y="-6.5" width="19" height="12" rx="3" fill="#ffffff" stroke="#ffffff" stroke-width="11" stroke-linejoin="round" transform="translate(59 38) rotate(36)"/>
      <path d="M62.5,33 C67,22 73,17 80,22" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>
      <polygon points="91,22 83.5,25.5 80,33 76.5,25.5 69,22 76.5,18.5 80,11 83.5,18.5" fill="#ffffff" stroke="#ffffff" stroke-width="9" stroke-linejoin="round"/>
    </g>
    <path d="M62.5,33 C67,22 73,17 80,22" fill="none" stroke="#7c5126" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M62.5,33 C67,22 73,17 80,22" fill="none" stroke="#d9a05b" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
    <rect x="-9.5" y="-6.5" width="19" height="12" rx="3" fill="#475569" stroke="#111118" stroke-width="2.4" stroke-linejoin="round" transform="translate(59 38) rotate(36)"/>
    <rect x="-6.5" y="-4" width="6" height="6" rx="1.5" fill="#94a3b8" opacity=".6" transform="translate(59 38) rotate(36)"/>
    <circle cx="44" cy="59" r="27" fill="#1a1b24" stroke="#111118" stroke-width="2.8"/>
    <circle cx="40" cy="54" r="20" fill="#2c2e3d"/>
    <ellipse cx="33" cy="47" rx="8.5" ry="4.8" transform="rotate(-38 33 47)" fill="#ffffff" opacity=".34"/>
    <circle cx="28" cy="57" r="2.6" fill="#ffffff" opacity=".24"/>
    <path d="M55,79 A23,23 0 0,0 67,59" fill="none" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round" opacity=".55"/>
    <g class="bs-spark">
      <polygon points="91,22 83.5,25.5 80,33 76.5,25.5 69,22 76.5,18.5 80,11 83.5,18.5" fill="#ff4500"/>
      <polygon points="86.5,22 82,24 80,28.5 78,24 73.5,22 78,20 80,15.5 82,20" fill="#ffe033"/>
      <circle cx="80" cy="22" r="2.4" fill="#ffffff"/>
    </g>
  </svg>`;
}

function resetBombSticker() {
  lastBombSeat = null;
  document.querySelectorAll('.pp-bomb-sticker, .bomb-fly-sticker').forEach(el => el.remove());
  document.querySelectorAll('.avatar-card.bomb-holder').forEach(el => el.classList.remove('bomb-holder', 'bomb-urgent'));
  lastBombExplodeFxSeq = null;
  const fxLayer = document.getElementById('bomb-pp-fx-layer');
  if (fxLayer) fxLayer.remove();
}

function flyBombSticker(fromSeat, toSeat) {
  const fromPic = document.querySelector(`.avatar-card[data-seat="${fromSeat}"] .av-pic`);
  const toPic = document.querySelector(`.avatar-card[data-seat="${toSeat}"] .av-pic`);
  if (!fromPic || !toPic) return;
  const fRect = fromPic.getBoundingClientRect();
  const tRect = toPic.getBoundingClientRect();
  if (!fRect.width || !tRect.width) return;

  const size = Math.max(40, Math.min(62, tRect.width));
  const startX = fRect.left + fRect.width / 2 - size / 2;
  const startY = fRect.top + fRect.height / 2 - size / 2;
  const endX = tRect.left + tRect.width / 2 - size / 2;
  const endY = tRect.top + tRect.height / 2 - size / 2;

  const fly = document.createElement('div');
  fly.className = 'bomb-fly-sticker';
  fly.style.width = size + 'px';
  fly.style.height = size + 'px';
  fly.style.left = '0px';
  fly.style.top = '0px';
  fly.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1) rotate(-10deg)`;
  fly.innerHTML = bombStickerSvg();
  document.body.appendChild(fly);
  void fly.offsetWidth;

  fly.style.transition = 'transform 300ms cubic-bezier(.2, .9, .3, 1.1), opacity 120ms ease 220ms';
  fly.style.transform = `translate3d(${endX}px, ${endY}px, 0) scale(1.08) rotate(12deg)`;
  fly.style.opacity = '0';
  setTimeout(() => fly.remove(), 360);
}

function clearBombStickerOnly() {
  lastBombSeat = null;
  document.querySelectorAll('.pp-bomb-sticker, .bomb-fly-sticker').forEach(el => el.remove());
  document.querySelectorAll('.avatar-card.bomb-holder').forEach(el => el.classList.remove('bomb-holder', 'bomb-urgent'));
}

function applyFullBombSticker(s) {
  if (!s || !s.started || s.win !== null || s.mode !== 'chaos' || s.chaosSub !== 'bomb') {
    resetBombSticker();
    return;
  }

  // 1. Cek ledakan dulu sebelum status bom jadi nonaktif
  const b = s.bomb;
  if (b && typeof b.explodeSeq === 'number' && typeof lastBombExplodeFxSeq !== 'undefined') {
    if (lastBombExplodeFxSeq === null) {
      lastBombExplodeFxSeq = b.explodeSeq;
    } else if (b.explodeSeq > lastBombExplodeFxSeq) {
      lastBombExplodeFxSeq = b.explodeSeq;
      if (typeof findBombVictimSeat === 'function' && typeof playAvatarBoomFx === 'function') {
        const vIdx = findBombVictimSeat(s, b);
        if (vIdx >= 0) playAvatarBoomFx(vIdx);
      }
    }
  }

  // 2. Selama bom belum muncul (masih jeda), sembunyikan stiker PP saja tanpa memotong FX ledakan
  if (!b || !b.active) {
    clearBombStickerOnly();
    return;
  }

  // 3. Bom aktif -> tempel stiker di PP pemain yang lagi giliran
  const holder = s.turn;
  const oldSeat = lastBombSeat;
  document.querySelectorAll('.avatar-card.bomb-holder').forEach(el => el.classList.remove('bomb-holder', 'bomb-urgent'));
  document.querySelectorAll('.pp-bomb-sticker').forEach(el => el.remove());

  const card = document.querySelector(`.avatar-card[data-seat="${holder}"]`);
  if (!card) return;
  const pic = card.querySelector('.av-pic');
  if (!pic) return;

  card.classList.add('bomb-holder');
  const sticker = document.createElement('div');
  sticker.className = 'pp-bomb-sticker' + (oldSeat !== holder ? ' bomb-pop' : '');
  sticker.innerHTML = bombStickerSvg();
  pic.appendChild(sticker);

  if (oldSeat !== null && oldSeat !== holder) {
    flyBombSticker(oldSeat, holder);
  }
  lastBombSeat = holder;
}

function findBombVictimSeat(s, b) {
  if (b && typeof b.lastVictimIdx === 'number' && b.lastVictimIdx >= 0) return b.lastVictimIdx;
  if (b && Array.isArray(b.stunList)) {
    let bestIdx = -1, bestMs = 0;
    b.stunList.forEach((ms, i) => {
      if (ms > bestMs) { bestMs = ms; bestIdx = i; }
    });
    if (bestIdx >= 0) return bestIdx;
  }
  if (b && b.lastVictimName && Array.isArray(s.players)) {
    const byName = s.players.findIndex(p => p && p.name === b.lastVictimName);
    if (byName >= 0) return byName;
  }
  return lastBombSeat !== null ? lastBombSeat : s.turn;
}

function playAvatarBoomFx(seatIdx) {
  const av = document.querySelector(`.avatar-card[data-seat="${seatIdx}"]`);
  const target = (av && av.querySelector('.av-pic')) || av;
  if (!target) return;
  const r = target.getBoundingClientRect();
  if (!r.width || !r.height) return;

  if (av) {
    av.classList.remove('bomb-exploded');
    void av.offsetWidth;
    av.classList.add('bomb-exploded');
    setTimeout(() => av.classList.remove('bomb-exploded'), 500);
  }

  let layer = document.getElementById('bomb-pp-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'bomb-pp-fx-layer';
    layer.className = 'bomb-pp-fx-layer';
    document.body.appendChild(layer);
  }

  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const size = Math.max(70, Math.round(Math.max(r.width, r.height) * 1.4));

  const burstPts = '50,2 56.5,25.8 72,11.9 68.4,31.6 90.7,26.5 74.1,43.5 95,50 74.1,56.5 89.8,73 68.4,68.4 72,88.1 56.5,74.1 50,97 43.5,74.1 28.5,87.2 31.6,68.4 9.3,73.5 25.9,56.5 4,50 25.9,43.5 11,27.5 31.6,31.6 28,11.9 43.5,25.9';
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const rot = i * 30 + (Math.random() * 14 - 7);
    const dist = Math.round(size * (0.62 + Math.random() * 0.42));
    return `<span class="pb-spark" style="--rot:${rot.toFixed(1)}deg;--dist:${dist}px"></span>`;
  }).join('');

  const smokeCount = 6;
  const smokes = Array.from({ length: smokeCount }, (_, i) => {
    const ang = (i * (360 / smokeCount) + Math.random() * 24 - 12) * Math.PI / 180;
    const rad = size * (0.38 + Math.random() * 0.24);
    const tx = Math.round(Math.cos(ang) * rad);
    const ty = Math.round(Math.sin(ang) * rad - size * 0.14);
    const sz = Math.round(size * (0.28 + Math.random() * 0.14));
    const d = (i * 0.03).toFixed(2);
    return `<span class="pb-smoke" style="--tx:${tx}px;--ty:${ty}px;--sz:${sz}px;--d:${d}s"></span>`;
  }).join('');

  const burst = document.createElement('div');
  burst.className = 'pp-boom-burst';
  burst.style.left = `${cx}px`;
  burst.style.top = `${cy}px`;
  burst.style.width = `${size}px`;
  burst.style.height = `${size}px`;
  burst.innerHTML = `
    ${smokes}
    <div class="pb-flash"></div>
    <div class="pb-ring"></div>
    <div class="pb-ring r2"></div>
    <svg class="pb-star" viewBox="0 0 100 100" aria-hidden="true">
      <polygon points="${burstPts}" fill="#dc2626" stroke="#450a0a" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="${burstPts}" fill="#f97316" transform="translate(50 50) scale(.76) rotate(14) translate(-50 -50)"/>
      <polygon points="${burstPts}" fill="#fef08a" transform="translate(50 50) scale(.46) rotate(28) translate(-50 -50)"/>
      <circle cx="50" cy="50" r="11" fill="#ffffff"/>
    </svg>
    ${sparks}
  `;

  layer.appendChild(burst);
  setTimeout(() => {
    burst.remove();
    if (layer && !layer.children.length) layer.remove();
  }, 960);
}

splash();