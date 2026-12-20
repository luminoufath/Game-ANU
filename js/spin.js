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

// File foto disimpan di folder assets/ (atau ganti ke URL gambar langsung)
const TROLL_IMG = 'assets/bidadari.jpeg';

let spinTimer = null, spinAnimTimer = null, spinBusy = false, spinPrompted = false;

function removeSpinOverlay() {
  clearTimeout(spinAnimTimer);
  if (typeof stopRouletteTicks === 'function') stopRouletteTicks();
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
      if (typeof startRouletteTicks === 'function') startRouletteTicks(4050);
    });
  });

  spinAnimTimer = setTimeout(() => {
    const item = SPIN_ITEMS[idx];
    spinBusy = false;
    if (typeof stopRouletteTicks === 'function') stopRouletteTicks();
    if (item.key === 'peek') {
      if (typeof playRouletteWin === 'function') playRouletteWin();
      else beep(660, 880, 1100);
      showPeekPicker();
    } else if (item.key === 'foto') {
      send({ t: 'spinDone' });
      beep(240, 200, 160);
      showFotoTroll();
    } else {
      send({ t: 'spinDone' });
      if (typeof playRouletteWin === 'function') playRouletteWin();
      else beep(523, 659, 784);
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
      <div class="spin-info">Awowkwok Mamam nih TAI😜</div>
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
