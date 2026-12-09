import { ARENAS } from './arenas.js';
import { FISTS, RACES, RACE_ORDER, WEAPONS } from './arsenal.js';
import { formatBounty } from './constants.js';
import { HEAVY_RECHARGE } from './difficulty.js';
import { FRUITS, FRUIT_ORDER } from './fruits.js';

const ICONS = {
  play: '<path d="m8 5 11 7-11 7Z"/>',
  trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0Z"/><path d="M7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4M12 13v5M8 21h8"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  skull: '<path d="M5 11a7 7 0 0 1 14 0v4l-2 1v3H7v-3l-2-1Z"/><circle cx="9" cy="11" r="1"/><circle cx="15" cy="11" r="1"/><path d="M10 17v2M14 17v2"/>',
  shield: '<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16M3 16h9a3 3 0 1 1-3 3"/>',
  crosshair: '<circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-4 1 2-5Z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9 10h5a2 2 0 0 1 0 4H9"/>',
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  store: '<path d="M4 9h16l-1-5H5ZM5 9v11h14V9M9 20v-6h6v6M3 9h18"/>',
  check: '<path d="m5 12 4 4 10-9"/>',
  book: '<path d="M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-3H4ZM20 5h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-3h5Z"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2Z"/>',
  zap: '<path d="m13 2-8 12h6l-1 8 9-13h-6Z"/>',
  feather: '<path d="M20 4C11 4 5 9 4 20c8 1 16-5 16-16Z"/><path d="M4 20 15 9"/>',
  waves: '<path d="M3 8c3-4 6 4 9 0s6 4 9 0M3 14c3-4 6 4 9 0s6 4 9 0M3 20c3-4 6 4 9 0s6 4 9 0"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9ZM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  flame: '<path d="M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 4 3"/>',
  arrow: '<path d="M5 19 19 5M10 5h9v9"/>',
};
const RACE_ICON = { human: 'user', mink: 'zap', skypiean: 'feather', fishman: 'waves', cyborg: 'cpu' };
const WEAPON_SHAPE = {
  daggers: '<path d="M5 20 14 10M11 21l9-9M7 17l-3-3 12-8 3 3-8 12Z"/>',
  blade: '<path d="M5 20 15 9l4-4 2 2-4 4-11 10-2 1Z"/><path d="M8 17l3 3"/>',
  spear: '<path d="M3 21 19 5M15 3l6 2-2 6"/><path d="M7 17l3 3"/>',
  axe: '<path d="M4 20 16 7M13 3c4-1 7 1 8 4l-8 5-3-3Z"/>',
  hammer: '<path d="M4 20 15 9M13 3h7v7h-7Z"/><path d="M10 9l5 5"/>',
  gun: '<path d="M4 12h13l3-4h-5M4 12v5h8v-5M8 12V9h5"/>',
  bow: '<path d="M6 3c8 4 8 14 0 18M6 12h14M17 9l3 3-3 3"/>',
  fist: '<path d="M6 11V7a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-4a2 2 0 0 1 4 0v9a4 4 0 0 1-4 4H9a5 5 0 0 1-5-5v-3a2 2 0 0 1 4 0"/>',
  whip: '<path d="M3 20C6 8 10 3 14 4c4 1 2 8-1 9-4 1-5-3-2-4M10 18l-3 3-2-2 3-3"/>',
  chakram: '<circle cx="12" cy="12" r="8"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  anchor: '<path d="M12 3v18M6 8h12M4 14c0 5 8 7 8 7s8-2 8-7M4 14l-2 3M4 14l3 3M20 14l2 3M20 14l-3 3"/>',
  trident: '<path d="M12 3v18M8 6v5a4 4 0 0 0 8 0V6M6 3v5M18 3v5"/>',
  star: '<path d="M12 2l2.7 7.2L22 12l-7.3 2.8L12 22l-2.7-7.2L2 12l7.3-2.8Z"/>',
};
const WEAPON_ICON = { daggers: 'blade', blade: 'blade', spear: 'spear', katana: 'blade', axe: 'axe', scythe: 'axe', tonfa: 'hammer', kanabo: 'hammer', cannon: 'gun', pistol: 'gun', gatling: 'gun', musket: 'gun', bow: 'bow', sling: 'star', shuriken: 'star', chakram: 'chakram', harpoon: 'spear', trident: 'trident', anchor: 'anchor', whip: 'whip', gauntlet: 'fist' };
const ACTION_ICONS = ['slash', 'heavy', 'parry', 'dash', 'spec', 'fruit', 'racial'];

