import { BountyBreakEngine } from './engine.js';
import { sound } from './audio.js';
import { loadBuild, loadCaptainName, loadHighScores, loadMuted, loadSavedFruit, saveBuild, saveCaptainName, saveHighScore } from './storage.js';
import { collectionHTML, escapeHTML, gameOverHTML, getCaptainName, hudHTML, pauseHTML, racesHTML, recordsHTML, shopHTML, titleHTML, updateHUD } from './ui.js';

const canvas = document.getElementById('game');
const ui = document.getElementById('ui');
const state = {
  hud: null,
  scores: loadHighScores(),
  build: loadBuild(),
  fruit: loadSavedFruit(),
  muted: loadMuted(),
  isTouch: window.matchMedia && window.matchMedia('(pointer: coarse)').matches,
  dialog: null,
  collectionTab: 'fruits',
  savedId: null,
  savedRun: false,
};
let engine = null;
let screen = '';
let hudRoot = null;
let joystickOrigin = null;
let slashPointer = null;
let lastBannerKey = '';

function render() {
  if (!state.hud) return;
  const hud = state.hud;
  const phase = hud.phase;
  let key;
  if (phase === 'playing') key = 'playing:' + state.isTouch;
  else if (phase === 'shop') key = 'shop:' + (hud.shop || []).map((i) => i.id + (i.sold ? '1' : '0')).join(',') + ':' + hud.coins;
  else if (phase === 'paused') key = 'paused:' + hud.muted;
  else if (phase === 'gameover') key = 'gameover:' + state.savedId + ':' + (hud.lastRun ? hud.lastRun.bounty : 0);
  else key = 'title:' + (state.isTouch ? 'touch' : 'desktop') + ':' + hud.muted + ':' + state.build.race + ':' + (state.dialog || '');
  if (key !== screen) {
    screen = key;
    hudRoot = null;
    if (phase === 'playing') {
      ui.innerHTML = hudHTML(hud, state.isTouch);
      hudRoot = ui.querySelector('.battle-ui');
      updateHUD(hud, hudRoot);
      attachJoystick();
    } else if (phase === 'shop') ui.innerHTML = shopHTML(hud);
    else if (phase === 'paused') ui.innerHTML = pauseHTML(hud);
    else if (phase === 'gameover') ui.innerHTML = gameOverHTML(hud, state.scores, state.savedId);
    else {
      let extra = '';
      if (state.dialog === 'records') extra = recordsHTML(state.scores);
      else if (state.dialog === 'races') extra = racesHTML(state.build);
      else if (state.dialog === 'collection') extra = collectionHTML(state.collectionTab);
      ui.innerHTML = titleHTML({ ...state, muted: hud.muted }) + extra;
    }
    if (lastBannerKey !== (hud.waveBanner ? hud.waveBanner.text : '')) lastBannerKey = hud.waveBanner ? hud.waveBanner.text : '';
  }
  if (phase === 'playing' && hudRoot) {
    if (!hudRoot.isConnected) { hudRoot = ui.querySelector('.battle-ui'); if (!hudRoot) { screen = ''; render(); return; } attachJoystick(); }
    updateHUD(hud, hudRoot);
    const mapEl = hudRoot;
    if (mapEl.dataset.map !== hud.map) mapEl.dataset.map = hud.map;
  }
  state.muted = hud.muted;
}

function boot() {
  window.__bountyStarted = true;
  try {
    state.isTouch = state.isTouch || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
    engine = new BountyBreakEngine(canvas, (snapshot) => {
      state.hud = snapshot;
      render();
    });
    engine.startLoop();
    window.__bountyEngine = engine;
    window.__bountyReady = true;
    window.__bountyVersion = "2026-02-bootfix-2";
    const boot = document.getElementById('boot');
    if (boot) boot.hidden = true;
    const hud = state.hud;
    if (hud) { state.build = hud.build; state.fruit = hud.fruit; }
  } catch (err) {
    console.error(err);
    if (window.__bootFail) window.__bootFail('Erro ao iniciar o motor do jogo', String((err && err.message) || err));
    else throw err;
  }
}

ui.addEventListener('click', (event) => {
  const close = event.target.closest('[data-close]');
  if (close && event.target === close) { state.dialog = null; render(); return; }
  const tab = event.target.closest('[data-ctab]');
  if (tab) { state.collectionTab = tab.dataset.ctab; render(); return; }
  const gtab = event.target.closest('[data-gtab]');
  if (gtab) {
    ui.querySelectorAll('[data-gtab]').forEach((b) => b.classList.toggle('active', b === gtab));
    ui.querySelectorAll('[data-gpanel]').forEach((p) => { p.hidden = p.dataset.gpanel !== gtab.dataset.gtab; });
    return;
  }
  const buy = event.target.closest('[data-buy]');
  if (buy) { engine && engine.buyShopItem(buy.dataset.buy); return; }
  const race = event.target.closest('[data-race]');
  if (race) {
    state.build = { ...state.build, race: race.dataset.race };
    engine && engine.setPreviewBuild(state.build);
    saveBuild(state.build);
    state.dialog = null; render(); return;
  }
  const el = event.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  sound.unlock();
  if (act === 'start') {
    state.dialog = null; state.savedId = null; state.savedRun = false; screen = '';
    engine && engine.startNewRun();
  } else if (act === 'records') {
    state.scores = loadHighScores(); state.dialog = 'records'; render();
  } else if (act === 'records-close') { state.dialog = null; render(); }
  else if (act === 'races') { state.dialog = 'races'; render(); }
  else if (act === 'races-close') { state.dialog = null; render(); }
  else if (act === 'collection') { state.collectionTab = el.dataset.tab || 'fruits'; state.dialog = 'collection'; render(); }
  else if (act === 'collection-close') { state.dialog = null; render(); }
  else if (act === 'mute') { engine && engine.toggleMute(); }
  else if (act === 'pause') { engine && engine.setPhase('paused'); }
  else if (act === 'resume') { engine && engine.setPhase('playing'); }
  else if (act === 'restart') { autosaveIfNeeded(); state.savedId = null; state.savedRun = false; screen = ''; engine && engine.startNewRun(); }
  else if (act === 'title') { autosaveIfNeeded(); state.savedId = null; state.savedRun = false; state.dialog = null; screen = ''; engine && engine.returnToTitle(); state.build = loadBuild(); }
  else if (act === 'continue') { engine && engine.continueAfterShop(); }
});

