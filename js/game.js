/* AUDIO INIT */
let ac, last = '';
addEventListener('click', () => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { }
});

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
  if (typeof resetSkillHost === 'function') resetSkillHost();
  if (typeof resetBombHost === 'function') resetBombHost();
  if (typeof resetSkillState === 'function') resetSkillState();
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
  G = {
    deck,
    pile: [first],
    color: first.c,
    turn: 0,
    dir: 1,
    drawn: null,
    vuln: null,
    win: null,
    msg: gameMode === 'team'
      ? 'Tim 2 vs 2 dimulai!'
      : gameMode === 'chaos'
        ? (typeof isChaosBomb === 'function' && isChaosBomb()
          ? `Mode CHAOS: Bom dimulai! (tiap ${typeof bombIntervalSec !== 'undefined' ? bombIntervalSec : 60}d)`
          : 'Mode CHAOS dimulai! (+1 Skill)')
        : 'Game dimulai',
    nextId: 200,
    spinReady: false,
    nextSkillAt: 0
  };
  if (gameMode === 'chaos') {
    if (typeof isChaosBomb === 'function' && isChaosBomb()) {
      if (typeof initBombGame === 'function') initBombGame();
    } else if (typeof initChaosGame === 'function') {
      initChaosGame();
    }
  }
  sync();
  if (gameMode !== 'chaos') {
    spinTimer = setTimeout(() => {
      if (G && G.win === null) {
        G.spinReady = true;
        G.msg = '🎰 Roulette Bonus terbuka!';
        sync();
      }
    }, 10000);
  }
}

const nextIdx = s => ((G.turn + G.dir * s) % P.length + P.length) % P.length;

function advance(s) {
  G.turn = nextIdx(s);
  G.drawn = null;
  if (gameMode === 'chaos') {
    if (typeof skipFrozenTurn === 'function') skipFrozenTurn();
    if (typeof isPlayerDizzy === 'function' && isPlayerDizzy(G.turn)) {
      if (typeof scheduleDizzySkip === 'function') scheduleDizzySkip();
    }
  }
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
  if (m.t === 'skillCast' || m.t === 'skillZapStart' || m.t === 'skillZapExec') {
    if (typeof handleSkillAct === 'function') handleSkillAct(i, m);
    return;
  }
  if (gameMode === 'chaos' && typeof isPlayerFrozen === 'function' && isPlayerFrozen(i)) return;
  if (gameMode === 'chaos' && typeof isPlayerDizzy === 'function' && isPlayerDizzy(i)) return;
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
    if (gameMode === 'chaos') return;
    if (!G.spinReady || p.spinUsed || p.isBot) return;
    const idx = Math.random() * SPIN_ITEMS.length | 0;
    p.spinUsed = true;
    p.spinReward = SPIN_ITEMS[idx].key;
    sendSpinTo(i, { t: 'spinGo', idx });
    return sync();
  }
  if (m.t === 'spinDone') {
    if (gameMode === 'chaos') return;
    if (!p.spinReward || p.spinReward === 'peek') return;
    const key = p.spinReward;
    p.spinReward = null;
    return applySpinReward(i, key);
  }
  if (m.t === 'peek') {
    if (gameMode === 'chaos') return;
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
      if (typeof resetBombHost === 'function') resetBombHost();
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
    if (G.win === null && typeof passBombOnPlay === 'function') passBombOnPlay(i);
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
  const frozenFn = (typeof isPlayerFrozen === 'function') ? isPlayerFrozen : () => false;
  const dizzyFn = (typeof isPlayerDizzy === 'function') ? isPlayerDizzy : () => false;
  if (G.vuln !== null) {
    const catcher = P.findIndex((p, idx) => p.isBot && idx !== G.vuln && !sameTeam(G.vuln, idx) && !frozenFn(idx) && !dizzyFn(idx));
    if (catcher !== -1) {
      catchTimer = setTimeout(() => {
        if (G && G.win === null && G.vuln !== null && G.vuln !== catcher && !frozenFn(catcher) && !dizzyFn(catcher)) {
          act(catcher, { t: 'catch' });
        }
      }, 2000);
    }
  }
  const cur = P[G.turn];
  if (cur && cur.isBot && !frozenFn(G.turn) && !dizzyFn(G.turn)) {
    botTimer = setTimeout(() => runBot(G.turn), G.drawn !== null ? 850 : 1200);
  }
}