export function svg(path, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[path] || path}</svg>`;
}
export function raceGlyph(race, cls = '') {
  return svg(RACE_ICON[race] || 'user', cls);
}
export function weaponGlyph(id, cls = '') {
  const w = WEAPONS[id] || FISTS;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="${w.color || 'currentColor'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WEAPON_SHAPE[WEAPON_ICON[w.icon] || 'blade']}</svg>`;
}
export function fruitGlyph(id, cls = '') {
  const f = FRUITS[id];
  if (!f) return '';
  const mark = f.family === 'logia' ? '<path d="M17 15c-3 5-10 2-9-3 1-4 6-4 7-1" fill="none" stroke="' + f.secondary + '" stroke-width="2" stroke-linecap="round"/>' : f.family === 'mythical' ? '<path d="M13 20c-5-2-4-9 1-10 3 2 1 6-1 4" fill="none" stroke="' + f.secondary + '" stroke-width="2" stroke-linecap="round"/>' : f.family === 'zoan' ? '<path d="M16 18l3-8 2 5zM8 18l-3-8-2 5z" fill="' + f.secondary + '"/>' : '<path d="M17 16c-3 3-8 0-6-3 2-3 6-1 5 2" fill="none" stroke="' + f.secondary + '" stroke-width="2.2" stroke-linecap="round"/>';
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C7 2 3 8 4 13c1 7 6 9 8 9s7-2 8-9c1-5-3-11-8-9Z" fill="${f.primary}" stroke="#101924" stroke-width="1.6"/><path d="M13 2c1-2 4-1 4 1" fill="none" stroke="#3d9a68" stroke-width="1.8" stroke-linecap="round"/>${mark}</svg>`;
}
export function actionIcon(id, hud) {
  if (id === 'slash') return hud.inventory.weapon ? weaponGlyph(hud.inventory.weapon, 'act-svg') : '<svg class="act-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11V7a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-4a2 2 0 0 1 4 0v9a4 4 0 0 1-4 4H9a5 5 0 0 1-5-5v-3a2 2 0 0 1 4 0"/></svg>';
  if (id === 'heavy') return svg('arrow', 'act-svg');
  if (id === 'parry') return svg('shield', 'act-svg');
  if (id === 'dash') return svg('wind', 'act-svg');
  if (id === 'spec') return svg('crosshair', 'act-svg');
  if (id === 'fruit') return fruitGlyph(hud.fruit, 'act-svg');
  return raceGlyph(hud.build.race, 'act-svg');
}
const fruit = (hud) => FRUITS[hud.fruit];
const weapon = (hud) => (hud.inventory && hud.inventory.weapon ? WEAPONS[hud.inventory.weapon] : FISTS);
const ratio = (v) => Math.max(0, Math.min(1, v || 0));
const secs = (n) => (n >= 1 ? Math.ceil(n) + 's' : n.toFixed(1).replace('.', ',') + 's');