ui.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form="score"]');
  if (!form) return;
  event.preventDefault();
  saveCurrentRun(new FormData(form).get('captain'));
});

function saveCurrentRun(rawName) {
  if (state.savedRun || !state.hud || !state.hud.lastRun) return;
  const run = state.hud.lastRun;
  if (!run.bounty) return;
  const name = String(rawName || loadCaptainName()).trim().toUpperCase().slice(0, 16) || 'CAPITÃO RELL';
  saveCaptainName(name);
  state.savedRun = true;
  state.scores = saveHighScore({ name, bounty: run.bounty, wave: run.wave, maxMulti: run.maxMulti, parries: run.parries, fruit: run.fruit, rank: run.rank });
  const match = state.scores.find((s) => s.isPlayer && s.name === name && s.bounty === run.bounty && s.wave === run.wave);
  state.savedId = match ? match.id : state.scores[0] && state.scores[0].id;
  sound.waveClear();
  screen = '';
  render();
}
function autosaveIfNeeded() {
  if (state.hud && state.hud.phase === 'gameover' && !state.savedRun) saveCurrentRun(loadCaptainName());
}

window.addEventListener('keydown', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
    if (event.code === 'Enter') { const form = target.closest('form'); if (form) form.requestSubmit(); }
    return;
  }
  if (event.repeat) return;
  const hud = state.hud; if (!hud) return;
  if (event.code === 'Escape' && state.dialog) { state.dialog = null; render(); return; }
  // Escape/P/M and combat keys are owned by the engine to avoid double handling.
  if (event.code === 'KeyM' || event.code === 'Escape' || event.code === 'KeyP') return;
  if (hud.phase === 'title') {
    if (state.dialog) return;
    if (event.target instanceof HTMLButtonElement) return;
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault(); state.savedId = null; state.savedRun = false; screen = ''; engine && engine.startNewRun();
    }
    return;
  }
  if ((hud.phase === 'gameover' || hud.phase === 'paused') && event.code === 'KeyR') {
    event.preventDefault(); autosaveIfNeeded(); state.savedId = null; state.savedRun = false; screen = ''; engine && engine.startNewRun();
  }
});

function attachJoystick() {
  const joy = ui.querySelector('#joy');
  const knob = ui.querySelector('#joyKnob');
  if (!joy || !knob) return;
  const inner = knob.querySelector('i');
  const stop = () => { joystickOrigin = null; knob.hidden = true; const resting = joy.querySelector('.touch-stick'); if (resting) resting.classList.remove('hidden'); engine && engine.setTouchMove(0, 0); };
  joy.addEventListener('pointerdown', (e) => {
    if (joystickOrigin) return;
    joystickOrigin = { id: e.pointerId, x: e.clientX, y: e.clientY };
    joy.setPointerCapture(e.pointerId);
    knob.hidden = false; knob.style.left = e.clientX + 'px'; knob.style.top = e.clientY + 'px';
    const resting = joy.querySelector('.touch-stick'); if (resting) resting.classList.add('hidden');
    engine && engine.setTouchMove(0, 0);
  });
  joy.addEventListener('pointermove', (e) => {
    if (!joystickOrigin || joystickOrigin.id !== e.pointerId) return;
    const dx = e.clientX - joystickOrigin.x, dy = e.clientY - joystickOrigin.y;
    const dist = Math.hypot(dx, dy) || 1, clamp = Math.min(42, dist);
    const angle = Math.atan2(dy, dx);
    inner.style.transform = `translate(${Math.cos(angle) * clamp}px, ${Math.sin(angle) * clamp}px)`;
    engine && engine.setTouchMove(Math.cos(angle) * clamp / 42, Math.sin(angle) * clamp / 42);
  });
  joy.addEventListener('pointerup', stop);
  joy.addEventListener('pointercancel', stop);
  ui.querySelectorAll('[data-touch]').forEach((button) => {
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault(); sound.unlock();
      const action = button.dataset.touch;
      if (action === 'slash') { if (slashPointer !== null) return; button.setPointerCapture(e.pointerId); slashPointer = e.pointerId; engine && engine.setTouchSlashHeld(true); }
      engine && engine.triggerTouchAction(action);
    });
    const release = () => { if (button.dataset.touch === 'slash') { slashPointer = null; engine && engine.setTouchSlashHeld(false); } };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', (e) => { if (e.detail === 0) engine && engine.triggerTouchAction(button.dataset.touch); });
  });
}

window.addEventListener('touchstart', () => { if (!state.isTouch) { state.isTouch = true; screen = ''; render(); } }, { passive: true, once: true });
document.addEventListener('touchmove', (e) => { if (e.target.closest && e.target.closest('.touch-move, .touch-actions')) e.preventDefault(); }, { passive: false });
window.addEventListener('beforeunload', () => { if (engine) engine.destroy(); });

boot();
