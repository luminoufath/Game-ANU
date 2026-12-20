// === SFX KARTU ===
// === SFX KARTU ===
const SFX_FILES = {
  flip:  ['assets/sfx/card-flip.mp3'],       // ambil / dapat kartu
  place: ['assets/sfx/card-place-1.ogg'],    // buang kartu (1 suara tetap)
  fan:   ['assets/sfx/card-fan-1.ogg'],      // mulai game
};

const _sfxCache = {};
for (const [key, list] of Object.entries(SFX_FILES)) {
  _sfxCache[key] = list.map(src => {
    const a = new Audio(src);
    a.preload = 'auto';
    return a;
  });
}

function playCardSfx(key, vol = 0.7) {
  // Baris ini nanti disamain sama variabel mute punyamu
  if (typeof muted !== 'undefined' && muted) return false;
  const list = _sfxCache[key];
  if (!list || !list.length) return false;

  const base = list[Math.floor(Math.random() * list.length)];
  const reuse = base.paused || base.ended;
  const snd = reuse ? base : base.cloneNode();
  snd.volume = Math.max(0, Math.min(1, vol));
  if (reuse) snd.currentTime = 0;
  snd.play().catch(() => {});
  return true;
}

/* === BACKGROUND MUSIC (BGM) === */
const bgm = new Audio('assets/sfx/bgm.mp3');
bgm.loop = true;
bgm.preload = 'auto';
bgm.volume = 0;

const BGM_VOL_LOBBY = 0.10; // tipis di menu sampai room (atur 0.05 - 0.12)
const BGM_VOL_GAME  = 0.04;    // 0 = mati total selama pertandingan

let bgmTarget = BGM_VOL_LOBBY;
let bgmMuted = false;
let bgmStarted = false;
let bgmFadeTimer = null;

function fadeBgm(toVol, ms = 600) {
  if (bgmFadeTimer) clearInterval(bgmFadeTimer);
  const steps = 15;
  const stepMs = ms / steps;
  const startVol = bgm.volume;
  const diff = toVol - startVol;
  let i = 0;

  if (toVol > 0 && bgm.paused && bgmStarted && !bgmMuted && !document.hidden) {
    bgm.play().catch(() => {});
  }

  bgmFadeTimer = setInterval(() => {
    i++;
    const v = startVol + diff * (i / steps);
    bgm.volume = Math.max(0, Math.min(1, v));
    if (i >= steps) {
      clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;
      if (toVol === 0 && !bgm.paused) bgm.pause();
    }
  }, stepMs);
}

function unlockBgm() {
  if (bgmStarted) return;
  bgmStarted = true;
  if (!bgmMuted) {
    bgm.volume = 0;
    bgm.play().then(() => {
      if (bgmTarget > 0 && !bgmMuted && !document.hidden) fadeBgm(bgmTarget, 700);
      else bgm.pause();
    }).catch(() => {
      bgmStarted = false;
    });
  }
}

document.addEventListener('pointerdown', unlockBgm, { passive: true });
document.addEventListener('keydown', unlockBgm, { passive: true });

document.addEventListener('visibilitychange', () => {
  if (!bgmStarted || bgmMuted) return;
  if (document.hidden) {
    if (bgmFadeTimer) { clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
    bgm.pause();
  } else if (bgmTarget > 0) {
    bgm.play().then(() => {
      if (bgmTarget > 0 && !bgmMuted && !document.hidden) fadeBgm(bgmTarget, 400);
      else bgm.pause();
    }).catch(() => {});
  }
});

function setBgmMode(inGame) {
  const nextVol = inGame ? BGM_VOL_GAME : BGM_VOL_LOBBY;
  if (nextVol === bgmTarget) return;
  bgmTarget = nextVol;
  if (bgmStarted && !bgmMuted) {
    if (bgmTarget === 0 && bgm.paused) return;
    fadeBgm(bgmTarget, 700);
  }
}

function setBgmMuted(muted) {
  bgmMuted = !!muted;
  if (bgmMuted) {
    fadeBgm(0, 200);
  } else if (bgmStarted && !document.hidden && bgmTarget > 0) {
    fadeBgm(bgmTarget, 400);
  }
}

/* === ROULETTE SPIN SFX (WEB AUDIO API) === */
let rouletteCtx = null;
let rouletteTickTimer = null;

function getRouletteCtx() {
  if (!rouletteCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    rouletteCtx = new AudioCtx();
  }
  if (rouletteCtx.state === 'suspended') {
    rouletteCtx.resume().catch(() => {});
  }
  return rouletteCtx;
}

// Bunyi klik 1 sekat roda
function playRouletteTick(pitch = 1, vol = 0.22) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = getRouletteCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(980 * pitch, now);
  osc.frequency.exponentialRampToValueAtTime(280 * pitch, now + 0.032);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.045);
}