export function titleHTML(state) {
  const build = state.build;
  const race = RACES[build.race];
  return `<section class="harbor" aria-label="Tela inicial">
    <img src="./game/assets/images/bounty-break-cover.webp" class="harbor-art" alt="" fetchpriority="high" draggable="false">
    <div class="harbor-shade"></div><div class="harbor-embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <header class="harbor-bar">
      <div class="harbor-brand">${brandMark()}<div><strong>BOUNTY BREAK</strong><small>ARENA PIRATA</small></div></div>
      <div class="harbor-tools">
        <button class="harbor-tool" data-act="records">${svg('trophy')}<span>Recordes</span></button>
        <button class="harbor-tool icon-only" data-act="mute" aria-label="${state.muted ? 'Ativar som' : 'Silenciar som'}" title="Som (M)">${svg(state.muted ? 'mute' : 'volume')}</button>
      </div>
    </header>
    <div class="harbor-content">
      <div class="harbor-hero">
        <div class="game-kicker harbor-kicker"><i></i>ARENA PIRATA <b></b> SOBREVIVÊNCIA</div>
        <h1 class="font-pirate harbor-title"><span>Bounty</span><span>Break</span></h1>
        <p>Comece só com seus punhos. Sobreviva, colete Berries e construa sua lenda na loja.</p>
        <button class="gold-action harbor-start" data-act="start">${svg('play')} Zarpar ${svg('chevron')}</button>
      </div>
      <div class="manifest">
        <div class="manifest-heading"><h2>Sua origem &amp; coleção</h2><i></i><span>ARQUIVO</span></div>
        <div class="manifest-row">
          <button class="manifest-item" data-act="races"><span class="manifest-icon">${raceGlyph(build.race)}</span><span><small>Raça</small><b>${race.name}</b></span>${svg('chevron', 'manifest-arrow')}</button>
          <button class="manifest-item" data-act="collection" data-tab="fruits"><span class="manifest-icon">${fruitGlyph(state.fruit || 'mera')}</span><span><small>God Fruits</small><b>36 poderes</b></span>${svg('chevron', 'manifest-arrow')}</button>
          <button class="manifest-item" data-act="collection" data-tab="weapons"><span class="manifest-icon">${weaponGlyph('cutlass')}</span><span><small>Arsenal</small><b>21 armas</b></span>${svg('chevron', 'manifest-arrow')}</button>
        </div>
      </div>
    </div>
    <footer class="harbor-foot"><span><span class="harbor-diamond"></span> GRAND LINE <i></i> ARENAS EM ROTAÇÃO</span><span class="harbor-key-hints"><kbd>WASD</kbd> Mover <kbd>J</kbd> Ataque <kbd>R</kbd> Forte <kbd>F</kbd> Fruta</span></footer>
  </section>`;
}
function brandMark() {
  return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 2 46 24 24 46 2 24Z" stroke="currentColor" stroke-width="1.2" opacity=".65"/><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width=".8"/><path d="M24 5 27 21 43 24 27 27 24 43 21 27 5 24 21 21Z" fill="currentColor" opacity=".2"/><path d="M24 12v23M20 19h8M15 25c0 6 4 10 9 10s9-4 9-10M15 25l-3 3M15 25l3 3M33 25l-3 3M33 25l3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}

