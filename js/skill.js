/* === MODE CHAOS: SKILL ES, PETIR & TORNADO === */
const MAX_SKILLS = 20;
const CHAOS_DROP_MIN = 5;
const CHAOS_DROP_MAX = 120;
let chaosDropSec = 60;
const getSkillDropMs = () => chaosDropSec * 1000;
const ICE_FREEZE_MS = 8000;
const SKILL_KEYS = ['ice', 'zap', 'wind'];
const SKILL_DEFS = {
  ice: { name: 'Freeze', icon: '❄️', desc: 'Bekukan 1 lawan selama 8 detik (auto-skip giliran dia).' },
  zap: { name: 'Shock', icon: '⚡', desc: 'Setrum & tukar 1 kartumu dengan 1 kartu terbuka milik lawan.' },
  wind: { name: 'Blow', icon: '🌪️', desc: 'Pasif: otomatis memblokir 1 serangan Es atau Petir lawan.' }
};

let skillDropTimer = null;
let skillFreezeTimers = {};
let skillClientTick = null;
let skillFrozenUntil = [];
let skillDropEndAt = 0;
let skillToastTimer = null;
let zapSel = { myId: null, theirId: null, data: null };
let activeAimSkill = null;
let aimListenersBound = false;

function totalSkills(p) {
  if (!p || !p.skills) return 0;
  return (p.skills.ice || 0) + (p.skills.zap || 0) + (p.skills.wind || 0);
}

/* --- HOST LOGIC --- */
function resetSkillHost() {
  if (typeof resetBombHost === 'function') resetBombHost();
  if (skillDropTimer) { clearTimeout(skillDropTimer); skillDropTimer = null; }
  Object.values(skillFreezeTimers).forEach(t => clearTimeout(t));
  skillFreezeTimers = {};
}

function initChaosGame() {
  if (typeof isChaosBomb === 'function' && isChaosBomb()) return;
  resetSkillHost();
  P.forEach(p => {
    p.skills = { ice: 0, zap: 0, wind: 0 };
    p.frozenUntil = 0;
    p.pendingZap = null;
    p.lastSkillAt = 0;
  });
  grantRandomSkills(1, false);
  G.nextSkillAt = Date.now() + getSkillDropMs();
  scheduleSkillDrop();
}

function grantRandomSkills(count, notify = true) {
  let anyAdded = false;
  P.forEach(p => {
    if (!p.skills) p.skills = { ice: 0, zap: 0, wind: 0 };
    for (let k = 0; k < count; k++) {
      if (totalSkills(p) >= MAX_SKILLS) break;
      const key = SKILL_KEYS[Math.random() * SKILL_KEYS.length | 0];
      p.skills[key] = (p.skills[key] || 0) + 1;
      anyAdded = true;
    }
  });
  if (notify && G) {
    G.msg = anyAdded
      ? `⚡ +${count} Skill acak dibagikan! (maks ${MAX_SKILLS})`
      : `⚡ Tas semua pemain penuh (${MAX_SKILLS}/${MAX_SKILLS})`;
  }
}

function scheduleSkillDrop() {
  if (typeof isChaosBomb === 'function' && isChaosBomb()) return;
  if (skillDropTimer) clearTimeout(skillDropTimer);
  if (!isHost || !G || G.win !== null || gameMode !== 'chaos') return;
  skillDropTimer = setTimeout(() => {
    if (!isHost || !G || G.win !== null || gameMode !== 'chaos') return;
    grantRandomSkills(1, true);
    G.nextSkillAt = Date.now() + getSkillDropMs();
    scheduleSkillDrop();
    sync();
  }, getSkillDropMs());
}

function isPlayerFrozen(idx) {
  if (typeof isChaosBomb === 'function' && isChaosBomb()) return false;
}

function skipFrozenTurn() {
  if (!G || G.win !== null || gameMode !== 'chaos') return;
  let tries = 0;
  while (isPlayerFrozen(G.turn) && tries < P.length) {
    G.turn = nextIdx(1);
    tries++;
  }
}

function scheduleFreezeWake(idx, ms) {
  if (skillFreezeTimers[idx]) clearTimeout(skillFreezeTimers[idx]);
  skillFreezeTimers[idx] = setTimeout(() => {
    delete skillFreezeTimers[idx];
    if (!isHost || !G || G.win !== null || gameMode !== 'chaos' || !P[idx]) return;
    if (P[idx].frozenUntil && P[idx].frozenUntil > Date.now()) return;
    P[idx].frozenUntil = 0;
    // Jika semua pemain sempat beku bersamaan, pulihkan giliran ke pemain yang cair duluan
    if (isPlayerFrozen(G.turn)) {
      G.turn = idx;
      G.drawn = null;
    }
    sync();
  }, ms + 60);
}

