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

/* FOTO PROFIL KOSONG GAYA WHATSAPP (INLINE SVG) */
function blankAvatarSvg() {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <rect width="64" height="64" fill="#aebac1"/>
    <circle cx="32" cy="24" r="11.5" fill="#f1f5f9"/>
    <path d="M8 66 C8 46.5 18.5 39.5 32 39.5 C45.5 39.5 56 46.5 56 66 Z" fill="#f1f5f9"/>
  </svg>`;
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

  $('#app').innerHTML = `
  <div class="hub-screen">
    <header class="hub-topbar">
      <button class="hub-profile" type="button" onclick="openProfileModal()" title="Ubah nama">
        <span class="hub-avatar">${blankAvatarSvg()}</span>
        <span class="hub-profile-txt">
          <span class="hub-profile-name">${esc(savedName)}</span>
          <span class="hub-profile-sub">Ketuk untuk ubah nama</span>
        </span>
      </button>
      <div class="hub-brand">ANU!</div>
    </header>

    <main class="hub-center">
      ${msg ? `<p class="hub-error">${esc(msg)}</p>` : ''}
      <div class="hub-heading">Pilih Mode Permainan</div>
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
  const d = document.createElement('div');
  d.id = 'profile-overlay';
  d.className = 'spin-overlay';
  d.onclick = e => { if (e.target === d) removeProfileModal(); };
  d.innerHTML = `
    <div class="spin-box profile-box">
      <div class="spin-title">Profil Kamu</div>
      <div class="profile-preview-av">${blankAvatarSvg()}</div>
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
    let modalTitle = 'HASIL PERTANDINGAN';
    let rowsHtml = '';
    if (isTeam) {
      const winTeam = s.players[s.win].team;
      const loseTeam = 1 - winTeam;
      modalTitle = `${TEAMS[winTeam].name.toUpperCase()} MENANG!`;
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
      ${['😂', '😭', '😱', '👏'].map(e => `<button class="icon-btn emote-btn" onclick="send({t:'emote',e:'${e}'})">${e}</button>`).join('')}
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

splash();