export function hudHTML(hud, isTouch) {
  const w = weapon(hud), f = fruit(hud), race = RACES[hud.build.race];
  const actionMeta = [
    ['slash', 'J / M1', 'Ataque', w.name], ['heavy', 'R', 'Forte', 'Investida + golpe'],
    ['parry', 'E / M2', 'Haki', 'Defenda no brilho'], ['dash', 'ESPAÇO', 'Dash', hud.dashCharges + '/' + hud.maxDashCharges + ' cargas'],
    ['spec', 'Q', 'Q Spec', hud.inventory.weapon ? w.spec : 'Compre uma arma'], ['fruit', 'F', 'God Fruit', hud.inventory.fruit ? (hud.isAwakenedReady ? f.awakenedName : f.skillName) : 'Sem God Fruit'],
    ['racial', 'T', 'Raça', hud.build.race === 'mink' && hud.moonFull ? 'Sulong' : race.style],
  ];
  const actions = actionMeta.map(([id, key, label, detail]) =>
    `<div class="desktop-action" data-action="${id}"><kbd>${key}</kbd><div><b>${label}</b><small data-cd="${id}">${detail}</small></div><i></i></div>`).join('');
  const touch = [
    ['slash', 'Ataque', 'touch-slash'], ['heavy', 'Forte', 'touch-heavy'], ['parry', 'Haki', 'touch-parry'],
    ['dash', 'Dash', 'touch-dash'], ['spec', 'Q Spec', 'touch-spec'], ['fruit', 'Fruta', 'touch-fruit'], ['racial', 'Raça', 'touch-racial'],
  ].map(([id, label, cls]) => `<button type="button" class="touch-action ${cls}" data-touch="${id}" aria-label="${id === 'slash' ? 'Ataque básico' : label}" style="--action-color:${id === 'fruit' ? f.primary : id === 'racial' ? race.accent : id === 'parry' ? '#f38d9c' : '#e8ba74'}">${actionIcon(id, hud)}<span data-td="${id}">${label}</span></button>`).join('');
  return `<div class="battle-ui" data-map="${hud.map}">
    <header class="battle-top">
      <div class="battle-vitals battle-panel">
        <div class="battle-row vitals-top"><span>${svg('shield')} Vitalidade</span><b><span data-f="hp">${hud.hp}</span><small> / ${hud.maxHp}</small></b></div>
        <div class="combat-meter"><i data-f="hp-bar" style="background:linear-gradient(90deg,#79c39f,#63a284)"></i></div>
        <div class="battle-row dash-status">${svg('wind')}<div data-f="dash-pips"></div><small>Dash</small></div>
        <div class="battle-fruit"><span data-f="fruit-icon">${fruitGlyph(hud.fruit)}</span><div><div class="battle-row fruit-status"><span data-f="fruit-name"></span><b data-f="fruit-pct"></b></div><div class="combat-meter"><i data-f="fruit-bar"></i></div></div></div>
      </div>
      <div class="battle-location battle-panel"><span class="battle-berries" data-f="coins"></span>${svg('compass')}<div><strong data-f="arena"></strong><small>ONDA <span data-f="wave"></span> <i></i> ${svg('skull')} <span data-f="remaining"></span></small></div></div>
      <div class="battle-tally">
        <div class="battle-score battle-panel"><div class="score-copy"><span class="game-kicker">Recompensa</span><strong data-f="bounty"></strong></div><div class="score-multi" data-f="multi-ring"><span data-f="multi"></span></div></div>
        <div class="battle-tools"><button class="harbor-tool icon-only" data-act="pause" aria-label="Pausar jogo" title="Pausar (Esc)">${svg('pause')}</button>${isTouch ? '' : `<button class="harbor-tool icon-only" data-act="mute" aria-label="Som">${svg(hud.muted ? 'mute' : 'volume')}</button>`}</div>
      </div>
    </header>
    <div class="boss-bar battle-panel" data-f="boss" hidden><div class="battle-row"><span>${svg('skull')} <span data-f="boss-name"></span></span><b data-f="boss-hp"></b></div><div class="boss-move" data-f="boss-move"></div><div class="combat-meter"><i data-f="boss-bar"></i></div><div class="combat-meter boss-guard"><i data-f="boss-guard"></i></div><small class="boss-fury" data-f="boss-fury" hidden>${svg('flame')} Enfurecido</small></div>
    <div class="battle-banner" data-f="banner" hidden><span class="game-kicker"><i></i><span data-f="banner-kicker"></span><i></i></span><strong class="font-pirate" data-f="banner-title"></strong></div>
    <div class="battle-form" data-f="form" hidden></div>
    ${isTouch ? `<div class="touch-move" id="joy"><div class="touch-stick resting"><i></i></div></div><div class="touch-stick tracking" id="joyKnob" hidden><i></i></div><div class="touch-actions" aria-label="Controles de toque">${touch}</div>`
      : `<div class="battle-controls" aria-label="Controles do jogo">${actions}</div>`}
  </div>`;
}