function sendSkillTo(i, obj) {
  if (i === 0) {
    if (obj.t === 'zapPick') openZapPicker(obj);
    else if (obj.t === 'zapInfo') showSkillToast(obj.msg);
  } else if (P[i] && P[i].conn && P[i].conn.open) {
    P[i].conn.send(obj);
  }
}

function broadcastSkillFx(fx) {
  playSkillFx(fx);
  if (isHost && mq && code) pub(ROOT + code + '/all', { t: 'skillFx', ...fx });
}

function handleSkillAct(i, m) {
  if (typeof isChaosBomb === 'function' && isChaosBomb()) return;
  if (gameMode !== 'chaos' || !G || G.win !== null) return;
  const p = P[i];
  if (!p || !p.skills) return;

  if (m.t === 'skillCast' && m.kind === 'ice') {
    if (isPlayerFrozen(i) || p.skills.ice <= 0) return;
    const target = Number(m.target);
    if (!Number.isInteger(target) || target < 0 || target >= P.length || target === i) return;
    if (isPlayerFrozen(target)) return;
    const tp = P[target];
    p.skills.ice--;
    if (tp.skills && tp.skills.wind > 0) {
      tp.skills.wind--;
      G.msg = `${tp.name} memblokir Es ${p.name} pakai Tornado!`;
      broadcastSkillFx({ kind: 'ice', from: i, to: target, blocked: true });
      return sync();
    }
    tp.frozenUntil = Date.now() + ICE_FREEZE_MS;
    scheduleFreezeWake(target, ICE_FREEZE_MS);
    G.msg = `${p.name} membekukan ${tp.name} (8d)!`;
    broadcastSkillFx({ kind: 'ice', from: i, to: target, blocked: false, ms: ICE_FREEZE_MS });
    if (G.turn === target) {
      G.drawn = null;
      skipFrozenTurn();
    }
    return sync();
  }

  if (m.t === 'skillZapStart') {
    if (isPlayerFrozen(i) || p.skills.zap <= 0 || !p.hand.length) return;
    const target = Number(m.target);
    if (!Number.isInteger(target) || target < 0 || target >= P.length || target === i) return;
    const tp = P[target];
    if (!tp || !tp.hand.length) return;
    p.skills.zap--;
    if (tp.skills && tp.skills.wind > 0) {
      tp.skills.wind--;
      G.msg = `${tp.name} memblokir Petir ${p.name} pakai Tornado!`;
      broadcastSkillFx({ kind: 'zap', from: i, to: target, blocked: true });
      return sync();
    }
    p.pendingZap = { target, ts: Date.now() };
    sendSkillTo(i, {
      t: 'zapPick',
      target,
      targetName: tp.name,
      myCards: p.hand,
      targetCards: tp.hand
    });
    return sync();
  }

  if (m.t === 'skillZapExec') {
    if (!p.pendingZap) return;
    if (isPlayerFrozen(i)) {
      sendSkillTo(i, { t: 'zapInfo', msg: 'Kamu sedang beku! Tunggu es cair dulu.' });
      return;
    }
    const target = p.pendingZap.target;
    const tp = P[target];
    if (!tp || !p.hand.length || !tp.hand.length) {
      p.pendingZap = null;
      return sync();
    }
    let myIdx = -1, thIdx = -1;
    if (m.random) {
      myIdx = Math.random() * p.hand.length | 0;
      thIdx = Math.random() * tp.hand.length | 0;
    } else {
      myIdx = p.hand.findIndex(c => c.id === Number(m.myCardId));
      thIdx = tp.hand.findIndex(c => c.id === Number(m.theirCardId));
      if (myIdx === -1 || thIdx === -1) {
        sendSkillTo(i, {
          t: 'zapPick',
          target,
          targetName: tp.name,
          myCards: p.hand,
          targetCards: tp.hand,
          note: 'Kartu berubah, silakan pilih ulang!'
        });
        return;
      }
    }
    const myCard = p.hand[myIdx];
    const thCard = tp.hand[thIdx];
    p.hand[myIdx] = thCard;
    tp.hand[thIdx] = myCard;
    if (G.turn === i && G.drawn === myCard.id) {
      G.drawn = canPlay(thCard, p.hand) ? thCard.id : -1;
    }
    if (G.turn === target && G.drawn === thCard.id) {
      G.drawn = canPlay(myCard, tp.hand) ? myCard.id : -1;
    }
    p.pendingZap = null;
    G.msg = `${p.name} menyetrum & tukar kartu dengan ${tp.name}!`;
    broadcastSkillFx({ kind: 'zap', from: i, to: target, blocked: false });
    return sync();
  }
}

