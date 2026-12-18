/* ANU! - Game Kartu Bareng Teman (Stylesheet) */

:root {
  color-scheme: only light;
  forced-color-adjust: none;
  --r: #e62e2d;
  --t: #1589f0;
  --m: #f7c316;
  --u: #2eb844;
  --bg1: #a81c14;
  --bg2: #3b0806;
  --glow: rgba(230, 46, 45, .72);
}

* {
  box-sizing: border-box;
  margin: 0;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  forced-color-adjust: none;
}

html,
body {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: 100vw;
  height: 100%;
  height: 100dvh;
  overflow: hidden;
  overscroll-behavior: none;
  touch-action: manipulation;
}

body {
  font-family: 'Fredoka', system-ui, sans-serif;
  background: radial-gradient(circle at 50% 44%, var(--bg1) 0%, var(--bg2) 68%, #120404 100%);
  color: #fffffe;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: background .45s ease;
}

#app {
  position: relative;
  z-index: 5;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* AMBIENT PARTICLES */
.sparks {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.sparks i {
  position: absolute;
  bottom: -24px;
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: rgba(255, 225, 130, .32);
  box-shadow: 0 0 10px rgba(255, 195, 70, .55);
  animation: rise linear infinite;
}

@keyframes rise {
  0% { transform: translateY(0) rotate(0deg) scale(.7); opacity: 0; }
  15% { opacity: .8; }
  85% { opacity: .5; }
  100% { transform: translateY(-108vh) rotate(320deg) scale(1.15); opacity: 0; }
}

/* SPLASH SCREEN (FULLSCREEN & LANDSCAPE LOCK TRIGGER) */
.splash {
  position: relative;
  z-index: 10;
  margin: auto;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
}

.splash-logo {
  font-size: clamp(68px, 18vw, 112px);
  font-weight: 700;
  letter-spacing: 3px;
  line-height: 1;
  color: #ffe033;
  -webkit-text-stroke: 8px #1a0800;
  paint-order: stroke fill;
  text-shadow: 0 7px 0 #b82514, 0 16px 32px rgba(0, 0, 0, .78);
  transform: rotate(-7deg);
  animation: splashFloat 2.2s ease-in-out infinite;
}

@keyframes splashFloat {
  0%, 100% { transform: rotate(-7deg) translateY(0) scale(1); }
  50% { transform: rotate(-5deg) translateY(-8px) scale(1.04); }
}

.splash-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  border: 3px solid #fffffe;
  border-radius: 999px;
  cursor: pointer;
  background: linear-gradient(180deg, #ffe45e, #f59e0b);
  color: #261200;
  box-shadow: 0 6px 0 #9a5400, 0 14px 30px rgba(0, 0, 0, .6), 0 0 28px rgba(255, 224, 51, .55);
  animation: splashPulse 1.5s ease-in-out infinite;
}

.splash-btn:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #9a5400;
}

@keyframes splashPulse {
  50% { transform: scale(1.05); }
}

.splash-hint {
  font-size: 13px;
  color: #ffdca8;
  opacity: .9;
  text-shadow: 0 1px 4px #000;
}

/* LOBBY & MENUS */
.lobby {
  position: relative;
  z-index: 10;
  margin: auto;
  width: min(92%, 400px);
  max-height: 94dvh;
  overflow-y: auto;
  background: rgba(20, 8, 10, .86);
  backdrop-filter: blur(12px);
  border: 3px solid rgba(255, 215, 90, .45);
  border-radius: 24px;
  padding: 20px 18px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(0, 0, 0, .7), inset 0 0 30px rgba(255, 180, 50, .15);
}

.anu-emblem {
  display: inline-block;
  font-size: 56px;
  font-weight: 700;
  letter-spacing: 2px;
  line-height: 1;
  color: #ffe033;
  -webkit-text-stroke: 6px #1a0800;
  paint-order: stroke fill;
  text-shadow: 0 5px 0 #b82514, 0 10px 22px rgba(0, 0, 0, .75);
  transform: rotate(-7deg);
  margin-bottom: 4px;
}

.sub {
  font-size: 13px;
  color: #ffdca8;
  margin-bottom: 14px;
}

.lobby-label {
  font-size: 12px;
  color: #ffdca8;
}

.lobby-code {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 5px;
  color: #ffe033;
  margin: 2px 0 8px;
}

.lobby-error {
  color: #ff8a80;
  margin-bottom: 8px;
  font-size: 13px;
}

.lobby-wait-msg {
  color: #ffdca8;
  font-size: 13px;
}

.lobby input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  text-align: center;
  border: 2px solid rgba(255, 255, 255, .28);
  border-radius: 14px;
  background: rgba(0, 0, 0, .5);
  color: #fffffe;
  padding: 10px 14px;
  margin-bottom: 10px;
  outline: none;
  user-select: text;
  -webkit-user-select: text;
}