export function updateHUD(hud, root) {
  const w = weapon(hud), f = fruit(hud), arena = ARENAS[hud.map] || ARENAS.naval;
  const set = (key, value) => { const el = root.querySelector(`[data-f="${key}"]`); if (el) el.textContent = value; };
  const meter = (key, value) => { const el = root.querySelector(`[data-f="${key}"]`); if (el) el.style.transform = `scaleX(${ratio(value)})`; };
  set('hp', hud.hp); set('hp-bar', '');
  meter('hp-bar', hud.hp / hud.maxHp);
  const hpBar = root.querySelector('[data-f="hp-bar"]');
  if (hpBar) hpBar.style.background = hud.hp / hud.maxHp > .49 ? 'linear-gradient(90deg,#79c39f,#63a284)' : hud.hp / hud.maxHp > .26 ? 'linear-gradient(90deg,#edba72,#cf8b48)' : 'linear-gradient(90deg,#eb7369,#bd4f50)';
  const pips = root.querySelector('[data-f="dash-pips"]');
  if (pips) { const parts = []; for (let i = 0; i < hud.maxDashCharges; i++) parts.push(`<i style="--dash-fill:${i < hud.dashCharges ? 1 : i === hud.dashCharges ? hud.dashRecharge : 0}"></i>`); pips.innerHTML = parts.join(''); }
  const iconEl = root.querySelector('[data-f="fruit-icon"]');
  if (iconEl && iconEl.dataset.id !== hud.fruit + hud.inventory.fruit) { iconEl.dataset.id = hud.fruit + hud.inventory.fruit; iconEl.innerHTML = fruitGlyph(hud.fruit); }
  if (iconEl) iconEl.style.cssText = hud.inventory.fruit ? '' : 'opacity:.35;filter:grayscale(1)';
  set('fruit-name', hud.inventory.fruit ? (hud.isAwakenedReady ? f.awakenedName : f.skillName) : 'Sem God Fruit');
  set('fruit-pct', hud.fruitCharge + '%'); meter('fruit-bar', hud.fruitCharge / 100);
  const fruitBar = root.querySelector('[data-f="fruit-bar"]');
  if (fruitBar) fruitBar.style.background = `linear-gradient(90deg,${f.primary},${f.secondary})`;
  set('coins', '◈ ' + hud.coins + ' Berries');
  set('arena', arena.name); set('wave', hud.wave); set('remaining', hud.enemiesRemaining);
  set('bounty', formatBounty(hud.bounty));
  set('multi', '×' + hud.multiplier.toFixed(1));
  const ring = root.querySelector('[data-f="multi-ring"]');
  if (ring) ring.style.setProperty('--bounty-ratio', hud.multiplierDecay);
  const boss = root.querySelector('[data-f="boss"]');
  if (boss) {
    boss.hidden = !hud.boss;
    if (hud.boss) {
      set('boss-name', hud.boss.name); set('boss-hp', hud.boss.hp); set('boss-move', hud.boss.move);
      meter('boss-bar', hud.boss.hp / hud.boss.maxHp); meter('boss-guard', hud.boss.maxGuard ? hud.boss.guard / hud.boss.maxGuard : 0);
      const fury = root.querySelector('[data-f="boss-fury"]'); if (fury) fury.hidden = hud.boss.hp > hud.boss.maxHp / 2;
    }
  }
  const banner = root.querySelector('[data-f="banner"]');
  if (banner) {
    banner.hidden = !hud.waveBanner;
    if (hud.waveBanner) {
      if (banner.dataset.key !== hud.waveBanner.text + hud.waveBanner.sub) {
        banner.dataset.key = hud.waveBanner.text + hud.waveBanner.sub;
        banner.classList.remove('replay'); void banner.offsetWidth; banner.classList.add('replay');
      }
      set('banner-kicker', hud.waveBanner.text); set('banner-title', hud.waveBanner.sub);
      if (hud.boss) banner.classList.add('with-boss'); else banner.classList.remove('with-boss');
    }
  }
  const form = root.querySelector('[data-f="form"]');
  if (form) {
    const text = hud.submerged ? 'Recife submerso' : hud.swimming ? 'Nadando' : hud.flying ? 'Em voo' : hud.formTime > 0 ? f.name + ' ativo' : hud.racialTime > 0 ? 'Estilo racial ativo' : '';
    form.hidden = !text; if (text) form.innerHTML = svg('flame') + '<span>' + text + '</span>';
  }
  const times = {
    slash: hud.reloadTimer, heavy: hud.heavyCooldown, parry: hud.parryCooldownRatio * .65, dash: hud.dashCharges > 0 ? 0 : 1,
    spec: hud.specCooldown, fruit: hud.inventory.fruit ? (hud.fruitCharge >= 50 ? 0 : 1) : 1, racial: hud.racialCooldown,
  };
  const details = {
    slash: hud.reloadTimer > 0 ? 'Recarregando' : w.name, heavy: 'Investida + golpe', parry: 'Defenda no brilho',
    dash: hud.dashCharges + '/' + hud.maxDashCharges + ' cargas', spec: hud.inventory.weapon ? w.spec : 'Compre uma arma',
    fruit: hud.inventory.fruit ? (hud.isAwakenedReady ? f.awakenedName : f.skillName) : 'Sem God Fruit', racial: hud.build.race === 'mink' && hud.moonFull ? 'Sulong' : RACES[hud.build.race].style,
  };
  ACTION_ICONS.forEach((id) => {
    const cd = root.querySelector(`[data-cd="${id}"]`); if (cd) cd.textContent = times[id] > 0 ? secs(times[id]) : details[id];
    const card = root.querySelector(`[data-action="${id}"]`); if (card) { const usable = id === 'fruit' ? Boolean(hud.inventory.fruit) : id === 'spec' ? Boolean(hud.inventory.weapon) : true; card.classList.toggle('cooling', times[id] > 0 || !usable); card.style.setProperty('--action-color', id === 'fruit' ? f.primary : '#e8ba74'); }
    const td = root.querySelector(`[data-td="${id}"]`); if (td) td.textContent = times[id] > 0 && id !== 'fruit' ? secs(times[id]) : (id === 'slash' ? 'Ataque' : id === 'heavy' ? 'Forte' : id === 'parry' ? 'Haki' : id === 'dash' ? 'Dash' : id === 'spec' ? 'Q Spec' : id === 'fruit' ? (hud.inventory.fruit ? hud.fruitCharge + '%' : 'Fruta') : 'Raça');
    const button = root.querySelector(`[data-touch="${id}"]`); if (button) {
      const usable = id === 'fruit' ? Boolean(hud.inventory.fruit) : id === 'spec' ? Boolean(hud.inventory.weapon) : true;
      button.classList.toggle('ready', times[id] <= 0 && usable);
      button.classList.toggle('cooling', times[id] > 0 || !usable);
      button.style.setProperty('--action-ratio', ratio(id === 'fruit' ? (hud.inventory.fruit ? hud.fruitCharge / 50 : 0) : 1 - (times[id] || 0)));
    }
  });
}