function maybeBotUseSkill(idx) {
  if (typeof isChaosBomb === 'function' && isChaosBomb()) return false;
  if (gameMode !== 'chaos' || !G || G.win !== null) return false;
  const b = P[idx];
  if (!b || !b.isBot || !b.skills || isPlayerFrozen(idx)) return false;
  if (Date.now() - (b.lastSkillAt || 0) < 4500) return false;
  if (Math.random() > 0.65) return false;

  const iceTargets = P.map((p, k) => ({ p, k })).filter(o => o.k !== idx && !isPlayerFrozen(o.k));
  const zapTargets = P.map((p, k) => ({ p, k })).filter(o => o.k !== idx && o.p.hand.length > 0);

  if (b.skills.ice > 0 && iceTargets.length && (b.skills.zap <= 0 || Math.random() < 0.55)) {
    iceTargets.sort((a, z) => a.p.hand.length - z.p.hand.length);
    b.lastSkillAt = Date.now();
    handleSkillAct(idx, { t: 'skillCast', kind: 'ice', target: iceTargets[0].k });
    return true;
  }

  if (b.skills.zap > 0 && zapTargets.length && b.hand.length > 0) {
    zapTargets.sort((a, z) => a.p.hand.length - z.p.hand.length);
    const tp = zapTargets[0].p;
    const tIdx = zapTargets[0].k;
    b.lastSkillAt = Date.now();
    b.skills.zap--;
    if (tp.skills && tp.skills.wind > 0) {
      tp.skills.wind--;
      G.msg = `${tp.name} memblokir Petir ${b.name} pakai Tornado!`;
      broadcastSkillFx({ kind: 'zap', from: idx, to: tIdx, blocked: true });
      sync();
      return true;
    }
    const giveScore = c => (c.v === '+4' ? -50 : c.v === '+2' ? -30 : c.c === 'w' ? -20 : '⊘⇄'.includes(c.v) ? -10 : (+c.v || 0));
    const takeScore = c => (c.v === '+4' ? 50 : c.v === '+2' ? 35 : c.c === 'w' ? 28 : '⊘⇄'.includes(c.v) ? 20 : 10 - (+c.v || 0));
    let myIdx = 0;
    b.hand.forEach((c, k) => { if (giveScore(c) > giveScore(b.hand[myIdx])) myIdx = k; });
    let thIdx = 0;
    tp.hand.forEach((c, k) => { if (takeScore(c) > takeScore(tp.hand[thIdx])) thIdx = k; });
    const myCard = b.hand[myIdx];
    const thCard = tp.hand[thIdx];
    b.hand[myIdx] = thCard;
    tp.hand[thIdx] = myCard;
    if (G.turn === idx && G.drawn === myCard.id) {
      G.drawn = canPlay(thCard, b.hand) ? thCard.id : -1;
    }
    if (G.turn === tIdx && G.drawn === thCard.id) {
      G.drawn = canPlay(myCard, tp.hand) ? myCard.id : -1;
    }
    G.msg = `${b.name} menyetrum & tukar kartu dengan ${tp.name}!`;
    broadcastSkillFx({ kind: 'zap', from: idx, to: tIdx, blocked: false });
    sync();
    return true;
  }
  return false;
}

/* --- CLIENT UI & VISUALS --- */
function isClientFrozen(idx) {
  return !!(skillFrozenUntil[idx] && skillFrozenUntil[idx] > Date.now());
}