function runBot(idx) {
  if (!isHost || !G || G.win !== null || G.turn !== idx) return;
  const b = P[idx];
  if (!b || !b.isBot) return;
  if (gameMode === 'chaos' && typeof isPlayerFrozen === 'function' && isPlayerFrozen(idx)) {
    skipFrozenTurn();
    return sync();
  }
  if (typeof isPlayerDizzy === 'function' && isPlayerDizzy(idx)) {
    if (typeof scheduleDizzySkip === 'function') scheduleDizzySkip();
    return;
  }
  if (gameMode === 'chaos' && typeof maybeBotUseSkill === 'function' && maybeBotUseSkill(idx)) {
    return;
  }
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
  const isBomb = gameMode === 'chaos' && typeof isChaosBomb === 'function' && isChaosBomb();
  const v = {
    t: 'state',
    mode: gameMode,
    code,
    you: i,
    chaosSub: gameMode === 'chaos' ? (typeof chaosSub !== 'undefined' ? chaosSub : 'skill') : '',
    chaosDropSec: gameMode === 'chaos' ? (typeof chaosDropSec !== 'undefined' ? chaosDropSec : 60) : 0,
    bombIntervalSec: (gameMode === 'chaos' && typeof bombIntervalSec !== 'undefined') ? bombIntervalSec : 60,
    bomb: (gameMode === 'chaos' && typeof getBombView === 'function') ? getBombView() : null,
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
      skills: gameMode === 'chaos' && !isBomb && P[i].skills ? { ...P[i].skills } : null,
      maxSkills: typeof MAX_SKILLS !== 'undefined' ? MAX_SKILLS : 10,
      skillDropMs: gameMode === 'chaos' && !isBomb && G.nextSkillAt ? Math.max(0, G.nextSkillAt - Date.now()) : 0,
      frozenList: gameMode === 'chaos' && !isBomb ? P.map(p => (p.frozenUntil && p.frozenUntil > Date.now()) ? p.frozenUntil - Date.now() : 0) : null,
      ranks: G.win !== null ? buildRanks() : null,
      hand: P[i].hand.map(c => ({
        ...c,
        ok: G.turn === i && !(typeof isPlayerDizzy === 'function' && isPlayerDizzy(i)) && canPlay(c, P[i].hand) && (G.drawn === null || G.drawn === c.id)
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

let lastTopId = null;
let lastHandIds = null;

function sound(s) {
  if (!s.started) {
    last = '';
    lastTopId = null;
    lastHandIds = null;
    if (typeof setBgmMode === 'function') setBgmMode(false);
    return;
  }
  if (typeof setBgmMode === 'function') setBgmMode(s.win === null);
  const hasHand = Array.isArray(s.hand);

  const k = [s.msg, s.turn, s.win, s.top.id, hasHand ? s.hand.length : ''].join('|');
  if (k === last) return;

  const isStart = (last === '');
  const cardPlayed = (lastTopId !== null && s.top.id !== lastTopId);
  const gotByHand = hasHand && lastHandIds !== null
    ? s.hand.some(c => !lastHandIds.has(c.id))
    : false;
  const msg = s.msg || '';
  const hasSfx = (typeof playCardSfx === 'function');

  last = k;
  lastTopId = s.top.id;
  if (hasHand) lastHandIds = new Set(s.hand.map(c => c.id));

  // 1. Game baru mulai: 1 suara kocok kartu
  if (isStart) {
    if (hasSfx) playCardSfx('fan', 0.65);
    return;
  }

  // 2. Ada yang menang
  if (s.win !== null) {
    beep(523, 659, 784, 1047);
    return;
  }

  const gotCard = hasHand
    ? gotByHand
    : /ambil|tarik|narik|dapat|dapet|draw|\+\d/i.test(msg);

  // 3. Tombol ANU dipencet (kalau kena penalti kartu, ikut bunyi flip)
  if (msg.includes('ANU')) {
    beep(880, 660, 880);
    if (gotCard && hasSfx) setTimeout(() => playCardSfx('flip', 0.75), 180);
    return;
  }

  // 4. Buang kartu ke meja (kalau barengan kena +2/+4, susul bunyi flip)
  if (cardPlayed) {
    if (hasSfx) {
      playCardSfx('place', 0.7);
      if (gotCard) setTimeout(() => playCardSfx('flip', 0.75), 160);
    }
    return;
  }

  // 5. Ambil / dapat kartu
  if (gotCard) {
    if (hasSfx) playCardSfx('flip', 0.75);
    return;
  }

  // 6. Roulette Bonus terbuka
  if (msg.includes('Roulette')) {
    beep(523, 659, 784);
  }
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
    <div class="av-pic">${blankAvatarSvg(idx)}</div>
    <div class="av-name" style="background:${a.tag}">${esc(p.name)}</div>
    ${teamTagHtml}
  </div>`;
}

function seatLayout(count) {
  if (count === 1) return ['seat-top'];
  if (count === 2) return ['seat-left', 'seat-right'];
  if (count === 3) return ['seat-left', 'seat-top', 'seat-right'];
  return ['seat-left', 'seat-tl', 'seat-tr', 'seat-right'];
}