export function shopHTML(hud) {
  const items = hud.shop || [];
  const cards = items.map((item) => {
    const f = item.fruit ? FRUITS[item.fruit] : null, w = item.weapon ? WEAPONS[item.weapon] : null;
    const color = f ? f.primary : w ? (w.color || '#e8bd7b') : '#e8bd7b';
    const glyph = item.fruit ? fruitGlyph(item.fruit) : item.weapon ? weaponGlyph(item.weapon) : item.kind === 'ration' ? svg('heart') : svg('sparkle');
    const disabled = item.sold || hud.coins < item.price;
    return `<article class="shop-offer ${item.sold ? 'sold' : ''}" style="--offer-color:${color}">
      <div class="offer-topline"><span>${item.rarity}</span><span>${item.kind === 'weapon' ? 'Arma' : item.kind === 'fruit' ? 'God Fruit' : item.kind === 'upgrade' ? 'Melhoria' : 'Suprimento'}</span></div>
      <div class="offer-icon">${glyph}</div><h3>${item.name}</h3><p>${item.detail}</p>
      <button type="button" data-buy="${item.id}" ${disabled ? 'disabled' : ''} aria-label="Comprar ${item.name} por ${item.price} Berries">${item.sold ? svg('check') + ' Adquirido' : item.price === 0 ? svg('sparkle') + ' Recrutar grátis' : svg('coin') + item.price + '<span>Comprar</span>'}</button></article>`;
  }).join('');
  const inv = hud.inventory;
  return `<div class="screen-backdrop"><section class="shop-shell" role="dialog" aria-modal="true" aria-labelledby="shop-title">
    <header class="shop-head"><div class="shop-heading-icon">${svg('store')}</div><div><span class="game-kicker">PORTO SEGURO • ONDA ${hud.wave} CONCLUÍDA</span><h2 class="font-pirate" id="shop-title">Mercado do Corsário</h2></div><div class="shop-wallet">${svg('coin')}<strong>${hud.coins}</strong><span>Berries</span></div></header>
    <div class="shop-subhead">${svg('book')}<span>Escolha seu equipamento para a próxima onda. Você pode comprar vários itens.</span></div>
    <div class="shop-offers">${cards}</div>
    <footer class="shop-foot"><div class="shop-loadout"><span>Equipado:</span><b>${inv.weapon ? WEAPONS[inv.weapon].name : 'Punhos Livres'}</b><i></i><b>${inv.fruit ? FRUITS[inv.fruit].name : 'Sem fruta'}</b></div><button class="gold-action" type="button" data-act="continue">Navegar para onda ${hud.wave + 1} ${svg('chevron')}</button></footer>
  </section></div>`;
}