function closeSkillOverlays() {
  activeAimSkill = null;
  clearAimVisuals();
  ['skill-target-overlay', 'zap-pick-overlay'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
}

function resetSkillState() {
  if (skillClientTick) { clearInterval(skillClientTick); skillClientTick = null; }
  skillFrozenUntil = [];
  skillDropEndAt = 0;
  zapSel = { myId: null, theirId: null, data: null };
  closeSkillOverlays();
  const fx = document.getElementById('skill-fx-layer');
  if (fx) fx.remove();
  const toast = document.getElementById('skill-toast');
  if (toast) toast.remove();
}

function fmtDropTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function positionSkillBar() {
  const bar = document.getElementById('chaos-skill-bar');
  if (!bar) return;
  const av = document.querySelector('.my-seat .avatar-card') || document.querySelector('.my-seat');
  if (!av) return;
  const r = av.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const gap = window.innerHeight <= 460 ? 6 : 10;
  const bh = bar.offsetHeight || 92;
  const cy = Math.min(window.innerHeight - bh / 2 - 6, Math.max(bh / 2 + 6, r.top + r.height / 2));
  bar.style.left = `${Math.round(r.right + gap)}px`;
  bar.style.top = `${Math.round(cy)}px`;
  bar.style.bottom = 'auto';
  bar.style.transform = 'translateY(-50%)';
}

function chaosHudHtml(s) {
  if (s && s.chaosSub === 'bomb') return '';
  const sk = s.skills || { ice: 0, zap: 0, wind: 0 };
  const meFrozen = !!(s.frozenList && s.frozenList[s.you] > 0);
  return `
  <div class="chaos-skill-bar" id="chaos-skill-bar">
    <div class="chaos-btns">
      <button type="button" class="chaos-skill-btn ice" ${sk.ice > 0 && !meFrozen ? '' : 'disabled'} onclick="openSkillTargetPicker('ice')" title="${SKILL_DEFS.ice.desc}">
        <span class="sk-main"><span>❄️</span><span class="sk-lbl">Es</span></span><b class="sk-cnt">${sk.ice || 0}</b>
      </button>
      <button type="button" class="chaos-skill-btn zap" ${sk.zap > 0 && !meFrozen && s.hand && s.hand.length > 0 ? '' : 'disabled'} onclick="openSkillTargetPicker('zap')" title="${SKILL_DEFS.zap.desc}">
        <span class="sk-main"><span>⚡</span><span class="sk-lbl">Petir</span></span><b class="sk-cnt">${sk.zap || 0}</b>
      </button>
      <button type="button" class="chaos-skill-btn wind" onclick="showSkillToast('🌪️ Tornado aktif otomatis saat diserang Es atau Petir!')" title="${SKILL_DEFS.wind.desc}">
        <span class="sk-main"><span>🌪️</span><span class="sk-auto">AUTO</span></span><b class="sk-cnt">${sk.wind || 0}</b>
      </button>
    </div>
  </div>`;
}

function syncSkillUi(s) {
  if (s && s.chaosSub === 'bomb') return;
  if (!s || s.mode !== 'chaos' || !s.started || s.win !== null) return;
  const now = Date.now();
  skillDropEndAt = now + (s.skillDropMs || 0);
  if (Array.isArray(s.frozenList)) {
    skillFrozenUntil = s.frozenList.map(ms => (ms > 0 ? now + ms : 0));
  }
  applyFrozenVisuals();
  applyAimMode();
  positionSkillBar();
  requestAnimationFrame(positionSkillBar);
  ensureSkillTick();
}

function ensureSkillTick() {
  if (skillClientTick) return;
  skillClientTick = setInterval(() => {
    if (!V || V.mode !== 'chaos' || !V.started || V.win !== null) {
      clearInterval(skillClientTick);
      skillClientTick = null;
      return;
    }
    applyFrozenVisuals();
    if (activeAimSkill) applyAimMode();
  }, 200);
}

function applyFrozenVisuals() {
  if (!V || V.mode !== 'chaos') return;
  const now = Date.now();
  const iceShardSvg = `<svg class="ice-crystal-svg" viewBox="0 0 80 80" aria-hidden="true">
    <polygon points="4,8 28,2 18,26" fill="rgba(224,247,255,.55)"/>
    <polygon points="76,10 58,2 62,30" fill="rgba(186,230,253,.52)"/>
    <polygon points="2,72 24,54 32,78" fill="rgba(125,211,252,.5)"/>
    <polygon points="78,74 52,58 60,78" fill="rgba(224,247,255,.52)"/>
    <line x1="12" y1="62" x2="66" y2="14" stroke="rgba(255,255,255,.45)" stroke-width="2.5"/>
    <line x1="22" y1="70" x2="70" y2="26" stroke="rgba(255,255,255,.32)" stroke-width="1.5"/>
  </svg>`;

  V.players.forEach((_, idx) => {
    const leftMs = (skillFrozenUntil[idx] || 0) - now;
    const isFrz = leftMs > 0;
    const sec = Math.ceil(leftMs / 1000);
    const av = document.querySelector(`.avatar-card[data-seat="${idx}"]`);
    if (av) {
      av.classList.toggle('is-frozen', isFrz);
      let ov = av.querySelector('.ice-overlay');
      if (isFrz) {
        if (!ov) {
          ov = document.createElement('div');
          ov.className = 'ice-overlay';
          ov.innerHTML = `${iceShardSvg}<span class="ice-timer">❄️ ${sec}s</span>`;
          av.appendChild(ov);
        } else {
          const tm = ov.querySelector('.ice-timer');
          if (tm) tm.textContent = `❄️ ${sec}s`;
        }
      } else if (ov) {
        ov.remove();
      }
    }
    const fan = document.querySelector(`.opp-seat[data-pidx="${idx}"] .opp-fan-box`);
    if (fan) {
      fan.classList.toggle('is-frozen-fan', isFrz);
      let badge = fan.querySelector('.fan-ice-badge');
      if (isFrz) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'fan-ice-badge';
          badge.textContent = '❄️ BEKU';
          fan.appendChild(badge);
        }
      } else if (badge) {
        badge.remove();
      }
    }
    if (idx === V.you) {
      const hz = document.querySelector('.hand-zone');
      const dock = document.querySelector('.bottom-dock');
      const drawBtn = document.querySelector('.draw-pile');
      if (dock) dock.classList.toggle('me-frozen', isFrz);
      if (drawBtn && isFrz) drawBtn.disabled = true;
      if (hz) {
        hz.classList.toggle('is-frozen-hand', isFrz);
        let banner = hz.querySelector('.hand-ice-banner');
        if (isFrz) {
          if (!banner) {
            banner = document.createElement('div');
            banner.className = 'hand-ice-banner';
            banner.textContent = `❄️ BEKU ${sec}s — Tunggu es mencair!`;
            hz.appendChild(banner);
          } else {
            banner.textContent = `❄️ BEKU ${sec}s — Tunggu es mencair!`;
          }
        } else if (banner) {
          banner.remove();
        }
      }
      document.querySelectorAll('.chaos-skill-btn.ice, .chaos-skill-btn.zap').forEach(btn => {
        if (isFrz) btn.disabled = true;
      });
    }
  });
}