// Bunyi "tek... tek... tek..." makin melambat sampai roda berhenti
function startRouletteTicks(durationMs = 3000) {
  if (typeof muted !== 'undefined' && muted) return;
  stopRouletteTicks();
  const startTime = performance.now();
  let step = 0;

  function scheduleNext() {
    const elapsed = performance.now() - startTime;
    if (elapsed >= durationMs) {
      rouletteTickTimer = null;
      return;
    }

    const progress = elapsed / durationMs;
    const pitch = 0.92 + (step % 2) * 0.14 - progress * 0.18;
    playRouletteTick(pitch, 0.22);
    step++;

    // Jeda awal cepat (~55ms), akhir melambat (~290ms)
    const nextDelay = 55 + (progress * progress) * 235;
    rouletteTickTimer = setTimeout(scheduleNext, nextDelay);
  }

  scheduleNext();
}

function stopRouletteTicks() {
  if (rouletteTickTimer) {
    clearTimeout(rouletteTickTimer);
    rouletteTickTimer = null;
  }
}

// Bunyi chime singkat pas roda berhenti dapet hadiah
function playRouletteWin(vol = 0.2) {
  if (typeof muted !== 'undefined' && muted) return;
  stopRouletteTicks();
  const ctx = getRouletteCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, idx) => {
    const t = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.3);
  });
}

/* === SKILL SFX (WEB AUDIO API: ES, PETIR, TORNADO) === */
function _skillNoiseBuffer(ctx, sec = 0.6) {
  const len = Math.floor(ctx.sampleRate * sec);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function playSkillIce(vol = 0.28) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = getRouletteCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Desis dingin
  const n = ctx.createBufferSource();
  n.buffer = _skillNoiseBuffer(ctx, 0.45);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2800, now);
  bp.frequency.exponentialRampToValueAtTime(900, now + 0.4);
  bp.Q.value = 3;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.001, now);
  ng.gain.linearRampToValueAtTime(vol * 0.65, now + 0.04);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
  n.connect(bp).connect(ng).connect(ctx.destination);
  n.start(now);
  n.stop(now + 0.45);

  // Denting kristal es
  [1760, 2349, 2793, 3135].forEach((hz, idx) => {
    const t = now + 0.03 + idx * 0.055;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol * 0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.26);
  });
}

function playSkillZap(vol = 0.28) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = getRouletteCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 2 ledakan listrik tajam
  [0, 0.11].forEach(offset => {
    const t = now + offset;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(860 - offset * 1200, t);
    o.frequency.exponentialRampToValueAtTime(110, t + 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.16);
  });

  // Crackle noise
  const n = ctx.createBufferSource();
  n.buffer = _skillNoiseBuffer(ctx, 0.28);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1800;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.001, now);
  ng.gain.linearRampToValueAtTime(vol * 0.75, now + 0.01);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  n.connect(hp).connect(ng).connect(ctx.destination);
  n.start(now);
  n.stop(now + 0.28);
}

function playSkillWind(vol = 0.3) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = getRouletteCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const n = ctx.createBufferSource();
  n.buffer = _skillNoiseBuffer(ctx, 0.75);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(320, now);
  bp.frequency.exponentialRampToValueAtTime(1450, now + 0.28);
  bp.frequency.exponentialRampToValueAtTime(260, now + 0.72);
  bp.Q.value = 2.4;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.18);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.74);

  n.connect(bp).connect(g).connect(ctx.destination);
  n.start(now);
  n.stop(now + 0.75);
}