export function pauseHTML(hud) {
  return `<div class="screen-backdrop"><section class="sheet pause-sheet" role="dialog" aria-modal="true" aria-labelledby="pause-title">
    <div class="sheet-heading"><span class="game-kicker">Âncora lançada</span><h2 class="font-pirate" id="pause-title">Pausado</h2></div>
    <div class="sheet-summary"><span>${fruitGlyph(hud.fruit, 'sum-icon')}<b>Onda ${hud.wave}<small>${hud.inventory.fruit ? FRUITS[hud.fruit].name : 'Sem God Fruit'}</small></b></span><span><small>Recompensa</small><b>฿ ${formatBounty(hud.bounty)}</b></span></div>
    <div class="sheet-actions"><button class="gold-action" data-act="resume">${svg('play')} Continuar <small>(ESC)</small></button><button class="dark-btn" data-act="restart">Reiniciar <small>(R)</small></button>
      <div class="sheet-grid"><button class="light-btn" data-act="mute">${svg(hud.muted ? 'mute' : 'volume')} ${hud.muted ? 'Som desligado' : 'Som ligado'}</button><button class="light-btn" data-act="title">Menu inicial</button></div></div>
    <div class="sheet-controls">
      <div><span>Mover</span><b>WASD / setas</b></div><div><span>Ataque</span><b>M1 / J</b></div><div><span>Defesa Haki</span><b>M2 / E</b></div><div><span>Dash</span><b>ESPAÇO</b></div>
      <div><span>Ataque forte</span><b>R</b></div><div><span>Q Spec</span><b>Q</b></div><div><span>God Fruit</span><b>F</b></div><div><span>Raça</span><b>T</b></div>
    </div></section></div>`;
}

export function gameOverHTML(hud, scores, savedId) {
  const run = hud.lastRun || {};
  const f = fruit(hud);
  const board = scores.map((entry, i) => `<div class="record-row ${entry.id === savedId ? 'mine' : ''}"><b>${i + 1}</b>${fruitGlyph(entry.fruit, 'record-icon')}<span><strong>${escapeHTML(entry.name)}</strong><small>${entry.rank} · Onda ${entry.wave} · ×${Number(entry.maxMulti).toFixed(1)} · ${entry.parries} defesas</small></span><em>฿ ${formatBounty(entry.bounty)}</em></div>`).join('');
  return `<div class="screen-backdrop"><section class="wanted-sheet" role="dialog" aria-modal="true" aria-labelledby="wanted-title">
    <div class="sheet-heading wanted-head"><span class="game-kicker">Vivo ou morto</span><h2 class="font-pirate" id="wanted-title">Procurado</h2>${run.isNewRecord ? '<span class="stamp red">Novo recorde!</span>' : savedId ? '<span class="stamp green">Registrado!</span>' : ''}</div>
    <div class="wanted-tabs"><button data-gtab="poster" class="active">Cartaz</button><button data-gtab="board">Recordes</button></div>
    <div data-gpanel="poster">
      <div class="wanted-portrait"><div class="wanted-crest">${brandMark()}</div><div><span class="game-kicker">${run.rank || 'ROOKIE'}</span><strong class="font-pirate">${escapeHTML(getCaptainName())}</strong><small>${f.name} · Onda ${run.wave || 1}</small></div>${fruitGlyph(hud.fruit, 'wanted-fruit')}</div>
      <div class="wanted-bounty"><span>Recompensa final</span><strong>฿ ${formatBounty(run.bounty || 0)}</strong></div>
      <div class="wanted-stats"><div><b>×${Number(run.maxMulti || 1).toFixed(1)}</b><small>Pico</small></div><div><b>${run.parries || 0}</b><small>Defesas</small></div><div><b>${run.splashKOs || 0}</b><small>Arremessos</small></div><div><b>${run.kills || 0}</b><small>Derrotados</small></div></div>
      <form class="wanted-save" data-form="score"><input name="captain" maxlength="16" aria-label="Nome do capitão" placeholder="NOME DO CAPITÃO" value="${escapeHTML(getCaptainName())}" ${savedId ? 'disabled' : ''}><button class="gold-action" type="submit" ${savedId || !run.bounty ? 'disabled' : ''}>${savedId ? svg('check') + ' Salvo' : 'Registrar'}</button></form>
    </div>
    <div data-gpanel="board" hidden><div class="records-list">${board || '<p class="empty">Ainda não há recordes.</p>'}</div></div>
    <div class="wanted-actions"><button class="gold-action" data-act="restart">Jogar de novo <small>(R)</small></button><button class="light-btn" data-act="title">Voltar ao menu</button></div>
  </section></div>`;
}