function showSkillToast(msg) {
  let t = document.getElementById('skill-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'skill-toast';
    t.className = 'skill-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  if (skillToastTimer) clearTimeout(skillToastTimer);
  skillToastTimer = setTimeout(() => {
    if (t) t.classList.remove('show');
  }, 2200);
}

function cancelSkillAim() {
  activeAimSkill = null;
  clearAimVisuals();
}

function clearAimVisuals() {
  document.querySelectorAll('.avatar-card.aim-target, .avatar-card.aim-ice, .avatar-card.aim-zap').forEach(el => {
    el.classList.remove('aim-target', 'aim-ice', 'aim-zap');
  });
  document.querySelectorAll('.aim-target-badge').forEach(el => el.remove());
  document.querySelectorAll('.chaos-skill-btn.is-aiming').forEach(el => el.classList.remove('is-aiming'));
  const pill = document.getElementById('skill-aim-pill');
  if (pill) pill.remove();
}

function getValidAimTargets(kind) {
  if (!V || !Array.isArray(V.players)) return [];
  const out = [];
  V.players.forEach((p, idx) => {
    if (idx === V.you) return;
    if (kind === 'ice' && !isClientFrozen(idx)) out.push(idx);
    else if (kind === 'zap' && p.n > 0) out.push(idx);
  });
  return out;
}

function bindAimListeners() {
  if (aimListenersBound) return;
  aimListenersBound = true;
  document.addEventListener('click', e => {
    if (!activeAimSkill || !V || V.mode !== 'chaos' || V.win !== null) return;
    const card = e.target.closest('.avatar-card.aim-target');
    if (!card) return;
    const idx = Number(card.dataset.seat);
    if (!Number.isInteger(idx)) return;
    e.preventDefault();
    e.stopPropagation();
    castSkillTarget(activeAimSkill, idx);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeAimSkill) cancelSkillAim();
  });
}