.lobby input:focus {
  border-color: #ffe033;
  box-shadow: 0 0 0 3px rgba(255, 224, 51, .25);
}

.lobby input.code-input {
  text-transform: uppercase;
  letter-spacing: 3px;
  font-weight: 700;
}

.lobby-copy-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
}

.menu-btns {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}

.menu-btns .btn {
  flex: 1;
  white-space: nowrap;
}

.btn {
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  border: 2px solid rgba(255, 255, 254, .55);
  border-radius: 13px;
  padding: 10px 14px;
  cursor: pointer;
  transition: .13s;
  background: linear-gradient(180deg, #ffe45e, #f59e0b);
  color: #261200;
  box-shadow: 0 4px 0 #9a5400, 0 8px 18px rgba(0, 0, 0, .45);
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  filter: brightness(1.06);
}

.btn:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #9a5400;
}

.btn:disabled {
  opacity: .42;
  cursor: not-allowed;
}

.btn.full { width: 100%; }
.btn.sec { background: linear-gradient(180deg, #4ea8ff, #1669d6); color: #fffffe; box-shadow: 0 4px 0 #0b397a; }
.btn.red { background: linear-gradient(180deg, #ff6b6b, #dc2626); color: #fffffe; box-shadow: 0 4px 0 #7f1d1d; }
.btn.sm { font-size: 12px; padding: 6px 12px; border-radius: 10px; }

.wait-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin: 12px 0;
}

.wait-chip {
  background: rgba(255, 255, 255, .14);
  border: 2px solid rgba(255, 224, 51, .45);
  padding: 5px 11px;
  border-radius: 11px;
  font-size: 13px;
}

.bot-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}

/* TOP HUD */
.hud {
  position: relative;
  z-index: 25;
  width: 100%;
  padding: 6px 12px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  flex: none;
}

.hud-group {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pill {
  background: rgba(0, 0, 0, .5);
  border: 1.5px solid rgba(255, 255, 254, .26);
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pill b {
  color: #ffe033;
  letter-spacing: 1px;
}

.icon-btn {
  background: rgba(0, 0, 0, .5);
  border: 1.5px solid rgba(255, 255, 254, .26);
  color: #fffffe;
  border-radius: 999px;
  padding: 3px 8px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, .22);
}

.icon-btn.copy-inline {
  padding: 1px 7px;
}

.icon-btn.emote-btn {
  font-size: 14px;
  padding: 2px 6px;
}

/* 3D ARENA & TABLE */
.stage {
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  min-height: 0;
}

.table-wrap {
  position: relative;
  width: min(74vw, 640px);
  height: min(50dvh, 320px);
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-3d {
  position: absolute;
  width: 100%;
  height: 136%;
  border-radius: 50%;
  transform: perspective(740px) rotateX(52deg);
  border: 7px solid rgba(255, 255, 254, .45);
  box-shadow: 0 20px 0 rgba(0, 0, 0, .48), 0 32px 65px rgba(0, 0, 0, .85), 0 0 60px var(--glow);
  overflow: hidden;
}

.table-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.arrows-svg {
  position: absolute;
  inset: 14%;
  width: 72%;
  height: 72%;
  animation: spinCW 16s linear infinite;
  pointer-events: none;
}

.arrows-svg.rev {
  animation: spinCCW 16s linear infinite;
}

@keyframes spinCW { to { transform: rotate(360deg); } }
@keyframes spinCCW { to { transform: rotate(-360deg); } }

/* CENTER DRAW DECK & DISCARD PILE */
.center-zone {
  position: relative;
  z-index: 12;
  width: 220px;
  height: 136px;
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.draw-pile {
  position: absolute;
  left: 10px;
  top: 10px;
  transform: perspective(500px) rotateX(26deg) rotateZ(-25deg);
  cursor: pointer;
  border: 0;
  background: transparent;
  padding: 0;
  transition: transform .16s;
}

.draw-pile:hover:not(:disabled) {
  transform: perspective(500px) rotateX(20deg) rotateZ(-25deg) translateY(-6px) scale(1.05);
}

.draw-pile:disabled {
  cursor: default;
}

.draw-pile .card-svg-wrap {
  border-radius: 11px;
  box-shadow: -1px 1px 0 #ededed, -2px 2px 0 #d4d4d4, -3px 3px 0 #bababa, -4px 4px 0 #9e9e9e, -7px 13px 20px rgba(0, 0, 0, .78);
}

.deck-aura {
  position: absolute;
  inset: -26px;
  width: calc(100% + 52px);
  height: calc(100% + 52px);
  pointer-events: none;
  z-index: -1;
  animation: goldPulse 1.1s ease-in-out infinite;
}

.draw-pile.pulse .card-svg-wrap {
  animation: deckBounce 1.1s ease-in-out infinite;
}

@keyframes goldPulse {
  0%, 100% { transform: scale(.9); opacity: .82; }
  50% { transform: scale(1.16); opacity: 1; }
}

@keyframes deckBounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}

.discard-pile {
  position: relative;
  width: 68px;
  height: 100px;
  margin-left: 52px;
  margin-top: 14px;
  transform: perspective(550px) rotateX(24deg);
}

.discard-pile .pile-item {
  position: absolute;
  inset: 0;
  filter: drop-shadow(0 5px 10px rgba(0, 0, 0, .65));
}

/* 3D EXTRUDED PIE COLOR PICKER OVER CENTER */
#pick {
  position: absolute;
  inset: -65px;
  z-index: 40;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.pie-3d {
  width: 205px;
  height: 185px;
  filter: drop-shadow(0 16px 20px rgba(0, 0, 0, .78));
  animation: piePop .24s cubic-bezier(.2, 1.2, .4, 1);
}

@keyframes piePop {
  from { transform: scale(.3) translateY(20px); opacity: 0; }
  to { transform: scale(1) translateY(0); opacity: 1; }
}

.pie-slice {
  cursor: pointer;
  transition: transform .15s ease, filter .15s ease;
  transform-origin: 110px 95px;
}

.pie-slice:hover {
  transform: translateY(-8px) scale(1.05);
  filter: brightness(1.14);
}

.pie-cancel {
  margin-top: -6px;
}

/* AVATAR PORTRAITS */
.avatar-card {
  width: 76px;
  background: rgba(15, 15, 24, .84);
  border: 3px solid #f8fafc;
  border-radius: 10px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, .68);
  position: relative;
  flex: none;
  transition: transform .25s, box-shadow .25s, border-color .25s;
}

.avatar-card.on {
  border-color: #fff59d;
  transform: scale(1.07);
  box-shadow: 0 0 0 3px #ffd54f, 0 0 28px 10px #ffca28, 0 8px 20px rgba(0, 0, 0, .75);
}

.av-name {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 5px;
  color: #fffffe;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
  border-radius: 6px 6px 0 0;
  text-shadow: 0 1px 2px #000c;
}

.av-pic {
  width: 100%;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #e3f2fd, #bbdefb);
  border-radius: 0 0 7px 7px;
  overflow: hidden;
}

.av-badge {
  position: absolute;
  right: -8px;
  bottom: -5px;
  background: #fffffe;
  color: #111116;
  font-size: 12px;
  font-weight: 700;
  min-width: 22px;
  height: 25px;
  padding: 0 4px;
  border-radius: 5px;
  border: 2px solid #1e293b;
  box-shadow: 0 3px 6px rgba(0, 0, 0, .65);
  display: flex;
  align-items: center;
  justify-content: center;
}

.anu-flag {
  position: absolute;
  top: -11px;
  right: -11px;
  background: #ff1744;
  color: #ffe033;
  font-size: 9px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  border: 2px solid #fffffe;
  box-shadow: 0 2px 6px #000;
  animation: bounce .7s infinite alternate;
}

@keyframes bounce {
  to { transform: translateY(-3px); }
}

/* OPPONENT SEATS + ANGLED TABLE-EDGE CARD FANS */
.opp-seat {
  position: absolute;
  z-index: 16;
  display: flex;
  align-items: center;
  gap: 8px;
}

.opp-seat.off {
  opacity: .45;
}

.opp-fan-box {
  position: relative;
  height: 46px;
  display: flex;
  align-items: center;
}

.opp-fan {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 2;
}

.opp-fan-reflect {
  position: absolute;
  top: 40px;
  left: 0;
  display: flex;
  align-items: center;
  transform: scaleY(-.52);
  opacity: .22;
  filter: blur(.7px);
  pointer-events: none;
  z-index: 1;
}

.mini-svg {
  width: 28px;
  height: 42px;
  margin-left: -15px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, .55));
}

.mini-svg:first-child {
  margin-left: 0;
}

/* Seat placements around the outer rim of the table */
.seat-top {
  top: -4px;
  left: 50%;
  transform: translateX(-50%);
  flex-direction: row-reverse;
}

.seat-top .opp-fan-box {
  transform: perspective(260px) rotateX(16deg) translateY(4px);
}

.seat-left {
  left: 12px;
  top: 47%;
  transform: translateY(-50%);
  flex-direction: row;
}

.seat-left .opp-fan-box {
  transform: perspective(260px) rotateY(22deg) rotateZ(20deg) translate(2px, 10px);
  transform-origin: left center;
}

.seat-right {
  right: 12px;
  top: 47%;
  transform: translateY(-50%);
  flex-direction: row-reverse;
}

.seat-right .opp-fan-box {
  transform: perspective(260px) rotateY(-22deg) rotateZ(-20deg) translate(-2px, 10px);
  transform-origin: right center;
}

.seat-tl {
  top: -2px;
  left: 13%;
  flex-direction: row;
}

.seat-tl .opp-fan-box {
  transform: perspective(260px) rotateZ(10deg) translateY(5px);
}

.seat-tr {
  top: -2px;
  right: 13%;
  flex-direction: row-reverse;
}

.seat-tr .opp-fan-box {
  transform: perspective(260px) rotateZ(-10deg) translateY(5px);
}

.emote-pop {
  position: absolute;
  top: -34px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 30px;
  z-index: 30;
  animation: floatEmote 1.8s ease-out forwards;
  pointer-events: none;
}

@keyframes floatEmote {
  0% { opacity: 0; transform: translate(-50%, 10px) scale(.4); }
  20% { opacity: 1; transform: translate(-50%, 0) scale(1.2); }
  80% { opacity: 1; transform: translate(-50%, -14px) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -28px) scale(.85); }
}