export function recordsHTML(scores) {
  const board = scores.map((e, i) => `<div class="record-row ${e.isPlayer ? 'mine' : ''}"><b>${i + 1}</b>${fruitGlyph(e.fruit, 'record-icon')}<span><strong>${escapeHTML(e.name)}</strong><small>${e.rank} · Onda ${e.wave} · ×${Number(e.maxMulti).toFixed(1)} · ${e.parries} defesas</small></span><em>฿ ${formatBounty(e.bounty)}</em></div>`).join('');
  return `<div class="screen-backdrop" data-close><section class="sheet records-sheet" role="dialog" aria-modal="true" aria-labelledby="records-title"><header class="sheet-heading"><span class="game-kicker">Mais procurados da Grand Line</span><h2 class="font-pirate" id="records-title">Recordes</h2></header><div class="records-list">${board || '<p class="empty">Nenhum recorde ainda. Zarpe e faça história.</p>'}</div><button class="gold-action sheet-wide" data-act="records-close">Voltar ao convés</button></section></div>`;
}

export function racesHTML(build) {
  const cards = RACE_ORDER.map((id) => { const r = RACES[id]; return `<button class="race-option ${build.race === id ? 'selected' : ''}" data-race="${id}"><span class="race-icon">${raceGlyph(id)}</span><span class="race-copy"><strong>${r.name}</strong><small>${r.style}</small><p>${r.description}</p></span>${build.race === id ? svg('check', 'race-check') : svg('chevron', 'race-check')}</button>`; }).join('');
  return `<div class="screen-backdrop" data-close><section class="sheet races-sheet" role="dialog" aria-modal="true" aria-labelledby="races-title"><header class="sheet-heading"><span class="game-kicker">Origem do capitão</span><h2 class="font-pirate" id="races-title">Escolha sua raça</h2></header><div class="races-list">${cards}</div><button class="gold-action sheet-wide" data-act="races-close">Concluir</button></section></div>`;
}

export function collectionHTML(tab) {
  const list = tab === 'fruits'
    ? FRUIT_ORDER.map((id) => { const f = FRUITS[id]; return `<div class="catalog-item">${fruitGlyph(id, 'catalog-icon')}<span><strong>${f.name}</strong><small>${f.title} • ${f.skillName}</small><p>${f.tag}</p></span><em>${f.awakenedName}</em></div>`; }).join('')
    : Object.keys(WEAPONS).map((id) => { const w = WEAPONS[id]; return `<div class="catalog-item">${weaponGlyph(id, 'catalog-icon')}<span><strong>${w.name}</strong><small>${w.class}${w.unique ? ' • Unique' : ''} • ${w.spec}</small><p>${w.specHint}</p></span><em>Q: ${w.specRange}</em></div>`; }).join('');
  return `<div class="screen-backdrop" data-close><section class="sheet catalog-sheet" role="dialog" aria-modal="true" aria-labelledby="catalog-title"><header class="sheet-heading"><span class="game-kicker">Coleção encontrada no mercado</span><h2 class="font-pirate" id="catalog-title">${tab === 'fruits' ? '36 God Fruits' : '21 armas'}</h2></header>
    <div class="catalog-tabs"><button data-ctab="fruits" class="${tab === 'fruits' ? 'active' : ''}">God Fruits</button><button data-ctab="weapons" class="${tab === 'weapons' ? 'active' : ''}">Arsenal</button></div><div class="catalog-list">${list}</div><button class="gold-action sheet-wide" data-act="collection-close">Concluir</button></section></div>`;
}

export function escapeHTML(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
export function getCaptainName() {
  try { return (localStorage.getItem('bounty_break_captain_v1') || 'CAPITÃO RELL').toUpperCase(); } catch (e) { return 'CAPITÃO RELL'; }
}
export { ratio, secs };