function applyAimMode() {
  if (!activeAimSkill || !V || V.mode !== 'chaos' || !V.started || V.win !== null) {
    clearAimVisuals();
    return;
  }
  if (
    isClientFrozen(V.you) ||
    !V.skills ||
    (V.skills[activeAimSkill] || 0) <= 0 ||
    (activeAimSkill === 'zap' && (!V.hand || !V.hand.length))
  ) {
    cancelSkillAim();
    return;
  }
  const valid = getValidAimTargets(activeAimSkill);
  if (!valid.length) {
    cancelSkillAim();
    showSkillToast('Tidak ada target valid saat ini.');
    return;
  }
  bindAimListeners();
  const kind = activeAimSkill;
  const def = SKILL_DEFS[kind];
  const validSet = new Set(valid);

  document.querySelectorAll('.chaos-skill-btn').forEach(btn => {
    btn.classList.toggle('is-aiming', btn.classList.contains(kind));
  });

  V.players.forEach((_, idx) => {
    const av = document.querySelector(`.avatar-card[data-seat="${idx}"]`);
    if (!av) return;
    const ok = validSet.has(idx);
    av.classList.toggle('aim-target', ok);
    av.classList.toggle('aim-ice', ok && kind === 'ice');
    av.classList.toggle('aim-zap', ok && kind === 'zap');
    let badge = av.querySelector('.aim-target-badge');
    if (ok) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = `aim-target-badge ${kind}`;
        badge.textContent = def.icon;
        av.appendChild(badge);
      } else {
        badge.className = `aim-target-badge ${kind}`;
        if (badge.textContent !== def.icon) badge.textContent = def.icon;
      }
    } else if (badge) {
      badge.remove();
    }
  });

  let pill = document.getElementById('skill-aim-pill');
  if (!pill) {
    pill = document.createElement('div');
    pill.id = 'skill-aim-pill';
    pill.className = 'skill-aim-pill';
    document.body.appendChild(pill);
  }
  if (pill.dataset.kind !== kind) {
    pill.dataset.kind = kind;
    pill.className = `skill-aim-pill ${kind}`;
    pill.innerHTML = `<span>${def.icon} Tap PP lawan</span><button type="button" class="aim-cancel-btn" onclick="cancelSkillAim()">Batal</button>`;
  }
}

function openSkillTargetPicker(kind) {
  if (!V || V.mode !== 'chaos' || V.win !== null) return;
  if (isClientFrozen(V.you)) return showSkillToast('Kamu sedang beku!');
  const sk = V.skills || {};
  if ((sk[kind] || 0) <= 0) return;
  if (kind === 'zap' && (!V.hand || !V.hand.length)) return;
  if (activeAimSkill === kind) return cancelSkillAim();
  closeSkillOverlays();
  const valid = getValidAimTargets(kind);
  if (!valid.length) return showSkillToast('Tidak ada target valid saat ini.');
  activeAimSkill = kind;
  applyAimMode();
}

function castSkillTarget(kind, targetIdx) {
  closeSkillOverlays();
  if (!V || isClientFrozen(V.you)) return;
  if (typeof getRouletteCtx === 'function') getRouletteCtx();
  if (kind === 'ice') {
    send({ t: 'skillCast', kind: 'ice', target: targetIdx });
  } else if (kind === 'zap') {
    send({ t: 'skillZapStart', target: targetIdx });
  }
}

function openZapPicker(data) {
  closeSkillOverlays();
  zapSel = { myId: null, theirId: null, data };
  const ov = document.createElement('div');
  ov.id = 'zap-pick-overlay';
  ov.className = 'spin-overlay';

  const theirCardsHtml = (data.targetCards || []).map(c =>
    `<button type="button" class="peek-card zap-card-btn" data-side="their" data-cid="${c.id}" onclick="zapPickCard('their', ${c.id}, this)">${cardSvg(c)}</button>`
  ).join('');
  const myCardsHtml = (data.myCards || []).map(c =>
    `<button type="button" class="peek-card zap-card-btn" data-side="my" data-cid="${c.id}" onclick="zapPickCard('my', ${c.id}, this)">${cardSvg(c)}</button>`
  ).join('');

  ov.innerHTML = `
    <div class="zap-split-wrap">
      <div class="spin-box zap-panel foe">
        <div class="zap-panel-lbl foe">Kartu ${esc(data.targetName)}</div>
        <div class="zap-card-row">${theirCardsHtml}</div>
      </div>

      <button type="button" class="zap-mid-btn" id="zap-confirm-btn" disabled onclick="zapConfirm(false)">Tukar</button>

      <div class="spin-box zap-panel me">
        <div class="zap-panel-lbl">Kartu Anda</div>
        <div class="zap-card-row">${myCardsHtml}</div>
      </div>

      <button type="button" class="zap-rand-btn" onclick="zapConfirm(true)">Tukar Acak</button>
    </div>`;
  document.body.appendChild(ov);
  if (data.note) showSkillToast(data.note);
}