/* SVG CARDS */
.card-svg-wrap {
  width: 68px;
  height: 100px;
  display: block;
  flex: none;
}

.card-svg-wrap svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* BOTTOM DOCK: SELF AVATAR + LARGE CURVED HAND + BIG 3D ANU! BUTTON */
.bottom-dock {
  position: relative;
  z-index: 20;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 12px calc(6px + env(safe-area-inset-bottom));
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  flex: none;
}

.my-seat {
  position: relative;
  flex: none;
  margin-bottom: 2px;
}

.hand-zone {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.status-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-bottom: 2px;
}

.turn-pill {
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(0, 0, 0, .52);
  border: 1.5px solid rgba(255, 255, 254, .28);
}

.turn-pill.mine {
  background: linear-gradient(180deg, #ffe45e, #f59e0b);
  color: #241100;
  border-color: #fffffe;
  box-shadow: 0 0 16px rgba(255, 224, 51, .75);
}

.msg-txt {
  font-size: 11px;
  color: #fff3d6;
  text-shadow: 0 1px 3px #000;
}

.my-hand {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  padding: 14px 4px 0;
  margin-bottom: -4px;
  width: 100%;
}

button.hand-card {
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  flex: none;
  width: 78px;
  height: 114px;
  filter: drop-shadow(-2px 4px 8px rgba(0, 0, 0, .6));
  transition: transform .16s cubic-bezier(.2, .9, .3, 1), filter .16s, margin .16s;
}

button.hand-card:first-child {
  margin-left: 0 !important;
}

button.hand-card:disabled {
  filter: brightness(.62) saturate(.8) drop-shadow(0 2px 4px rgba(0, 0, 0, .5));
  cursor: not-allowed;
}

button.hand-card:not(:disabled) {
  filter: drop-shadow(0 0 6px #ffe033) drop-shadow(0 8px 14px rgba(0, 0, 0, .7));
}

button.hand-card:not(:disabled):hover {
  transform: translateY(-24px) scale(1.08) rotate(0deg) !important;
  z-index: 30;
  margin-right: 10px;
}

/* BIG 3D CIRCULAR ANU! / CATCH BUTTON */
.anu-call-wrap {
  flex: none;
  margin-bottom: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.anu-circle-btn {
  width: 78px;
  height: 78px;
  border-radius: 50%;
  border: 4px solid #fffffe;
  background: radial-gradient(circle at 35% 28%, #ff5e57, #d91616 65%, #8a0909);
  box-shadow: 0 6px 0 #590404, 0 12px 24px rgba(0, 0, 0, .75), inset 0 3px 8px rgba(255, 255, 255, .45);
  color: #ffe033;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  font-size: 21px;
  -webkit-text-stroke: 2.6px #1a0500;
  paint-order: stroke fill;
  text-shadow: 0 2px 0 #4d0404;
  transform: rotate(-8deg);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: transform .14s, filter .14s;
}

.anu-circle-btn small {
  font-size: 9px;
  letter-spacing: .5px;
  color: #fffffe;
  -webkit-text-stroke: 0;
  margin-top: 2px;
}

.anu-circle-btn:active {
  transform: rotate(-8deg) translateY(4px);
  box-shadow: 0 2px 0 #590404;
}

.anu-circle-btn.ready {
  animation: anuPulse .85s ease-in-out infinite;
  box-shadow: 0 6px 0 #590404, 0 0 0 5px #ffe033, 0 0 28px 8px #ffca28;
}

.anu-circle-btn.catch-mode {
  background: radial-gradient(circle at 35% 28%, #ffe047, #f57c00 68%, #9e3d00);
  color: #fffffe;
  font-size: 14px;
  animation: anuPulse .7s ease-in-out infinite;
  box-shadow: 0 6px 0 #662400, 0 0 0 5px #ff3d00, 0 0 28px 8px #ff6d00;
}

@keyframes anuPulse {
  50% { transform: rotate(-8deg) scale(1.09); }
}

/* CENTER RANKING MODAL WHEN GAME ENDS */
.rank-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(10, 5, 8, .74);
  backdrop-filter: blur(7px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  animation: fadeIn .25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.rank-card {
  width: min(92vw, 410px);
  max-height: 92dvh;
  overflow-y: auto;
  background: linear-gradient(180deg, rgba(32, 14, 18, .96), rgba(16, 7, 10, .98));
  border: 3px solid #ffe033;
  border-radius: 22px;
  padding: 16px 18px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(0, 0, 0, .85), 0 0 36px rgba(255, 215, 64, .32);
  animation: piePop .28s cubic-bezier(.2, 1.2, .4, 1);
}

.rank-title {
  font-size: 22px;
  font-weight: 700;
  color: #ffe033;
  letter-spacing: .5px;
  text-shadow: 0 2px 0 #7a1c08;
  margin-bottom: 2px;
}

.rank-sub {
  font-size: 12px;
  color: #ffdca8;
  margin-bottom: 10px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.rank-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 11px;
  border-radius: 12px;
  background: rgba(255, 255, 255, .08);
  border: 1.5px solid rgba(255, 255, 255, .14);
  font-size: 14px;
}

.rank-row.r1 {
  background: linear-gradient(90deg, rgba(255, 215, 0, .28), rgba(245, 158, 11, .16));
  border-color: #ffe033;
  box-shadow: 0 0 14px rgba(255, 215, 0, .25);
}

.rank-row.me {
  outline: 2px solid #4ea8ff;
}

.rank-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.rank-pos {
  min-width: 34px;
  font-weight: 700;
  font-size: 14px;
  text-align: left;
  color: #ffe033;
}

.rank-name {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-cards {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, .45);
  color: #ffdca8;
  flex: none;
}

.rank-row.r1 .rank-cards {
  background: #ffe033;
  color: #261200;
}

.rank-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.rank-actions .btn {
  flex: 1;
  font-size: 14px;
  padding: 9px 12px;
}

/* COMPACT LANDSCAPE PHONE TUNING */
@media (max-height: 460px) {
  .lobby { padding: 13px 16px; width: min(88%, 390px); }
  .anu-emblem { font-size: 40px; -webkit-text-stroke: 4px #1a0800; paint-order: stroke fill; margin-bottom: 2px; }
  .sub { font-size: 12px; margin-bottom: 9px; }
  .lobby input { padding: 8px 12px; font-size: 15px; margin-bottom: 8px; }
  .menu-btns .btn { padding: 9px 12px; font-size: 14px; }
  .wait-list { margin: 8px 0; }
  .bot-bar { margin-bottom: 8px; }
  .hud { padding: 4px 10px 0; }
  .table-wrap { width: min(66vw, 530px); height: 48dvh; margin-top: 24px; }
  .center-zone { transform: scale(.8); margin-top: 8px; }
  .avatar-card { width: 64px; }
  .av-pic { height: 42px; }
  .av-name { font-size: 9.5px; }
  .card-svg-wrap { width: 52px; height: 76px; }
  .discard-pile { width: 52px; height: 76px; }
  button.hand-card { width: 62px; height: 92px; }
  .anu-circle-btn { width: 64px; height: 64px; font-size: 17px; border-width: 3px; }
  .seat-top { top: -6px; }
  .seat-tl { top: -4px; left: 12%; }
  .seat-tr { top: -4px; right: 12%; }
  .seat-left { left: 8px; top: 48%; }
  .seat-right { right: 8px; top: 48%; }
  .rank-card { padding: 12px 14px; }
  .rank-title { font-size: 18px; }
  .rank-sub { margin-bottom: 7px; }
  .rank-list { gap: 4px; margin-bottom: 10px; }
  .rank-row { padding: 5px 9px; font-size: 13px; }
}

@media (max-width: 520px) and (orientation: portrait) {
  .card-svg-wrap { width: 50px; height: 74px; }
  .discard-pile { width: 50px; height: 74px; }
  button.hand-card { width: 58px; height: 86px; }
  .avatar-card { width: 60px; }
  .av-pic { height: 42px; }
  .opp-fan-box { transform: scale(.7); transform-origin: left center; }
  .seat-right .opp-fan-box, .seat-tr .opp-fan-box { transform-origin: right center; }
  .anu-circle-btn { width: 60px; height: 60px; font-size: 16px; border-width: 3px; }
}

/* ROULETTE SPIN BONUS, INTIP KARTU & TRAP FOTO */
.spin-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(10, 4, 8, .78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  animation: fadeIn .2s ease;
}

.spin-box {
  --wheel-sz: 230px;
  --lbl-r: 80px;
  width: min(94vw, 390px);
  max-height: 94dvh;
  overflow-y: auto;
  background: linear-gradient(180deg, rgba(34, 14, 18, .97), rgba(16, 7, 10, .98));
  border: 3px solid #ffe033;
  border-radius: 22px;
  padding: 14px 16px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(0, 0, 0, .85), 0 0 36px rgba(255, 215, 64, .32);
}

.spin-title {
  font-size: 19px;
  font-weight: 700;
  color: #ffe033;
  margin-bottom: 10px;
}

.spin-wheel-wrap {
  position: relative;
  width: var(--wheel-sz);
  height: var(--wheel-sz);
  margin: 0 auto 12px;
}

.spin-pointer {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  font-size: 24px;
  color: #ffe033;
  text-shadow: 0 2px 4px #000;
}

.spin-wheel {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 5px solid #fffffe;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .75);
  transition: transform 4s cubic-bezier(.12, .8, .18, 1);
}

.spin-lbl {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 56px;
  margin-left: -28px;
  margin-top: -16px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.15;
  color: #fffffe;
  text-shadow: 0 1px 3px #000;
  transform: rotate(var(--ang)) translateY(calc(var(--lbl-r) * -1));
  pointer-events: none;
}

.spin-hub {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #ffe033;
  color: #1a0800;
  border: 3px solid #fffffe;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, .6);
  z-index: 3;
}

.spin-info {
  font-size: 13px;
  color: #ffdca8;
  margin-bottom: 10px;
}

.peek-btns {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.peek-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  max-height: 46dvh;
  overflow-y: auto;
  margin-bottom: 12px;
}

.peek-card {
  width: 54px;
}

.peek-card svg {
  width: 100%;
  height: auto;
  display: block;
}

.troll-frame {
  width: 100%;
  max-height: 48dvh;
  border-radius: 14px;
  overflow: hidden;
  border: 2px solid rgba(255, 224, 51, .5);
  background: #14080a;
  margin-bottom: 10px;
}

.troll-img {
  width: 100%;
  max-height: 48dvh;
  object-fit: contain;
  display: block;
}

.troll-placeholder {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 150px;
  padding: 12px;
  font-size: 13px;
  font-weight: 700;
  color: #ffe033;
}

@media (max-height: 460px) {
  .spin-box { --wheel-sz: 172px; --lbl-r: 60px; padding: 10px 14px; }
  .spin-title { font-size: 15px; margin-bottom: 6px; }
  .spin-lbl { font-size: 9.5px; width: 46px; margin-left: -23px; margin-top: -13px; }
  .spin-hub { width: 34px; height: 34px; font-size: 9.5px; }
  .spin-info { font-size: 11.5px; margin-bottom: 6px; }
  .troll-img, .troll-frame { max-height: 40dvh; }
}

/* === MODE SOLO (FFA) & TIM 2 VS 2 === */
.mode-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 4px 0 12px;
}

.mode-card {
  font: inherit;
  border: 2px solid rgba(255, 224, 51, .55);
  border-radius: 16px;
  padding: 13px 10px;
  background: linear-gradient(180deg, rgba(255, 214, 70, .2), rgba(180, 95, 10, .28));
  color: #fffffe;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
  transition: transform .13s, filter .13s, box-shadow .13s;
  box-shadow: 0 4px 0 rgba(0, 0, 0, .45);
}

.mode-card.team {
  border-color: rgba(56, 189, 248, .75);
  background: linear-gradient(180deg, rgba(56, 189, 248, .24), rgba(12, 74, 110, .42));
}

.mode-card:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
}

.mode-card:active {
  transform: translateY(2px);
}

.mode-icon {
  font-size: 26px;
  line-height: 1.1;
}

.mode-name {
  font-size: 15px;
  font-weight: 700;
  color: #ffe033;
}

.mode-card.team .mode-name {
  color: #7dd3fc;
}

.mode-desc {
  font-size: 11px;
  line-height: 1.25;
  color: #f1f5f9;
  opacity: .9;
}

.lobby.lobby-team {
  width: min(94%, 440px);
}

.team-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 10px 0 6px;
}

.team-col {
  border-radius: 14px;
  padding: 8px;
  background: rgba(0, 0, 0, .38);
  border: 2px solid rgba(255, 255, 255, .2);
}

.team-col.tm0 {
  border-color: #38bdf8;
  background: rgba(8, 47, 73, .55);
}

.team-col.tm1 {
  border-color: #fb923c;
  background: rgba(67, 20, 7, .55);
}

.team-col-hdr {
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
  color: #fffffe;
}

.team-col-hdr span {
  opacity: .8;
  font-size: 11px;
}

.team-members {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.team-chip {
  width: 100%;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: #fffffe;
  background: rgba(255, 255, 255, .14);
  border: 1.5px solid rgba(255, 255, 255, .3);
  border-radius: 9px;
  padding: 5px 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

button.team-chip {
  cursor: pointer;
  transition: .12s;
}

button.team-chip:hover {
  background: rgba(255, 255, 255, .25);
  border-color: #ffe033;
}

.swap-ico {
  font-size: 11px;
  opacity: .85;
  flex: none;
}

.team-empty {
  font-size: 11.5px;
  opacity: .6;
  padding: 6px 4px;
}

.team-hint {
  font-size: 11px;
  color: #ffdca8;
  opacity: .9;
  margin-bottom: 10px;
}

.team-guest-act {
  margin: 4px 0 10px;
}

/* HUD & AVATAR TEAM INDICATORS */
.team-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1.5px solid #fff;
  color: #fffffe;
  white-space: nowrap;
}

.team-pill.tm0 {
  background: #0c4a6e;
  border-color: #38bdf8;
}

.team-pill.tm1 {
  background: #431407;
  border-color: #fb923c;
}

.avatar-card.tm0 {
  border-color: #38bdf8;
}

.avatar-card.tm1 {
  border-color: #fb923c;
}

.avatar-card.on.tm0,
.avatar-card.on.tm1 {
  border-color: #fff59d;
}

.team-tag {
  position: absolute;
  left: -6px;
  bottom: -7px;
  font-size: 8.5px;
  font-weight: 700;
  line-height: 1;
  padding: 2.5px 5px;
  border-radius: 999px;
  border: 1.5px solid #fffffe;
  color: #fffffe;
  white-space: nowrap;
  box-shadow: 0 2px 5px rgba(0, 0, 0, .7);
  z-index: 2;
}

.team-tag.tm0 {
  background: #0284c7;
}

.team-tag.tm1 {
  background: #ea580c;
}

/* TEAMMATE FACE-UP CARDS ON SEAT-TOP */
.seat-top.ally {
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.seat-top.ally .ally-fan-box {
  transform: none;
  background: rgba(8, 22, 34, .68);
  border: 1.5px solid rgba(56, 189, 248, .65);
  border-radius: 11px;
  padding: 4px 8px;
  height: auto;
  display: inline-flex;
  align-items: center;
  position: relative;
  cursor: pointer;
  pointer-events: auto;
  box-shadow: 0 4px 14px rgba(0, 0, 0, .55);
  transition: transform .13s, border-color .13s;
}

.seat-top.ally .ally-fan-box:hover {
  transform: scale(1.04);
  border-color: #ffe033;
}

.ally-fan {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 2;
}

.mini-front {
  width: 30px;
  height: 45px;
  flex: none;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, .6));
}

.ally-more {
  margin-left: 4px;
  font-size: 11px;
  font-weight: 700;
  color: #ffe033;
  background: rgba(0, 0, 0, .65);
  border: 1.5px solid #ffe033;
  border-radius: 999px;
  padding: 2px 6px;
}

.ally-empty-txt {
  font-size: 11px;
  font-weight: 700;
  color: #ffe033;
  padding: 4px 6px;
}

.ally-zoom-hint {
  position: absolute;
  bottom: -9px;
  right: 6px;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  background: #0c4a6e;
  color: #e0f2fe;
  border: 1.5px solid #38bdf8;
  border-radius: 999px;
  padding: 2px 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .65);
  pointer-events: none;
}

.ally-overlay {
  z-index: 80;
}

.ally-box {
  border-color: #38bdf8;
}

/* TEAM RANKING ROWS */
.rank-row.rank-team.tm0 {
  border-color: #38bdf8;
}

.rank-row.rank-team.tm1 {
  border-color: #fb923c;
}

.rank-team-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  min-width: 0;
}

.rank-members {
  font-size: 11px;
  color: #e2e8f0;
  opacity: .9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 215px;
}

/* COMPACT LANDSCAPE PHONE TUNING FOR TEAM MODE */
@media (max-height: 460px) {
  .lobby.lobby-team { width: min(92%, 430px); padding: 11px 14px; }
  .mode-grid { gap: 8px; margin: 2px 0 9px; }
  .mode-card { padding: 9px 8px; gap: 2px; }
  .mode-icon { font-size: 20px; }
  .mode-name { font-size: 13.5px; }
  .mode-desc { font-size: 10px; }
  .team-grid { gap: 6px; margin: 6px 0 4px; }
  .team-col { padding: 6px; }
  .team-chip { font-size: 11px; padding: 4px 6px; }
  .team-hint { margin-bottom: 6px; font-size: 10px; }
  .team-guest-act { margin: 2px 0 6px; }
  .team-tag { font-size: 7.5px; padding: 2px 4px; bottom: -6px; left: -5px; }
  .seat-top.ally .ally-fan-box { padding: 3px 6px; }
  .mini-front { width: 25px; height: 37px; }
  .ally-zoom-hint { font-size: 8px; bottom: -8px; padding: 1.5px 5px; }
  .rank-members { max-width: 190px; }
}

@media (max-width: 520px) and (orientation: portrait) {
  .mode-grid { grid-template-columns: 1fr; }
  .seat-top.ally .opp-fan-box { transform: none; transform-origin: center; }
  .mini-front { width: 24px; height: 36px; }
  .team-pill { font-size: 10px; padding: 2px 7px; }
}