function zapPickCard(side, cid, btn) {
  document.querySelectorAll(`.zap-card-btn[data-side="${side}"]`).forEach(el => {
    el.classList.remove('selected', 'selected-foe');
  });
  if (side === 'my') {
    zapSel.myId = cid;
    btn.classList.add('selected');
  } else {
    zapSel.theirId = cid;
    btn.classList.add('selected-foe');
  }
  const confirmBtn = document.getElementById('zap-confirm-btn');
  if (confirmBtn) confirmBtn.disabled = !(zapSel.myId !== null && zapSel.theirId !== null);
}

function zapConfirm(isRandom) {
  if (!isRandom && (zapSel.myId === null || zapSel.theirId === null)) return;
  const payload = isRandom
    ? { t: 'skillZapExec', random: true }
    : { t: 'skillZapExec', myCardId: zapSel.myId, theirCardId: zapSel.theirId };
  closeSkillOverlays();
  if (typeof getRouletteCtx === 'function') getRouletteCtx();
  send(payload);
}

/* --- ANIMASI FX (ES, PETIR, TORNADO) --- */
function getFxLayer() {
  let layer = document.getElementById('skill-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'skill-fx-layer';
    layer.className = 'skill-fx-layer';
    document.body.appendChild(layer);
  }
  return layer;
}

function seatCenter(idx) {
  const el = document.querySelector(`.avatar-card[data-seat="${idx}"]`)
    || document.querySelector(`.opp-seat[data-pidx="${idx}"]`);
  if (el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2, el: null };
}

function spawnSkillPop(layer, x, y, text, cls) {
  const pop = document.createElement('div');
  pop.className = `fx-skill-pop ${cls}`;
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${Math.max(40, y - 48)}px`;
  layer.appendChild(pop);
  setTimeout(() => pop.remove(), 1100);
}

function spawnTornadoShield(layer, x, y) {
  const wrap = document.createElement('div');
  wrap.className = 'fx-tornado-wrap';
  wrap.style.left = `${x}px`;
  wrap.style.top = `${y}px`;
  wrap.innerHTML = `<svg class="fx-tornado-svg" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="46" fill="rgba(45,212,191,.16)" stroke="#5eead4" stroke-width="3" stroke-dasharray="18 10"/>
    <path d="M22,52 A38,38 0 0,1 88,36" fill="none" stroke="#e0f2fe" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M98,68 A38,38 0 0,1 32,84" fill="none" stroke="#99f6e4" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M36,60 A24,24 0 0,1 80,44" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  layer.appendChild(wrap);
  spawnSkillPop(layer, x, y, '🌪️ BLOCKED!', 'blocked');
  if (typeof playSkillWind === 'function') playSkillWind();
  setTimeout(() => wrap.remove(), 980);
}

function buildBoltPoints(x1, y1, x2, y2, segs = 7, jitter = 22) {
  const pts = [`${x1.toFixed(1)},${y1.toFixed(1)}`];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
    const y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter * 0.5;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  pts.push(`${x2.toFixed(1)},${y2.toFixed(1)}`);
  return pts.join(' ');
}

function playSkillFx(fx) {
  if (!fx) return;
  const layer = getFxLayer();
  const from = seatCenter(fx.from);
  const to = seatCenter(fx.to);

  if (fx.kind === 'ice') {
    const orb = document.createElement('div');
    orb.className = 'fx-ice-orb';
    orb.style.transform = `translate3d(${from.x - 20}px, ${from.y - 20}px, 0) scale(.65)`;
    orb.innerHTML = `<svg viewBox="0 0 48 48" width="40" height="40">
      <circle cx="24" cy="24" r="18" fill="rgba(56,189,248,.92)" stroke="#e0f2fe" stroke-width="3"/>
      <polygon points="24,8 30,24 24,40 18,24" fill="#ffffff" opacity=".82"/>
      <polygon points="8,24 24,18 40,24 24,30" fill="#bae6fd" opacity=".72"/>
    </svg>`;
    layer.appendChild(orb);
    void orb.offsetWidth;
    orb.style.transition = 'transform 400ms cubic-bezier(.2,.85,.35,1.02)';
    orb.style.transform = `translate3d(${to.x - 20}px, ${to.y - 20}px, 0) scale(1.15)`;

    setTimeout(() => {
      orb.remove();
      if (fx.blocked) {
        spawnTornadoShield(layer, to.x, to.y);
      } else {
        const burst = document.createElement('div');
        burst.className = 'fx-ice-burst';
        burst.style.left = `${to.x}px`;
        burst.style.top = `${to.y}px`;
        layer.appendChild(burst);
        spawnSkillPop(layer, to.x, to.y, '❄️ BEKU 8s!', 'ice');
        if (typeof playSkillIce === 'function') playSkillIce();
        setTimeout(() => burst.remove(), 550);
      }
      if (V && V.mode === 'chaos') applyFrozenVisuals();
    }, 410);
    return;
  }

  if (fx.kind === 'zap') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fx-zap-svg');
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
    const topX = to.x + (Math.random() - 0.5) * 40;
    const topY = Math.max(0, to.y - 190);
    const ptsMain = buildBoltPoints(topX, topY, to.x, to.y, 7, 34);
    const ptsArc = buildBoltPoints(from.x, from.y, to.x, to.y, 8, 28);
    svg.innerHTML = `
      <polyline points="${ptsArc}" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" opacity=".75"/>
      <polyline points="${ptsArc}" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
      <polyline points="${ptsMain}" fill="none" stroke="#facc15" stroke-width="9" stroke-linecap="round" opacity=".7"/>
      <polyline points="${ptsMain}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>`;
    layer.appendChild(svg);

    if (fx.blocked) {
      spawnTornadoShield(layer, to.x, to.y);
      setTimeout(() => svg.remove(), 340);
      return;
    }

    if (typeof playSkillZap === 'function') playSkillZap();
    spawnSkillPop(layer, to.x, to.y, '⚡ TUKAR!', 'zap');
    if (to.el) {
      to.el.classList.remove('skill-shocked');
      void to.el.offsetWidth;
      to.el.classList.add('skill-shocked');
      setTimeout(() => to.el && to.el.classList.remove('skill-shocked'), 620);
    }

    // 2 kartu terbang silang antara pelempar & target
    const c1 = document.createElement('div');
    const c2 = document.createElement('div');
    c1.className = 'fx-zap-card';
    c2.className = 'fx-zap-card';
    c1.innerHTML = backSvg();
    c2.innerHTML = backSvg();
    c1.style.transform = `translate3d(${from.x - 20}px, ${from.y - 30}px, 0) scale(.85) rotate(-14deg)`;
    c2.style.transform = `translate3d(${to.x - 20}px, ${to.y - 30}px, 0) scale(.85) rotate(14deg)`;
    layer.appendChild(c1);
    layer.appendChild(c2);
    void c1.offsetWidth;
    c1.style.transition = 'transform 520ms cubic-bezier(.22,.9,.32,1.08), opacity 180ms ease 420ms';
    c2.style.transition = 'transform 520ms cubic-bezier(.22,.9,.32,1.08), opacity 180ms ease 420ms';
    c1.style.transform = `translate3d(${to.x - 20}px, ${to.y - 30}px, 0) scale(.9) rotate(18deg)`;
    c2.style.transform = `translate3d(${from.x - 20}px, ${from.y - 30}px, 0) scale(.9) rotate(-18deg)`;
    c1.style.opacity = '0';
    c2.style.opacity = '0';

    setTimeout(() => svg.remove(), 420);
    setTimeout(() => { c1.remove(); c2.remove(); }, 650);
  }
}

function setChaosDrop(sec) {
  if (!isHost || G || gameMode !== 'chaos') return;
  const n = Math.round(Number(sec));
  if (!Number.isFinite(n)) return;
  chaosDropSec = Math.max(CHAOS_DROP_MIN, Math.min(CHAOS_DROP_MAX, n));
  sync();
}

function chaosLobbySettingHtml(s) {
  if (s && s.chaosSub === 'bomb' && typeof chaosLobbyBombHtml === 'function') return chaosLobbyBombHtml(s);
  const sec = s.chaosDropSec || chaosDropSec || 60;
  if (isHost) {
    return `
    <div class="chaos-drop-setting">
      <span class="cds-label">⚡ Skill keluar tiap</span>
      <div class="cds-ctrl">
        <button type="button" class="cds-btn" onclick="setChaosDrop(${sec - 5})" ${sec <= CHAOS_DROP_MIN ? 'disabled' : ''}>−</button>
        <span class="cds-val">${sec} detik</span>
        <button type="button" class="cds-btn" onclick="setChaosDrop(${sec + 5})" ${sec >= CHAOS_DROP_MAX ? 'disabled' : ''}>+</button>
      </div>
    </div>`;
  }
  return `
  <div class="chaos-drop-setting is-guest">
    <span class="cds-label">⚡ Skill keluar tiap <b>${sec} detik</b></span>
  </div>`;
}