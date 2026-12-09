import { sound } from './audio.js';
import { ARENAS, clampArena, nextArenaGoal, onArena, shuffleArenas, waveStartsArena } from './arenas.js';
import { minkMoon, RACES, WEAPONS, WEAPON_CLASSES, FISTS } from './arsenal.js';
import { bossForWave, BOSSES } from './bosses.js';
import { EMPTY_INVENTORY, generateShop } from './shop.js';
import { castFruitSignature, castWeaponSignature } from './signature-moves.js';
import { BARREL_SPOTS, BOSS_NAMES, formatBountyCompact, FRUITS, getBountyRank, } from './constants.js';
import { BOSS_ENRAGE_THRESHOLD, enemyStats, HEAVY_RECHARGE, PARRY_RECHARGE } from './difficulty.js';
import { ArenaRenderer } from './renderer.js';
import { getBestBounty, loadBuild, loadSavedFruit, saveBuild, saveFruit } from './storage.js';
const MAX_PARTICLES = 220;
const MAX_DECALS = 26;
const MAX_TEXTS = 28;
const PERFECT_PARRY_WINDOW = 0.24;
const PARRY_DURATION = 0.36;
export class BountyBreakEngine {
    constructor(canvas, onHudUpdate) {
        this.rafId = null;
        this.lastFrameTime = 0;
        this.needsDraw = true;
        this.motionScale = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.24 : 1;
        this.width = 1280;
        this.height = 720;
        this.dpr = 1;
        this.resolution = 1;
        this.sampleFrames = 0;
        this.slowFrames = 0;
        // Game State
        this.phase = 'title';
        this.time = 0;
        this.hitstopTimer = 0;
        this.slowMoTimer = 0;
        this.nextId = 1;
        this.swingId = 1;
        this.inventory = EMPTY_INVENTORY();
        this.coins = 0;
        this.shopOffers = null;
        this.pendingWave = 0;
        this.skills = [];
        this.scheduled = [];
        this.autoAttackTimer = 0;
        // Score & Bounty progression
        this.bounty = 0;
        this.multiplier = 1.0;
        this.maxMulti = 1.0;
        this.multiplierDecayTimer = 0;
        this.maxDecayDuration = 4.6;
        this.combo = 0;
        this.maxCombo = 0;
        this.kills = 0;
        this.parries = 0;
        this.splashKOs = 0;
        this.fruitCasts = 0;
        this.deflectedKills = 0;
        this.currentRankTitle = 'ROOKIE';
        this.lastRun = null;
        // Wave director
        this.wave = 1;
        this.arena = ARENAS.naval;
        this.route = [];
        this.exploredReefs = new Set();
        this.moonFull = minkMoon().full;
        this.moonCheck = 0;
        this.spawnQueue = [];
        this.waveClearCooldown = 0;
        this.waveBanner = null;
        // Tutorial whisper flags
        this.hasUsedSlash = false;
        this.hasUsedParry = false;
        this.hasUsedDash = false;
        this.hasUsedFruit = false;
        // HUD micro-pop counters
        this.parryFlashTick = 0;
        this.bountyPopTick = 0;
        this.hurtFlashTick = 0;
        this.hudEmitTimer = 0;
        this.enemies = [];
        this.projectiles = [];
        this.barrels = [];
        this.pickups = [];
        this.slashArcs = [];
        this.shockwaves = [];
        this.lightning = [];
        this.glassCracks = [];
        this.fireZones = [];
        this.skyBeams = [];
        this.afterimages = [];
        this.particles = [];
        this.decals = [];
        this.floatingTexts = [];
        this.seagulls = [];
        // Camera & Juice
        this.cameraX = 0;
        this.cameraY = 0;
        this.cameraZoom = 1;
        this.zoomPunch = 0;
        this.shakeTrauma = 0;
        this.shakeX = 0;
        this.shakeY = 0;
        this.hakiFlash = 0;
        this.hurtVignette = 0;
        this.awakenedFlash = 0;
        this.awakenedColor = '#ff511a';
        // Input State
        this.keys = new Set();
        this.mouseScreenX = 0;
        this.mouseScreenY = 0;
        this.mouseWorldX = 120;
        this.mouseWorldY = 0;
        this.mouseDownLeft = false;
        this.inputMode = 'keyboard';
        this.touchMoveX = 0;
        this.touchMoveY = 0;
        this.touchSlashHeld = false;
        this.canvas = canvas;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx)
            throw new Error('Could not initialize 2D canvas context');
        this.ctx = ctx;
        this.renderer = new ArenaRenderer();
        this.onHudUpdate = onHudUpdate;
        const savedFruit = loadSavedFruit();
        this.player = this.createPlayer(savedFruit);
        this.initSeagulls();
        this.spawnInitialBarrels();
        this.boundResize = this.handleResize.bind(this);
        this.boundKeyDown = this.handleKeyDown.bind(this);
        this.boundKeyUp = this.handleKeyUp.bind(this);
        this.boundMouseMove = this.handleMouseMove.bind(this);
        this.boundMouseDown = this.handleMouseDown.bind(this);
        this.boundMouseUp = this.handleMouseUp.bind(this);
        this.boundContextMenu = (e) => e.preventDefault();
        this.boundBlur = this.handleBlur.bind(this);
        this.handleResize();
        this.attachListeners();
        this.emitHud(true);
    }
    createCape(x, y, count = 5) {
        const nodes = [];
        for (let i = 0; i < count; i++) {
            nodes.push({ x: x - i * 8, y: y + i * 2 });
        }
        return nodes;
    }
    createPlayer(fruit, build = loadBuild()) {
        const hp = RACES[build.race].hp;
        return {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            facing: 0.2,
            radius: 17,
            hp,
            maxHp: hp,
            fruit,
            fruitCharge: 75,
            armed: true,
            build,
            specCooldown: 0,
            heavyCooldown: 0,
            racialCooldown: 0,
            reloadTimer: 0,
            dashSpeed: 880,
            advance: null,
            form: null,
            traitTimer: 0,
            racialTimer: 0,
            sulong: false,
            reviveUsed: false,
            swimming: false,
            submerged: false,
            flight: 0,
            dashCharges: 2,
            maxDashCharges: 2,
            dashRecharge: 0,
            dashTimer: 0,
            dashDirX: 1,
            dashDirY: 0,
            invulnTimer: 0,
            hurtFlash: 0,
            comboStep: 0,
            comboResetTimer: 0,
            attackTimer: 0,
            attackDuration: 0.16,
            attackCooldown: 0,
            attackAngle: 0,
            attackSwingDir: 1,
            parryTimer: 0,
            parryDuration: PARRY_DURATION,
            parryCooldown: 0,
            parryBurstFlash: 0,
            castTimer: 0,
            castDuration: 0.25,
            walkCycle: 0,
            scaleX: 1,
            scaleY: 1,
            cape: this.createCape(0, 0, 5),
            bufferedAction: null,
            bufferTimer: 0,
        };
    }
    weaponConfig() {
        return this.inventory.weapon ? WEAPONS[this.inventory.weapon] : FISTS;
    }
    fruitLevelScale() {
        return 1 + (this.inventory.fruitLevel - 1) * 0.2;
    }
    addSkill(shape, x, y, radius, life, color, secondary, angle = 0, followPlayer = false, index = 0) {
        if (this.skills.length >= 70)
            this.skills.shift();
        this.skills.push({ id: this.nextId++, shape, x, y, radius, life, maxLife: life, color, secondary, angle, followPlayer, spin: shape === 'scythe' || shape === 'chakram' ? 0.4 : 0, index });
    }
    schedule(delay, run) {
        this.scheduled.push({ time: delay, run });
    }
    nearestEnemy(range = 9999, angle) {
        let best;
        let score = range;
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0 || enemy.overboard || enemy.state === 'spawn')
                continue;
            const dist = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
            const diff = angle === undefined ? 0 : Math.abs(this.normalizeAngle(Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x) - angle));
            if (dist < score && diff < 1.15) {
                best = enemy;
                score = dist;
            }
        }
        return best;
    }
    initSeagulls() {
        this.seagulls = [];
        for (let i = 0; i < 4; i++) {
            this.seagulls.push({
                x: -750 + i * 440,
                y: -380 + (i % 3) * 260,
                vx: 46 + (i % 2) * 18,
                vy: 12 + ((i + 1) % 3) * 6,
                wingPhase: i * 1.9,
                scale: 0.8 + (i % 3) * 0.15,
            });
        }
    }
    spawnInitialBarrels() {
        this.barrels = [];
        const chosen = [0, 1, 2, 3, 4, 5];
        for (const idx of chosen) {
            const spot = BARREL_SPOTS[idx];
            if (!onArena(this.arena, spot.x, spot.y, 19))
                continue;
            this.barrels.push({
                id: this.nextId++,
                x: spot.x,
                y: spot.y,
                radius: 17,
                hp: 1,
                hitFlash: 0,
                fuseTimer: 0,
                exploded: false,
            });
        }
    }
    replenishBarrels() {
        const alive = this.barrels.filter((b) => !b.exploded);
        this.barrels = alive;
        for (const spot of BARREL_SPOTS) {
            if (this.barrels.length >= 5)
                break;
            if (!onArena(this.arena, spot.x, spot.y, 19))
                continue;
            const occupied = this.barrels.some((b) => Math.hypot(b.x - spot.x, b.y - spot.y) < 55);
            const nearPlayer = Math.hypot(this.player.x - spot.x, this.player.y - spot.y) < 95;
            if (!occupied && !nearPlayer && Math.random() < 0.65) {
                this.barrels.push({
                    id: this.nextId++,
                    x: spot.x,
                    y: spot.y,
                    radius: 17,
                    hp: 1,
                    hitFlash: 0,
                    fuseTimer: 0,
                    exploded: false,
                });
            }
        }
    }
    attachListeners() {
        window.addEventListener('resize', this.boundResize);
        window.addEventListener('keydown', this.boundKeyDown, { passive: false });
        window.addEventListener('keyup', this.boundKeyUp);
        window.addEventListener('mousemove', this.boundMouseMove);
        this.canvas.addEventListener('mousedown', this.boundMouseDown);
        window.addEventListener('mouseup', this.boundMouseUp);
        this.canvas.addEventListener('contextmenu', this.boundContextMenu);
        window.addEventListener('blur', this.boundBlur);
    }
    destroy() {
        if (this.rafId !== null)
            cancelAnimationFrame(this.rafId);
        window.removeEventListener('resize', this.boundResize);
        window.removeEventListener('keydown', this.boundKeyDown);
        window.removeEventListener('keyup', this.boundKeyUp);
        window.removeEventListener('mousemove', this.boundMouseMove);
        this.canvas.removeEventListener('mousedown', this.boundMouseDown);
        window.removeEventListener('mouseup', this.boundMouseUp);
        this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
        window.removeEventListener('blur', this.boundBlur);
    }
    startLoop() {
        this.lastFrameTime = performance.now();
        const tick = (now) => {
            const rawDt = (now - this.lastFrameTime) / 1000;
            this.lastFrameTime = now;
            const clampedDt = Math.min(0.05, Math.max(0.001, rawDt));
            this.adaptResolution(rawDt);
            this.update(clampedDt);
            if (this.needsDraw || this.phase === 'playing' || this.phase === 'gameover') {
                this.draw();
                this.needsDraw = false;
            }
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    }
    handleResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
        this.cameraZoom = this.getTargetZoom();
        this.resizeBuffer();
    }
    resizeBuffer() {
        const scale = Math.min(this.width < 850 ? 1.65 : 1.9, window.devicePixelRatio || 1, Math.sqrt(1520000 / (this.width * this.height)));
        this.dpr = scale * this.resolution;
        this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
        this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
        this.needsDraw = true;
    }
    adaptResolution(dt) {
        if (this.phase !== 'playing' || dt > 0.10)
            return;
        this.sampleFrames++;
        if (dt > 0.024)
            this.slowFrames++;
        if (this.sampleFrames < 55)
            return;
        const ratio = this.slowFrames / this.sampleFrames;
        if (ratio > 0.32 && this.resolution > 0.63) {
            this.resolution = Math.max(0.63, this.resolution * 0.83);
            this.resizeBuffer();
        }
        this.sampleFrames = this.slowFrames = 0;
    }
    getTargetZoom() {
        // Frame the central island deck + bridges generously across desktop, tablet, and phone screens
        const isPortrait = this.height > this.width;
        if (this.phase === 'title') {
            return isPortrait
                ? Math.max(0.56, Math.min(0.85, this.width / 720))
                : Math.max(0.75, Math.min(1.16, Math.min(this.width / 1180, this.height / 660)));
        }
        if (isPortrait) {
            return Math.max(0.56, Math.min(0.82, this.width / 660));
        }
        const base = Math.min(this.width / 1060, this.height / 620);
        return Math.max(0.68, Math.min(1.18, base));
    }
    handleBlur() {
        this.keys.clear();
        this.mouseDownLeft = false;
        this.touchSlashHeld = false;
        if (this.phase === 'playing') {
            this.setPhase('paused');
        }
    }
    isTypingInInput(target) {
        if (!target || !(target instanceof HTMLElement))
            return false;
        const tag = target.tagName.toLowerCase();
        return tag === 'input' || tag === 'textarea' || target.isContentEditable;
    }
    handleKeyDown(e) {
        if (this.isTypingInInput(e.target))
            return;
        sound.unlock();
        const code = e.code;
        if (this.phase === 'playing' && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
            e.preventDefault();
        }
        if (code === 'KeyM') {
            if (!e.repeat)
                this.toggleMute();
            return;
        }
        if (code === 'Escape' || code === 'KeyP') {
            if (e.repeat)
                return;
            if (this.phase === 'playing') {
                this.setPhase('paused');
            }
            else if (this.phase === 'paused') {
                this.setPhase('playing');
            }
            return;
        }
        if (this.phase !== 'playing')
            return;
        const wasDown = this.keys.has(code);
        this.keys.add(code);
        if (['KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'KeyX', 'KeyC', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
            this.inputMode = 'keyboard';
        }
        if (wasDown)
            return;
        if (code === 'KeyJ' || code === 'KeyZ') {
            this.queueAction('slash');
        }
        else if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
            this.queueAction('dash');
        }
        else if (code === 'KeyK' || code === 'KeyE' || code === 'KeyX') {
            this.queueAction('parry');
        }
        else if (code === 'KeyF' || code === 'KeyL' || code === 'KeyC') {
            this.queueAction('fruit');
        }
        else if (code === 'KeyR') {
            this.queueAction('heavy');
        }
        else if (code === 'KeyQ') {
            this.queueAction('spec');
        }
        else if (code === 'KeyT') {
            this.queueAction('racial');
        }
    }
    handleKeyUp(e) {
        this.keys.delete(e.code);
    }
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseScreenX = e.clientX - rect.left;
        this.mouseScreenY = e.clientY - rect.top;
        if (this.phase === 'playing') {
            this.inputMode = 'mouse';
        }
        this.updateMouseWorld();
    }
    handleMouseDown(e) {
        sound.unlock();
        if (this.phase !== 'playing')
            return;
        this.inputMode = 'mouse';
        const rect = this.canvas.getBoundingClientRect();
        this.mouseScreenX = e.clientX - rect.left;
        this.mouseScreenY = e.clientY - rect.top;
        this.updateMouseWorld();
        if (e.button === 0) {
            this.mouseDownLeft = true;
            this.queueAction('slash');
        }
        else if (e.button === 2) {
            e.preventDefault();
            this.queueAction('parry');
        }
        else if (e.button === 1) {
            e.preventDefault();
            this.queueAction('fruit');
        }
    }
    handleMouseUp(e) {
        if (e.button === 0) {
            this.mouseDownLeft = false;
        }
    }
    updateMouseWorld() {
        this.mouseWorldX = (this.mouseScreenX - this.width / 2) / this.cameraZoom + this.cameraX;
        this.mouseWorldY = (this.mouseScreenY - this.height / 2) / this.cameraZoom + this.cameraY;
    }
    // Public Touch / UI Controls API
    setTouchMove(nx, ny) {
        this.inputMode = 'touch';
        this.touchMoveX = nx;
        this.touchMoveY = ny;
    }
    triggerTouchAction(action) {
        sound.unlock();
        this.inputMode = 'touch';
        if (this.phase !== 'playing')
            return;
        this.queueAction(action);
    }
    setTouchSlashHeld(held) {
        this.inputMode = 'touch';
        this.touchSlashHeld = held;
    }
    setPreviewFruit(fruit) {
        if (this.phase !== 'title')
            return;
        sound.unlock();
        const changed = this.player.fruit !== fruit;
        this.player.fruit = fruit;
        saveFruit(fruit);
        if (changed) {
            this.needsDraw = true;
            sound.uiClick();
        }
        this.emitHud(true);
    }
    setPreviewBuild(build) {
        if (this.phase !== 'title')
            return;
        sound.unlock();
        sound.uiClick();
        this.player = this.createPlayer(this.player.fruit, build);
        this.needsDraw = true;
        saveBuild(build);
        this.emitHud(true);
    }
    toggleMute() {
        sound.unlock();
        const m = sound.toggleMute();
        this.emitHud(true);
        return m;
    }
    setPhase(phase) {
        sound.unlock();
        this.phase = phase;
        this.needsDraw = true;
        this.keys.clear();
        this.mouseDownLeft = false;
        this.touchSlashHeld = false;
        this.touchMoveX = 0;
        this.touchMoveY = 0;
        this.player.bufferedAction = null;
        this.player.bufferTimer = 0;
        this.emitHud(true);
    }
    returnToTitle() {
        sound.uiClick();
        this.phase = 'title';
        this.needsDraw = true;
        this.enemies = [];
        this.projectiles = [];
        this.pickups = [];
        this.slashArcs = [];
        this.fireZones = [];
        this.skyBeams = [];
        this.lightning = [];
        this.glassCracks = [];
        this.decals = [];
        this.floatingTexts = [];
        this.wave = 1;
        this.arena = ARENAS.naval;
        this.renderer.setArena(this.arena);
        this.waveBanner = null;
        this.player = this.createPlayer(loadSavedFruit());
        this.spawnInitialBarrels();
        this.cameraX = 0;
        this.cameraY = 0;
        this.emitHud(true);
    }
    startNewRun() {
        sound.unlock();
        sound.uiClick();
        this.phase = 'playing';
        this.inventory = EMPTY_INVENTORY();
        this.coins = 0;
        this.shopOffers = null;
        this.pendingWave = 0;
        this.skills = [];
        this.scheduled = [];
        this.autoAttackTimer = 0.25;
        this.keys.clear();
        this.inputMode = 'keyboard';
        this.touchMoveX = 0;
        this.touchMoveY = 0;
        this.touchSlashHeld = false;
        this.mouseDownLeft = false;
        this.hitstopTimer = 0;
        this.slowMoTimer = 0;
        this.bounty = 0;
        this.multiplier = 1.0;
        this.maxMulti = 1.0;
        this.multiplierDecayTimer = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.kills = 0;
        this.parries = 0;
        this.splashKOs = 0;
        this.fruitCasts = 0;
        this.deflectedKills = 0;
        this.currentRankTitle = 'ROOKIE';
        this.lastRun = null;
        this.hasUsedSlash = this.hasUsedParry = this.hasUsedDash = this.hasUsedFruit = false;
        this.route = shuffleArenas();
        this.moonFull = minkMoon().full;
        this.moonCheck = 0;
        this.enemies = [];
        this.projectiles = [];
        this.pickups = [];
        this.slashArcs = [];
        this.shockwaves = [];
        this.lightning = [];
        this.glassCracks = [];
        this.fireZones = [];
        this.skyBeams = [];
        this.afterimages = [];
        this.particles = [];
        this.decals = [];
        this.floatingTexts = [];
        this.hakiFlash = 0;
        this.hurtVignette = 0;
        this.awakenedFlash = 0;
        this.shakeTrauma = 0;
        this.zoomPunch = 0.08;
        this.player = this.createPlayer(loadSavedFruit());
        this.player.armed = false;
        this.player.fruitCharge = 0;
        this.cameraX = 0;
        this.cameraY = 0;
        this.startWave(1);
        this.emitHud(true);
    }
    queueAction(action) {
        this.player.bufferedAction = action;
        this.player.bufferTimer = 0.16;
    }
    // ==================== WAVE DIRECTOR ====================
    startWave(waveNum) {
        const newArena = waveStartsArena(waveNum);
        if (newArena)
            this.travelToArena();
        this.wave = waveNum;
        this.spawnQueue = [];
        this.waveClearCooldown = 0;
        const isBossWave = waveNum % 3 === 0;
        const waveTitle = isBossWave ? `ONDA ${waveNum} / CHEFE` : `ONDA ${waveNum}`;
        const waveSub = newArena
            ? this.arena.name
            : isBossWave
                ? BOSS_NAMES[(Math.floor(waveNum / 3) - 1) % BOSS_NAMES.length]
                : waveNum === 2
                    ? 'Atiradores nos flancos'
                    : this.arena.faction === 'marine' ? 'Avanço da Marinha' : 'Piratas rivais à vista';
        this.waveBanner = { text: waveTitle, sub: waveSub, timer: 2.3 };
        if (!newArena) {
            this.replenishBarrels();
        }
        // Spawn compositions tuned for thrilling flow
        if (waveNum === 1) {
            // Immediate action right near the player!
            this.queueEnemy('ensign', 0.05, 145, -31);
            this.queueEnemy('ensign', 0.28, -169, -65);
            this.queueEnemy('ensign', 0.53, 20, 145);
            this.queueEnemy('ensign', 1.85, -240, 103);
            this.queueEnemy('marksman', 2.1, 249, 93);
        }
        else if (waveNum === 2) {
            this.queueEnemy('ensign', 0.1, -210, -100);
            this.queueEnemy('ensign', 0.15, 210, -100);
            this.queueEnemy('marksman', 0.3, -318, -72);
            this.queueEnemy('marksman', 0.54, 337, 72);
            this.queueEnemy('brute', 0.9, 0, -220);
            this.queueEnemy('ensign', 1.5, -180, 130);
            this.queueEnemy('ensign', 1.7, 190, 130);
        }
        else {
            const total = isBossWave ? Math.min(5, 2 + Math.floor(waveNum / 6)) : Math.min(18, 4 + Math.floor(waveNum * 1.32));
            if (isBossWave) {
                this.queueEnemy('boss', 0.32, this.player.x > 100 ? -165 : 165, -145);
                sound.bossSpawn();
                this.addTrauma(0.42);
            }
            for (let i = 0; i < total; i++) {
                const delay = (isBossWave ? 2.6 : 0) + (i < 3 ? 0.1 + i * 0.12 : 0.65 + (i - 3) * Math.max(0.28, 0.72 - waveNum * 0.03));
                const r = Math.random();
                let kind = 'ensign';
                if (waveNum >= 4 && r > (this.arena.faction === 'pirate' ? 0.75 : 0.86))
                    kind = 'assassin';
                else if (r > (this.arena.faction === 'pirate' ? 0.55 : 0.70))
                    kind = 'brute';
                else if (r > (this.arena.faction === 'marine' ? 0.29 : 0.40))
                    kind = 'marksman';
                const pos = this.pickEnemySpawnPoint(kind);
                this.queueEnemy(kind, delay, pos.x, pos.y);
            }
        }
        // Equipment comes from the between-wave market, not pre-equipped menu choices.
    }
    travelToArena() {
        if (this.route.length === 0)
            this.route = shuffleArenas(this.arena.id);
        this.arena = ARENAS[this.route.shift()];
        this.renderer.setArena(this.arena);
        this.player.x = this.player.y = this.player.vx = this.player.vy = 0;
        this.player.cape = this.createCape(0, 0);
        this.player.advance = null;
        this.player.dashTimer = 0;
        this.player.swimming = this.player.submerged = false;
        this.cameraX = this.cameraY = 0;
        this.enemies = [];
        this.projectiles = [];
        this.pickups = [];
        this.fireZones = [];
        this.decals = [];
        this.afterimages = [];
        this.shockwaves = [];
        this.particles = [];
        this.floatingTexts = [];
        this.slashArcs = [];
        this.skyBeams = [];
        this.glassCracks = [];
        this.lightning = [];
        this.skills = [];
        this.scheduled = [];
        this.exploredReefs.clear();
        this.spawnInitialBarrels();
    }
    pickEnemySpawnPoint(kind) {
        for (let tries = 0; tries < 14; tries++) {
            let x = 0;
            let y = 0;
            if (kind === 'marksman' && Math.random() < 0.65) {
                // Marksmen love flanking on the West Pier, East Forecastle, or Lookout docks!
                const roll = Math.random();
                if (roll < 0.38) {
                    x = -620 + Math.random() * 120;
                    y = -115 + Math.random() * 230;
                }
                else if (roll < 0.76) {
                    x = 500 + Math.random() * 120;
                    y = -115 + Math.random() * 230;
                }
                else {
                    x = -110 + Math.random() * 220;
                    y = Math.random() < 0.5 ? -260 : 260;
                }
            }
            else {
                const roll = Math.random();
                if (roll < 0.7) {
                    x = -290 + Math.random() * 580;
                    y = -175 + Math.random() * 350;
                }
                else if (roll < 0.85) {
                    x = -610 + Math.random() * 120;
                    y = -110 + Math.random() * 220;
                }
                else {
                    x = 490 + Math.random() * 120;
                    y = -110 + Math.random() * 220;
                }
            }
            if (Math.hypot(x - this.player.x, y - this.player.y) > 155 && onArena(this.arena, x, y, 28)) {
                return { x, y };
            }
        }
        return { x: this.player.x > 0 ? -240 : 240, y: 0 };
    }
    queueEnemy(kind, delay, x, y) {
        this.spawnQueue.push({ kind, delay, x, y });
    }
    spawnEnemy(kind, x, y) {
        const stats = enemyStats(kind, this.wave);
        const boss = kind === 'boss' ? bossForWave(this.wave) : undefined;
        if (boss) {
            stats.hp = Math.round(stats.hp * boss.hp);
            stats.guard = Math.round(stats.guard * boss.guard);
            stats.speed *= boss.speed;
        }
        let radius = 16;
        const maxHp = stats.hp;
        const maxGuard = stats.guard;
        let bountyValue = 160000;
        let name;
        if (kind === 'marksman') {
            radius = 15;
            bountyValue = 210000;
        }
        else if (kind === 'brute') {
            radius = 22;
            bountyValue = 380000;
        }
        else if (kind === 'assassin') {
            radius = 15;
            bountyValue = 340000;
        }
        else if (kind === 'boss') {
            radius = 31;
            bountyValue = 2400000;
            name = boss?.name ?? BOSS_NAMES[(Math.floor(this.wave / 3) - 1) % BOSS_NAMES.length];
        }
        const clamped = clampArena(this.arena, x, y, radius + 4);
        const faction = kind === 'brute' || kind === 'assassin' || (kind === 'boss' && this.arena.faction === 'pirate') ? 'pirate' : 'marine';
        this.enemies.push({
            id: this.nextId++,
            kind,
            name,
            x: clamped.x,
            y: clamped.y,
            vx: 0,
            vy: 0,
            z: 240,
            vz: 0,
            facing: Math.atan2(this.player.y - clamped.y, this.player.x - clamped.x),
            radius,
            hp: maxHp,
            maxHp,
            guard: maxGuard,
            maxGuard,
            state: 'spawn',
            stateTimer: 0.36,
            stateDuration: 0.36,
            attackAngle: 0,
            attackPattern: 0,
            parryWindowOpen: false,
            glintSoundPlayed: false,
            hasDealtHit: false,
            hitFlash: 0,
            burnTimer: 0,
            burnTick: 0,
            shockTimer: 0,
            slowTimer: 0,
            rootTimer: 0,
            charmTimer: 0,
            poisonTimer: 0,
            poisonTick: 0,
            lastGuardHit: 0,
            followup: 0,
            pressure: RACES[this.player.build.race][faction],
            bossId: boss?.id,
            moveSpeed: stats.speed,
            attackDamage: stats.damage,
            walkCycle: Math.random() * 6,
            hitBySwingId: 0,
            bountyValue,
            spawnDelay: 0,
            scaleX: 1,
            scaleY: 1,
            cape: kind === 'boss' ? this.createCape(clamped.x, clamped.y, 6) : undefined,
            overboard: false,
            spinAngle: 0,
        });
    }
    // ==================== UPDATE LOOP ====================
    update(rawDt) {
        if (this.phase === 'paused' || this.phase === 'shop')
            return;
        if (this.phase === 'title') {
            return;
        }
        this.time += rawDt;
        this.updateSeagulls(rawDt);
        if (this.phase === 'gameover') {
            // Let remaining ocean ripples / particles drift gracefully behind the Wanted Poster
            this.updateVfx(rawDt * 0.55);
            this.updateCamera(rawDt);
            this.updateShake(rawDt);
            this.hurtVignette = Math.max(0, this.hurtVignette - rawDt * 1.3);
            this.hakiFlash = Math.max(0, this.hakiFlash - rawDt * 2.2);
            this.awakenedFlash = Math.max(0, this.awakenedFlash - rawDt * 2.2);
            return;
        }
        // Handle crisp impact hitstop freeze frames!
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= rawDt;
            this.hakiFlash = Math.max(0, this.hakiFlash - rawDt * 2.2);
            this.updateShake(rawDt);
            return;
        }
        // Handle dramatic brief slow-mo (boss KO / awakened clash)
        let dt = rawDt;
        if (this.slowMoTimer > 0) {
            this.slowMoTimer -= rawDt;
            dt *= 0.35;
        }
        this.moonCheck -= rawDt;
        if (this.moonCheck <= 0) {
            this.moonFull = minkMoon().full;
            this.moonCheck = 2;
        }
        // Wave banner countdown
        if (this.waveBanner) {
            this.waveBanner.timer -= rawDt;
            if (this.waveBanner.timer <= 0)
                this.waveBanner = null;
        }
        // Multiplier decay clock
        if (this.multiplier > 1.0) {
            this.multiplierDecayTimer -= dt;
            if (this.multiplierDecayTimer <= 0) {
                this.multiplier = Math.max(1.0, Math.round((this.multiplier - 0.5) * 10) / 10);
                this.combo = this.multiplier <= 1.0 ? 0 : Math.floor(this.combo * 0.6);
                this.multiplierDecayTimer = this.multiplier > 1.0 ? 2.2 : 0;
            }
        }
        // Wave spawner
        this.updateWaveSpawner(dt);
        // Update core entities
        this.updatePlayer(dt);
        this.updateEnemies(dt);
        if (this.phase !== 'playing')
            return;
        this.updateProjectiles(dt);
        if (this.phase !== 'playing')
            return;
        this.updateBarrels(dt);
        this.updatePickups(dt);
        this.updateFireZones(dt);
        this.updateVfx(dt);
        this.updateSkills(dt);
        this.updateCamera(rawDt);
        this.updateShake(rawDt);
        // Screen flashes decay
        this.hakiFlash = Math.max(0, this.hakiFlash - rawDt * 4.2);
        this.hurtVignette = Math.max(0, this.hurtVignette - rawDt * 2.6);
        this.awakenedFlash = Math.max(0, this.awakenedFlash - rawDt * 2.8);
        // Throttled HUD snapshot push (~20Hz) for zero frame stutter
        this.hudEmitTimer -= rawDt;
        if (this.hudEmitTimer <= 0) {
            this.hudEmitTimer = 0.05;
            this.emitHud(false);
        }
    }
    updateSeagulls(dt) {
        for (const g of this.seagulls) {
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.wingPhase += dt * 6.5;
            if (g.x > 1100 || g.y > 680) {
                g.x = -1050 - Math.random() * 200;
                g.y = -480 + Math.random() * 640;
            }
        }
    }
    buyShopItem(id) {
        if (this.phase !== 'shop' || !this.shopOffers)
            return false;
        const item = this.shopOffers.find((offer) => offer.id === id);
        if (!item || item.sold || this.coins < item.price)
            return false;
        this.coins -= item.price;
        item.sold = true;
        if (item.kind === 'weapon' && item.weapon) {
            if (this.inventory.weapon === item.weapon)
                this.inventory.weaponLevel = Math.min(6, this.inventory.weaponLevel + 1);
            else {
                this.inventory.weapon = item.weapon;
                this.inventory.weaponLevel = 1;
            }
            this.player.build.weapon = item.weapon;
            this.player.armed = true;
            this.player.specCooldown = 0;
        }
        else if (item.kind === 'fruit' && item.fruit) {
            if (this.inventory.fruit === item.fruit)
                this.inventory.fruitLevel = Math.min(6, this.inventory.fruitLevel + 1);
            else {
                this.inventory.fruit = item.fruit;
                this.inventory.fruitLevel = 1;
                this.player.fruitCharge = 100;
            }
            this.player.fruit = item.fruit;
            this.player.form = null;
        }
        else if (item.kind === 'upgrade' && item.upgrade) {
            const upgrade = item.upgrade;
            this.inventory.upgrades[upgrade]++;
            if (upgrade === 'vitality') {
                this.player.maxHp += 18;
                this.player.hp = Math.min(this.player.maxHp, this.player.hp + 18);
            }
            if (upgrade === 'dash') {
                this.player.maxDashCharges = Math.min(5, this.player.maxDashCharges + 1);
                this.player.dashCharges = this.player.maxDashCharges;
            }
        }
        else if (item.kind === 'ration') {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.45);
        }
        sound.fruitSwap();
        this.spawnFloatingText(this.player.x, this.player.y - 40, item.name.toUpperCase(), 'ADQUIRIDO', '#ffe18a', 1, true);
        this.emitHud(true);
        return true;
    }
    continueAfterShop() {
        if (this.phase !== 'shop')
            return;
        this.shopOffers = null;
        this.phase = 'playing';
        this.startWave(this.pendingWave || this.wave + 1);
        this.emitHud(true);
    }
    updateWaveSpawner(dt) {
        if (this.spawnQueue.length > 0) {
            for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
                this.spawnQueue[i].delay -= dt;
                if (this.spawnQueue[i].delay <= 0) {
                    const item = this.spawnQueue.splice(i, 1)[0];
                    this.spawnEnemy(item.kind, item.x, item.y);
                }
            }
            return;
        }
        if (!this.enemies.some((e) => e.hp > 0 && !e.overboard)) {
            if (this.waveClearCooldown <= 0) {
                this.waveClearCooldown = 0.85;
                this.coins += 24 + this.wave * 5;
                // Bank every remaining coin so the player never loses progression to an expiring drop.
                for (const pickup of this.pickups) {
                    if (pickup.kind === 'berry')
                        this.coins += Math.max(3, Math.round(pickup.value / 5000));
                }
                this.pickups = this.pickups.filter((pickup) => pickup.kind !== 'berry');
                sound.waveClear();
                const waveBonus = Math.round(500000 * this.wave * this.multiplier);
                this.addBounty(waveBonus, false);
                this.spawnFloatingText(this.player.x, this.player.y - 46, `ONDA ${this.wave} CONCLUÍDA`, `+฿ ${formatBountyCompact(waveBonus)}`, '#ffe575', 1.25, true);
                // Gentle heal between waves so momentum stays thrilling!
                if (this.player.hp < this.player.maxHp) {
                    const heal = Math.min(this.wave < 4 ? 11 : 8, this.player.maxHp - this.player.hp);
                    this.player.hp += heal;
                    this.spawnFloatingText(this.player.x, this.player.y - 20, `+${Math.round(heal)} HP`, undefined, '#80ff9b', 0.95);
                }
                // Small fruit charge gift between waves
                this.player.fruitCharge = Math.min(100, this.player.fruitCharge + 14);
                this.emitHud(true);
            }
            else {
                this.waveClearCooldown -= dt;
                if (this.waveClearCooldown <= 0) {
                    this.pendingWave = this.wave + 1;
                    this.projectiles = [];
                    this.scheduled = [];
                    this.shopOffers = generateShop(this.wave, this.inventory);
                    this.phase = 'shop';
                    this.needsDraw = true;
                    this.emitHud(true);
                }
            }
        }
    }
    getMoveInput() {
        let mx = 0;
        let my = 0;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp'))
            my -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown'))
            my += 1;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
            mx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight'))
            mx += 1;
        if (mx === 0 && my === 0 && (this.touchMoveX !== 0 || this.touchMoveY !== 0)) {
            mx = this.touchMoveX;
            my = this.touchMoveY;
        }
        const len = Math.hypot(mx, my);
        if (len > 1) {
            mx /= len;
            my /= len;
        }
        return { x: mx, y: my };
    }
    getSmartAimAngle(preferMaxRange = 290, assisted = false) {
        const p = this.player;
        let mouseAngle;
        if (this.inputMode === 'mouse') {
            this.updateMouseWorld();
            mouseAngle = Math.atan2(this.mouseWorldY - p.y, this.mouseWorldX - p.x);
            if (!assisted)
                return mouseAngle;
        }
        // Keyboard-only or Touch: gentle smart lock onto nearest active enemy within range!
        const move = this.getMoveInput();
        const hasMove = Math.hypot(move.x, move.y) > 0.2;
        const moveAngle = mouseAngle ?? (hasMove ? Math.atan2(move.y, move.x) : p.facing);
        let bestScore = Infinity;
        let bestAngle = moveAngle;
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            if (dist > preferMaxRange)
                continue;
            const ang = Math.atan2(e.y - p.y, e.x - p.x);
            const diff = Math.abs(this.normalizeAngle(ang - moveAngle));
            // Favor enemies close by AND in front of player's push direction
            const score = dist * (assisted || hasMove ? 0.68 + diff * 0.58 : 1);
            if (score < bestScore) {
                bestScore = score;
                bestAngle = ang;
            }
        }
        return bestAngle;
    }
    normalizeAngle(a) {
        while (a > Math.PI)
            a -= Math.PI * 2;
        while (a < -Math.PI)
            a += Math.PI * 2;
        return a;
    }
    updatePlayer(dt) {
        const p = this.player;
        const move = this.getMoveInput();
        const race = RACES[p.build.race];
        const form = this.activeForm();
        const weapon = this.weaponConfig();
        // Timers
        if (p.invulnTimer > 0)
            p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        if (p.hurtFlash > 0)
            p.hurtFlash = Math.max(0, p.hurtFlash - dt);
        if (p.attackTimer > 0)
            p.attackTimer = Math.max(0, p.attackTimer - dt);
        if (p.attackCooldown > 0)
            p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.comboResetTimer > 0) {
            p.comboResetTimer -= dt;
            if (p.comboResetTimer <= 0)
                p.comboStep = 0;
        }
        if (p.parryTimer > 0)
            p.parryTimer = Math.max(0, p.parryTimer - dt);
        if (p.parryCooldown > 0)
            p.parryCooldown = Math.max(0, p.parryCooldown - dt);
        if (p.castTimer > 0)
            p.castTimer = Math.max(0, p.castTimer - dt);
        p.reloadTimer = Math.max(0, p.reloadTimer - dt);
        p.heavyCooldown = Math.max(0, p.heavyCooldown - dt);
        p.specCooldown = Math.max(0, p.specCooldown - dt);
        p.racialCooldown = Math.max(0, p.racialCooldown - dt);
        p.racialTimer = Math.max(0, p.racialTimer - dt);
        p.traitTimer = Math.max(0, p.traitTimer - dt);
        if (p.racialTimer <= 0)
            p.sulong = false;
        if (p.form) {
            p.form.time -= dt;
            if (p.form.time <= 0)
                p.form = null;
            else if (form?.regen)
                p.hp = Math.min(p.maxHp, p.hp + form.regen * dt);
        }
        if (p.bufferTimer > 0) {
            p.bufferTimer -= dt;
            if (p.bufferTimer <= 0)
                p.bufferedAction = null;
        }
        // Hold-to-slash auto-chain for effortless mouse & mobile feel!
        if ((this.mouseDownLeft || this.touchSlashHeld || this.keys.has('KeyJ') || this.keys.has('KeyZ')) && !p.bufferedAction && p.attackCooldown <= 0.04 && p.reloadTimer <= 0) {
            p.bufferedAction = 'slash';
            p.bufferTimer = 0.08;
        }
        // Dash charge recovery (fast & fluid!)
        if (p.dashCharges < p.maxDashCharges) {
            p.dashRecharge += dt / 1.35;
            if (p.dashRecharge >= 1) {
                p.dashRecharge = 0;
                p.dashCharges++;
            }
        }
        else {
            p.dashRecharge = 0;
        }
        // Passive slow Devil Fruit trickle so action never stalls
        if (this.inventory.fruit)
            p.fruitCharge = Math.min(100, p.fruitCharge + dt * (p.swimming ? 0.7 : 2.05) * (1 + this.inventory.upgrades.haki * 0.15));
        // Squash & stretch elastic spring back to (1, 1)
        p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 15);
        p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 15);
        this.autoAttackTimer -= dt;
        if (this.autoAttackTimer <= 0 && !p.bufferedAction && !p.advance && p.dashTimer <= 0 && p.attackCooldown <= 0 && p.reloadTimer <= 0) {
            const target = this.nearestEnemy(Math.min(500, weapon.reach + 115));
            if (target) {
                this.executeSlash();
                this.autoAttackTimer = 0.58 + weapon.interval * 0.65;
            }
            else
                this.autoAttackTimer = 0.12;
        }
        // Consume buffered action (allows crisp dash-canceling & parry-canceling!)
        if (p.bufferedAction) {
            if (p.bufferedAction === 'parry' && p.parryCooldown <= 0 && p.dashTimer <= 0) {
                this.executeParry();
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'dash' && p.dashCharges > 0 && p.dashTimer <= 0) {
                this.executeDash(move);
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'fruit' && p.fruitCharge >= 50 && p.castTimer <= 0) {
                this.executeDevilFruit();
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'heavy' && p.heavyCooldown <= 0 && !p.advance && p.parryTimer <= 0.05) {
                this.startHeavy(false);
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'spec' && p.specCooldown <= 0 && !p.advance) {
                this.executeWeaponSpec();
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'racial' && p.racialCooldown <= 0) {
                this.executeRacial();
                p.bufferedAction = null;
            }
            else if (p.bufferedAction === 'slash' && p.attackCooldown <= 0 && p.reloadTimer <= 0 && !p.advance && p.dashTimer <= 0.03 && p.parryTimer <= 0.05) {
                this.executeSlash();
                p.bufferedAction = null;
            }
        }
        // Active proactive parry interception window while Haki shield is raised
        if (p.parryTimer > p.parryDuration - PERFECT_PARRY_WINDOW) {
            this.checkProactiveParry();
        }
        // Movement integration
        if (p.advance || p.dashTimer > 0) {
            if (!p.advance)
                p.dashTimer -= dt;
            const dashSpeed = p.advance?.speed ?? p.dashSpeed;
            p.vx = (p.advance ? Math.cos(p.advance.angle) : p.dashDirX) * dashSpeed;
            p.vy = (p.advance ? Math.sin(p.advance.angle) : p.dashDirY) * dashSpeed;
            // Spawn sleek tinted flash-step afterimage
            if (Math.random() < 0.72) {
                this.afterimages.push({
                    x: p.x,
                    y: p.y,
                    facing: p.facing,
                    color: p.advance ? WEAPON_CLASSES[weapon.class].color : FRUITS[p.fruit].primary,
                    life: 0.17,
                    maxLife: 0.17,
                    radius: p.radius,
                    fruit: p.fruit,
                });
            }
        }
        else {
            const baseSpeed = (p.parryTimer > 0 ? 150 : p.attackTimer > 0 ? 208 : 323) * race.speed * (form?.speed ?? 1) * (p.sulong ? 1.16 : 1) * (p.swimming ? 1.19 : 1) * (1 + this.inventory.upgrades.haste * 0.09);
            const targetVx = move.x * baseSpeed;
            const targetVy = move.y * baseSpeed;
            const accel = p.attackTimer > 0 ? 9 : 18;
            p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
            p.vy += (targetVy - p.vy) * Math.min(1, dt * accel);
            // Update facing smoothly
            if (p.attackTimer <= 0) {
                if (this.inputMode === 'mouse') {
                    this.updateMouseWorld();
                    p.facing = Math.atan2(this.mouseWorldY - p.y, this.mouseWorldX - p.x);
                }
                else if (Math.hypot(move.x, move.y) > 0.15) {
                    p.facing = Math.atan2(move.y, move.x);
                }
            }
        }
        const prevX = p.x, prevY = p.y;
        this.moveCaptain(p.x + p.vx * dt, p.y + p.vy * dt, dt);
        if (p.advance) {
            const advance = p.advance;
            advance.time -= dt;
            const close = this.enemies.some((e) => {
                if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                    return false;
                const dx = e.x - p.x, dy = e.y - p.y;
                return Math.hypot(dx, dy) < e.radius + 31 && Math.abs(this.normalizeAngle(Math.atan2(dy, dx) - advance.angle)) < 1.2;
            });
            if (advance.time <= 0 || close || Math.hypot(p.x - prevX, p.y - prevY) < 0.7)
                this.finishHeavy();
        }
        // Walk cycle & subtle deck dust puffs
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 45 && p.dashTimer <= 0) {
            p.walkCycle += dt * (speed * 0.048);
            if (Math.random() < dt * 7) {
                this.particles.push({
                    x: p.x + (Math.random() - 0.5) * 10,
                    y: p.y + 10,
                    vx: -p.vx * 0.12 + (Math.random() - 0.5) * 20,
                    vy: -p.vy * 0.12 - 8,
                    size: 3.5,
                    endSize: 0.5,
                    color: '#e8d7b7',
                    alpha: 0.45,
                    life: 0.25,
                    maxLife: 0.25,
                    drag: 0.92,
                    shape: 'smoke',
                    angle: 0,
                    spin: 0,
                });
            }
        }
        else {
            p.walkCycle *= 0.85;
        }
        // Flowing Verlet pirate captain coat physics!
        const windX = 32 - p.vx * 0.28 - Math.cos(p.facing) * 25;
        const windY = Math.sin(this.time * 4.5) * 18 - p.vy * 0.28 - Math.sin(p.facing) * 18;
        this.updateCape(p.cape, p.x - Math.cos(p.facing) * 4, p.y - 3, windX, windY, dt, 8);
    }
    activeForm() {
        const form = this.player.form;
        return form && form.time > 0 ? FRUITS[form.fruit].power : undefined;
    }
    canFly() {
        const p = this.player;
        return (p.build.race === 'skypiean' && p.racialTimer > 0) || Boolean(this.activeForm()?.flight);
    }
    moveCaptain(x, y, dt) {
        const p = this.player;
        const airborne = this.canFly();
        const waterAccess = p.build.race === 'fishman' && this.arena.aquatic;
        const bounds = this.arena.bounds;
        if (airborne || waterAccess) {
            const pad = waterAccess ? 100 : 14;
            p.x = Math.max(bounds.minX - pad, Math.min(bounds.maxX + pad, x));
            p.y = Math.max(bounds.minY - pad, Math.min(bounds.maxY + pad, y));
        }
        else {
            const ground = clampArena(this.arena, x, y, p.radius + 5);
            p.x = ground.x;
            p.y = ground.y;
        }
        p.flight += ((airborne ? 32 : 0) - p.flight) * Math.min(1, 12 * dt);
        p.swimming = waterAccess && !airborne && !onArena(this.arena, p.x, p.y);
        const reef = p.swimming ? this.arena.reefs.find((r) => Math.hypot(p.x - r.x, p.y - r.y) <= r.radius) : undefined;
        p.submerged = Boolean(reef);
        if (reef && !this.exploredReefs.has(reef.name)) {
            this.exploredReefs.add(reef.name);
            const bonus = Math.round(180000 * this.multiplier);
            this.addBounty(bonus, true);
            p.hp = Math.min(p.maxHp, p.hp + 11);
            sound.heal();
            this.spawnBurst(p.x, p.y - 5, 19, '#92f1d9', '#e3fff0', 56, 195, 'ring');
            this.spawnFloatingText(p.x, p.y - 35, reef.name, `+฿ ${formatBountyCompact(bonus)}  /  +11 HP`, '#b0ffde', 1, true);
        }
    }
    updateCape(nodes, anchorX, anchorY, windX, windY, dt, segLen) {
        if (nodes.length === 0)
            return;
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;
        for (let i = 1; i < nodes.length; i++) {
            const prev = nodes[i - 1];
            const curr = nodes[i];
            curr.x += windX * dt * (0.45 + i * 0.15);
            curr.y += windY * dt * (0.45 + i * 0.15);
            const dx = curr.x - prev.x;
            const dy = curr.y - prev.y;
            const d = Math.hypot(dx, dy) || 0.001;
            curr.x = prev.x + (dx / d) * segLen;
            curr.y = prev.y + (dy / d) * segLen;
        }
    }
    // ==================== PLAYER COMBAT ACTIONS ====================
    executeSlash() {
        const p = this.player;
        const w = this.weaponConfig();
        const form = this.activeForm();
        const step = p.comboStep;
        const finisher = step === 2;
        const aim = this.getSmartAimAngle(w.reload ? w.reach + 40 : 255, Boolean(w.reload));
        this.hasUsedSlash = true;
        p.facing = p.attackAngle = aim;
        p.attackSwingDir = step === 1 ? -1 : 1;
        p.attackDuration = Math.min(0.24, w.interval * (finisher ? 1.26 : 1));
        p.attackTimer = p.attackDuration;
        p.attackCooldown = w.interval * (finisher ? 1.27 : 1) * (form?.haste ?? 1) * (p.sulong ? 0.82 : 1) * Math.max(0.58, 1 - this.inventory.upgrades.haste * 0.055);
        p.comboStep = (step + 1) % 3;
        p.comboResetTimer = w.reload ? Math.max(1.2, (w.reload ?? 0) + 0.4) : 0.79;
        p.scaleX = finisher ? 1.24 : 1.13;
        p.scaleY = finisher ? 0.83 : 0.93;
        const damage = w.combo[step] * this.weaponForce();
        if (w.reload) {
            const arc = w.pattern === 'spread' ? [-0.19, 0, 0.19] : w.icon === 'gatling' ? [-0.043, 0.043] : [0];
            const shotColor = w.color ?? WEAPON_CLASSES[w.class].color;
            for (const offset of arc) {
                this.fireAttack(aim + offset, w.reach, damage * (arc.length > 1 ? 0.61 : 1), shotColor, {
                    splash: w.icon === 'cannon' ? (finisher ? 88 : 66) : undefined,
                    radius: w.icon === 'cannon' ? 12 : w.pattern === 'boomerang' ? 18 : finisher ? 11 : 7,
                    guardDamage: finisher ? 23 : w.class === 'heavy' ? 11 : 6,
                    trait: w.pattern === 'hook' ? 'pull' : w.trait,
                    charged: finisher,
                    pierce: w.pattern === 'pierce' || w.pattern === 'boomerang',
                    visual: w.pattern === 'boomerang' ? 'blade' : w.icon === 'harpoon' ? 'arrow' : w.icon === 'cannon' ? 'shell' : w.icon === 'bow' ? 'arrow' : w.icon === 'sling' ? 'orb' : 'beam',
                    returnAt: w.pattern === 'boomerang' ? w.reach / 710 / 2 : undefined,
                    originX: p.x,
                    originY: p.y,
                });
            }
            if (finisher)
                p.reloadTimer = w.reload;
            sound.shot();
            this.spawnBurst(p.x + Math.cos(aim) * 28, p.y - 6 + Math.sin(aim) * 28, finisher ? 9 : 4, shotColor, '#fff1ce', 50, 195, 'spark');
            if (finisher)
                this.addTrauma(0.13);
            return;
        }
        const reach = (w.reach + (finisher ? 19 : 0)) * (form?.reach ?? 1);
        p.vx += Math.cos(aim) * (finisher ? 293 : 194);
        p.vy += Math.sin(aim) * (finisher ? 293 : 194);
        sound.slash(step);
        this.meleeStrike(aim, reach, finisher ? 2.52 : w.pattern === 'wave' ? 2.9 : w.icon === 'spear' ? 1.38 : 1.94, damage, (w.class === 'heavy' ? 1.53 : 1) * (finisher ? 21 : 8), finisher, w.color ?? (finisher ? FRUITS[p.fruit].primary : '#ffe9a4'), w.pattern === 'drain' ? 'lifesteal' : w.pattern === 'hook' ? 'pull' : w.trait);
        if (w.pattern === 'wave') {
            this.fireAttack(aim, reach * 1.8, damage * 0.52, w.color ?? '#ffe9a4', { visual: 'blade', radius: reach * 0.42, pierce: true, guardDamage: 13, charged: finisher });
        }
        if (w.pattern === 'hook') {
            this.fireAttack(aim, w.reach + 80, damage * 0.64, w.color ?? '#ffe9a4', { visual: 'arrow', radius: 12, trait: 'pull', guardDamage: 22, pierce: true, charged: finisher });
        }
    }
    weaponForce() {
        const p = this.player;
        const level = 1 + (this.inventory.weaponLevel - 1) * 0.22;
        return level * (1 + this.inventory.upgrades.power * 0.14) * (this.activeForm()?.force ?? 1) * (p.sulong ? 1.26 : 1) * (p.swimming ? 1.15 : 1);
    }
    meleeStrike(aim, reach, spread, damage, guard, heavy, color, trait) {
        const p = this.player;
        this.slashArcs.push({
            x: p.x + Math.cos(aim) * 10, y: p.y + Math.sin(aim) * 10, angle: aim, spread,
            radius: reach * 0.82, swingDir: p.attackSwingDir, life: heavy ? 0.23 : 0.16,
            maxLife: heavy ? 0.23 : 0.16, color, coreColor: '#fff9e7', heavy,
        });
        if (heavy)
            this.addDecal(p.x + Math.cos(aim) * 45, p.y + Math.sin(aim) * 45, 24, aim, 'slash', 4);
        let hits = 0;
        const swing = ++this.swingId;
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0 || enemy.overboard || enemy.state === 'spawn' || enemy.hitBySwingId === swing)
                continue;
            const dx = enemy.x - p.x, dy = enemy.y - p.y;
            const dist = Math.hypot(dx, dy);
            const angle = Math.atan2(dy, dx);
            if (dist > reach + enemy.radius || (dist > enemy.radius + 22 && Math.abs(this.normalizeAngle(angle - aim)) > spread * 0.56))
                continue;
            enemy.hitBySwingId = swing;
            const kb = heavy ? 455 : 155;
            this.applyTrait(enemy, trait, p.x, p.y);
            this.damageEnemy(enemy, damage, Math.cos(angle) * kb, Math.sin(angle) * kb, heavy, undefined, guard);
            hits++;
        }
        for (const keg of this.barrels) {
            if (keg.exploded)
                continue;
            const dist = Math.hypot(keg.x - p.x, keg.y - p.y);
            const angle = Math.atan2(keg.y - p.y, keg.x - p.x);
            if (dist <= reach + keg.radius && (dist < 42 || Math.abs(this.normalizeAngle(angle - aim)) <= spread * 0.61))
                this.triggerBarrel(keg, true);
        }
        if (heavy) {
            for (const projectile of this.projectiles) {
                if (!projectile.fromPlayer && Math.hypot(projectile.x - p.x, projectile.y - p.y) < reach)
                    this.deflectProjectile(projectile);
            }
        }
        if (hits > 0) {
            sound.hit(heavy, this.combo);
            this.addTrauma(heavy ? 0.32 : 0.13);
            if (heavy) {
                this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);
                this.zoomPunch = Math.max(this.zoomPunch, 0.044);
            }
        }
    }
    startHeavy(spec) {
        const p = this.player;
        const w = this.weaponConfig();
        const aim = this.getSmartAimAngle(spec ? w.specRange + 96 : 240, true);
        const speed = spec ? 960 : w.class === 'heavy' ? 770 : 865;
        if (!spec)
            p.heavyCooldown = HEAVY_RECHARGE * (w.class === 'heavy' ? 1.24 : 1);
        p.advance = { time: spec ? w.specRange / speed : 0.175, speed, angle: aim, spec };
        p.facing = p.attackAngle = aim;
        p.parryTimer = p.dashTimer = p.attackTimer = 0;
        p.invulnTimer = Math.max(p.invulnTimer, spec ? 0.17 : 0.09);
        p.scaleX = 1.3;
        p.scaleY = 0.77;
        sound.dash();
        this.spawnBurst(p.x, p.y, 10, WEAPON_CLASSES[w.class].color, '#fff1cf', 65, 205, 'spark');
        this.emitHud(true);
    }
    finishHeavy() {
        const p = this.player;
        const advance = p.advance;
        if (!advance)
            return;
        const w = this.weaponConfig();
        const color = WEAPON_CLASSES[w.class].color;
        p.advance = null;
        p.vx *= 0.16;
        p.vy *= 0.16;
        p.attackTimer = p.attackDuration = 0.24;
        p.attackCooldown = Math.max(p.attackCooldown, w.class === 'heavy' ? 0.34 : 0.20);
        p.attackSwingDir = 1;
        p.scaleX = 1.2;
        p.scaleY = 0.85;
        sound.slash(2);
        const reach = (w.reload ? 92 : w.reach + 16) * (this.activeForm()?.reach ?? 1);
        this.meleeStrike(advance.angle, reach, advance.spec ? 2.9 : 2.22, (advance.spec ? w.specDamage : w.heavyDamage) * this.weaponForce(), w.heavyGuard + (advance.spec ? 18 : 0), true, color, w.trait);
        this.powerRing(p.x, p.y, reach * 0.81, color, 0.26);
    }
    makeSignatureApi() {
        return {
            player: this.player,
            enemies: this.enemies,
            power: this.fruitLevelScale() * (1 + this.inventory.upgrades.power * 0.14),
            weaponPower: this.weaponForce(),
            skill: (...args) => this.addSkill(...args),
            impact: (x, y, radius, damage, color, trait, guard, fruit) => this.impactArea(x, y, radius, damage, color, trait, guard, fruit),
            fire: (angle, range, damage, color, extra) => this.fireAttack(angle, range, damage, color, extra),
            schedule: (delay, run) => this.schedule(delay, run),
            point: (aim, range, radius) => this.getSkillPoint(aim, range, radius),
            nearest: (range, angle) => this.nearestEnemy(range, angle),
            zone: (...args) => this.addPowerZone(...args),
            lightning: (x1, y1, x2, y2, color, secondary, width) => this.spawnLightning(x1, y1, x2, y2, color, secondary, width),
            move: (x, y) => this.moveCaptain(x, y, 0),
            heal: (amount) => { this.player.hp = Math.min(this.player.maxHp, this.player.hp + amount); },
            form: (fruit, time, awakened) => { this.player.form = { fruit, time, awakened }; },
            trait: (enemy, trait, x, y) => this.applyTrait(enemy, trait, x, y),
            damage: (enemy, damage, kx, ky, heavy, fruit, guard) => { this.damageEnemy(enemy, damage, kx, ky, heavy, fruit, guard); },
            dash: (angle, speed, duration) => {
                this.player.dashDirX = Math.cos(angle);
                this.player.dashDirY = Math.sin(angle);
                this.player.dashSpeed = speed;
                this.player.dashTimer = duration;
            },
        };
    }
    executeWeaponSpec() {
        const p = this.player;
        if (!this.inventory.weapon)
            return;
        const w = this.weaponConfig();
        const color = w.color ?? WEAPON_CLASSES[w.class].color;
        const aim = this.getSmartAimAngle(w.specRange + 65, true);
        p.specCooldown = w.specCooldown * Math.max(0.65, 1 - this.inventory.upgrades.haki * 0.04);
        p.attackTimer = p.attackDuration = 0.26;
        p.attackCooldown = Math.max(p.attackCooldown, 0.25);
        p.attackAngle = p.facing = aim;
        p.parryTimer = 0;
        this.spawnFloatingText(p.x, p.y - 47, w.spec.toUpperCase(), 'Q SPEC', color, 1.05, true);
        castWeaponSignature(this.inventory.weapon, aim, this.makeSignatureApi());
        this.addTrauma(0.27);
        this.emitHud(true);
    }
    executeRacial() {
        const p = this.player;
        const race = RACES[p.build.race];
        p.racialCooldown = race.cooldown;
        let title = race.style;
        let radius = 119;
        switch (p.build.race) {
            case 'human':
                p.hp = Math.min(p.maxHp, p.hp + 10);
                p.dashCharges = Math.min(p.maxDashCharges, p.dashCharges + 1);
                p.racialTimer = 5.5;
                sound.heal();
                break;
            case 'mink':
                p.sulong = minkMoon().full;
                p.racialTimer = p.sulong ? 8 : 2.2;
                if (p.sulong)
                    title = 'Sulong';
                radius = p.sulong ? 183 : 140;
                this.impactArea(p.x, p.y, radius, p.sulong ? 58 : 33, race.accent, 'shock', p.sulong ? 34 : 17);
                for (let i = 0; i < 5; i++) {
                    const a = i * Math.PI * 0.4 + p.facing;
                    this.spawnLightning(p.x, p.y - 7, p.x + Math.cos(a) * radius * 0.8, p.y + Math.sin(a) * radius * 0.8, race.accent, '#ffffff', 3);
                }
                sound.fruitGoro(p.sulong);
                break;
            case 'skypiean':
                p.racialTimer = 5.8;
                p.dashCharges = p.maxDashCharges;
                sound.dash();
                break;
            case 'fishman':
                radius = p.swimming ? 199 : 132;
                this.impactArea(p.x, p.y, radius, p.swimming ? 62 : 40, race.accent, 'push', p.swimming ? 44 : 24);
                p.racialTimer = p.swimming ? 3 : 1.6;
                sound.splashKO();
                break;
            case 'cyborg':
                p.racialTimer = 4.6;
                radius = 142;
                this.impactArea(p.x, p.y, radius, 35, race.accent, 'break', 62);
                sound.armorBreak();
                break;
        }
        this.powerRing(p.x, p.y, radius, race.accent, 0.42);
        this.spawnBurst(p.x, p.y - 10, 20, race.accent, '#fff5c9', 93, 300, 'spark');
        this.spawnFloatingText(p.x, p.y - 46, title.toUpperCase(), undefined, race.accent, 1.12, true);
        this.emitHud(true);
    }
    fireAttack(aim, range, damage, color, extra = {}) {
        const p = this.player;
        const speed = extra.visual === 'shell' ? 630 : extra.visual === 'blade' ? 710 : extra.visual === 'arrow' ? 920 : 1080;
        const advance = 13;
        this.projectiles.push({
            id: this.nextId++, x: p.x + Math.cos(aim) * advance, y: p.y + Math.sin(aim) * advance,
            vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, radius: 8, damage,
            fromPlayer: true, deflected: false, color, trail: [], life: range / speed, kind: 'weapon', angle: aim, hitIds: new Set(), ...extra,
        });
    }
    getSkillPoint(aim, range, radius) {
        const p = this.player;
        let dist = range * 0.68;
        let target;
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dx = e.x - p.x, dy = e.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d <= range + radius * 0.23 && (!target || d < dist) && Math.abs(this.normalizeAngle(Math.atan2(dy, dx) - aim)) < 0.58) {
                dist = d;
                target = e;
            }
        }
        if (target)
            return { x: target.x, y: target.y };
        return clampArena(this.arena, p.x + Math.cos(aim) * dist, p.y + Math.sin(aim) * dist, 14);
    }
    powerRing(x, y, radius, color, life = 0.32) {
        this.shockwaves.push({ x, y, color, radius: 9, maxRadius: radius, life, maxLife: life, strokeWidth: 6, fillAlpha: 0.15 });
    }
    addPowerZone(x, y, radius, life, color, trait, damage = 7, element) {
        if (this.fireZones.length >= 21)
            this.fireZones.shift();
        this.fireZones.push({ x, y, radius, life, maxLife: life, tickTimer: 0.31, color, trait, damage, element });
    }
    impactArea(x, y, radius, damage, color, trait, guard = 15, element, exclude) {
        this.powerRing(x, y, radius, color);
        this.spawnBurst(x, y - 3, 18, color, '#fff6d2', 88, 290, trait === 'freeze' ? 'shard' : 'spark');
        for (const e of this.enemies) {
            if (e.id === exclude || e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dx = e.x - x, dy = e.y - y;
            if (Math.hypot(dx, dy) > radius + e.radius * 0.55)
                continue;
            const a = Math.atan2(dy, dx);
            const knock = trait === 'push' ? 575 : trait === 'pull' ? -85 : 140;
            this.applyTrait(e, trait, x, y);
            this.damageEnemy(e, damage, Math.cos(a) * knock, Math.sin(a) * knock, true, element, guard);
        }
    }
    executeDash(move) {
        const p = this.player;
        this.hasUsedDash = true;
        p.dashCharges--;
        p.advance = null;
        const airBoost = p.build.race === 'skypiean' && this.canFly() ? 1.16 : 1;
        p.dashTimer = 0.155 * airBoost;
        p.dashSpeed = 880 * RACES[p.build.race].dash * (p.swimming ? 1.26 : 1) * airBoost;
        p.invulnTimer = Math.max(p.invulnTimer, 0.23);
        p.attackTimer = 0; // crisp dash-cancel!
        const len = Math.hypot(move.x, move.y);
        if (len > 0.12) {
            p.dashDirX = move.x / len;
            p.dashDirY = move.y / len;
        }
        else {
            p.dashDirX = Math.cos(p.facing);
            p.dashDirY = Math.sin(p.facing);
        }
        p.facing = Math.atan2(p.dashDirY, p.dashDirX);
        p.scaleX = 1.32;
        p.scaleY = 0.72;
        sound.dash();
        const fc = FRUITS[p.fruit];
        this.shockwaves.push({
            x: p.x,
            y: p.y + 4,
            radius: 8,
            maxRadius: 42,
            life: 0.2,
            maxLife: 0.2,
            color: '#ffffff',
            strokeWidth: 4,
        });
        this.spawnBurst(p.x, p.y + 4, 9, '#fff7e0', fc.secondary, 60, 175, 'smoke');
    }
    executeParry() {
        const p = this.player;
        this.hasUsedParry = true;
        p.parryTimer = PARRY_DURATION;
        p.parryCooldown = PARRY_RECHARGE;
        p.attackTimer = 0; // snappy parry-cancel!
        p.advance = null;
        p.scaleX = 0.86;
        p.scaleY = 1.18;
        sound.parryRaise();
        // Immediately check for instant clutch parry clash!
        this.checkProactiveParry();
    }
    checkProactiveParry() {
        const p = this.player;
        let triggered = false;
        // 1. Deflect incoming hostile projectiles right near player!
        for (const proj of this.projectiles) {
            if (proj.fromPlayer)
                continue;
            if (Math.hypot(proj.x - p.x, proj.y - p.y) <= 64) {
                this.deflectProjectile(proj);
                triggered = true;
            }
        }
        // 2. Clash with any nearby enemy whose weapon parry glint star is flashing!
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.kind === 'marksman' || (e.kind === 'boss' && e.attackPattern === 2))
                continue;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            const parryRange = e.kind === 'boss' ? 168 : e.kind === 'assassin' ? 155 : 128;
            if ((e.parryWindowOpen || (e.state === 'attack' && !e.hasDealtHit)) && dist <= parryRange) {
                e.hasDealtHit = true;
                e.parryWindowOpen = false;
                triggered = true;
            }
        }
        if (triggered) {
            this.triggerHakiParryBurst();
        }
    }
    triggerHakiParryBurst() {
        const p = this.player;
        p.parryTimer = 0; // consumed cleanly
        p.parryCooldown = 0.25;
        p.invulnTimer = Math.max(p.invulnTimer, 0.34);
        p.parryBurstFlash = 1;
        p.scaleX = 1.28;
        p.scaleY = 1.28;
        // Reward player!
        this.parries++;
        this.parryFlashTick++;
        p.dashCharges = Math.min(p.maxDashCharges, p.dashCharges + 1);
        p.fruitCharge = Math.min(100, p.fruitCharge + 21);
        p.hp = Math.min(p.maxHp, p.hp + 2);
        this.bumpMultiplier(0.5);
        const bonus = Math.round(350000 * this.multiplier);
        this.addBounty(bonus, true);
        // Visceral anime Haki Clash feedback!
        sound.perfectParry();
        this.hitstopTimer = 0.082;
        this.hakiFlash = 1.0;
        this.zoomPunch = 0.095;
        this.addTrauma(0.62);
        // Double expanding Conqueror's Haki black-and-crimson shockwave rings!
        this.shockwaves.push({
            x: p.x,
            y: p.y - 4,
            radius: 16,
            maxRadius: 215,
            life: 0.38,
            maxLife: 0.38,
            color: '#ff2447',
            strokeWidth: 9,
            fillAlpha: 0.14,
            isHaki: true,
        });
        this.shockwaves.push({
            x: p.x,
            y: p.y - 4,
            radius: 10,
            maxRadius: 135,
            life: 0.24,
            maxLife: 0.24,
            color: '#fff2b2',
            strokeWidth: 4.5,
        });
        // Crackle radial Conqueror's Haki black-crimson lightning bolts!
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + Math.random() * 0.45;
            const len = 115 + Math.random() * 95;
            this.spawnLightning(p.x, p.y - 4, p.x + Math.cos(a) * len, p.y - 4 + Math.sin(a) * len, '#14040a', '#ff2a52', 4.6);
        }
        this.spawnBurst(p.x, p.y - 4, 24, '#ff2a52', '#ffe994', 180, 420, 'spark');
        this.spawnFloatingText(p.x, p.y - 44, 'DEFESA HAKI!', `+0.5×  +฿ ${formatBountyCompact(bonus)}`, '#ff4d6d', 1.3, true);
        // Stagger, armor-break & blast back nearby attackers!
        const burstRadius = 184;
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= burstRadius) {
                const ang = Math.atan2(dy, dx);
                e.parryWindowOpen = false;
                e.hasDealtHit = true;
                const push = e.kind === 'boss' ? 155 : 315;
                this.damageEnemy(e, 16, Math.cos(ang) * push, Math.sin(ang) * push, true, undefined, e.kind === 'boss' ? 43 : 36);
                if (e.hp > 0 && e.guard <= 0)
                    this.stagger(e, e.kind === 'boss' ? 1.1 : 0.95);
                else if (e.hp > 0) {
                    e.state = 'recover';
                    e.stateTimer = e.stateDuration = 0.37;
                    e.followup = 0;
                }
            }
        }
        // Also deflect any hostile bullet in the broader shockwave!
        for (const proj of this.projectiles) {
            if (!proj.fromPlayer && Math.hypot(proj.x - p.x, proj.y - p.y) <= burstRadius * 0.9) {
                this.deflectProjectile(proj);
            }
        }
        this.emitHud(true);
    }
    deflectProjectile(proj) {
        if (proj.fromPlayer)
            return;
        proj.fromPlayer = true;
        proj.deflected = true;
        proj.damage = 68; // instant crisp crit on deflected shots!
        proj.life = 2.0;
        proj.color = '#ffe566';
        // Aim deflected bullet toward nearest hostile enemy!
        let targetAngle = Math.atan2(-proj.vy, -proj.vx);
        let bestDist = 680;
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const d = Math.hypot(e.x - proj.x, e.y - proj.y);
            if (d < bestDist) {
                bestDist = d;
                targetAngle = Math.atan2(e.y - proj.y, e.x - proj.x);
            }
        }
        const speed = Math.hypot(proj.vx, proj.vy) * 1.85;
        proj.vx = Math.cos(targetAngle) * speed;
        proj.vy = Math.sin(targetAngle) * speed;
        proj.angle = targetAngle;
        sound.deflect();
        this.spawnBurst(proj.x, proj.y, 10, '#fff394', '#ff4d6d', 90, 240, 'spark');
        this.spawnFloatingText(proj.x, proj.y - 22, 'DEFLECT!', undefined, '#ffe875', 0.92, true);
    }
    executeDevilFruit() {
        const p = this.player;
        if (!this.inventory.fruit)
            return;
        this.hasUsedFruit = true;
        this.fruitCasts++;
        const awakened = p.fruitCharge >= 99.5;
        p.fruitCharge = awakened ? 0 : Math.max(0, p.fruitCharge - 50);
        const fc = FRUITS[p.fruit];
        const aim = this.getSmartAimAngle(Math.max(260, fc.power?.range ?? 460), true);
        p.facing = aim;
        p.advance = null;
        p.castDuration = 0.24;
        p.castTimer = p.castDuration;
        p.invulnTimer = Math.max(p.invulnTimer, 0.1);
        p.traitTimer = fc.family === 'logia' && p.fruit !== 'darkness' ? (awakened ? 0.58 : 0.36) : 0;
        p.scaleX = 1.28;
        p.scaleY = 0.8;
        this.awakenedColor = fc.primary;
        this.awakenedFlash = awakened ? 1.0 : 0.48;
        this.zoomPunch = awakened ? 0.11 : 0.055;
        this.addTrauma(awakened ? 0.72 : 0.45);
        this.hitstopTimer = awakened ? 0.065 : 0.032;
        const label = (awakened ? fc.awakenedName : fc.skillName).toUpperCase();
        this.spawnFloatingText(p.x, p.y - 50, label, awakened ? 'DESPERTAR' : undefined, fc.secondary, awakened ? 1.42 : 1.18, true);
        if (p.fruit === 'mera') {
            this.addSkill('fist', p.x + Math.cos(aim) * 110, p.y + Math.sin(aim) * 110, awakened ? 155 : 105, 0.95, fc.primary, fc.secondary, aim);
            if (awakened)
                this.addSkill('meteor', p.x + Math.cos(aim) * 190, p.y + Math.sin(aim) * 190 - 70, 175, 1.35, fc.primary, fc.secondary, aim);
            this.castMera(aim, awakened);
        }
        else if (p.fruit === 'goro') {
            this.addSkill('raigo', p.x, p.y, awakened ? 190 : 125, 1.0, fc.primary, fc.secondary);
            this.castGoro(aim, awakened);
        }
        else if (p.fruit === 'gura') {
            this.addSkill('shatter', p.x + Math.cos(aim) * 70, p.y + Math.sin(aim) * 70, awakened ? 190 : 130, 1.0, fc.primary, fc.secondary);
            this.castGura(aim, awakened);
        }
        else if (fc.power) {
            this.castCatalogFruit(fc.power, aim, awakened);
        }
        this.emitHud(true);
    }
    castCatalogFruit(_power, aim, awakened) {
        castFruitSignature(this.player.fruit, aim, awakened, this.makeSignatureApi());
    }
    stagger(e, duration) {
        if (e.hp <= 0 || e.state === 'spawn' || e.overboard)
            return;
        e.stateTimer = e.state === 'stunned' ? Math.max(e.stateTimer, duration) : duration;
        e.stateDuration = e.stateTimer;
        e.state = 'stunned';
        e.followup = 0;
        e.parryWindowOpen = false;
    }
    applyTrait(e, trait, x, y) {
        if (!trait || e.hp <= 0 || e.overboard)
            return;
        const elite = e.kind === 'boss' || e.guard > 0;
        switch (trait) {
            case 'burn':
                e.burnTimer = Math.max(e.burnTimer, 3.2);
                break;
            case 'slow':
                e.slowTimer = Math.max(e.slowTimer, elite ? 0.75 : 1.55);
                break;
            case 'freeze':
                e.slowTimer = Math.max(e.slowTimer, 1.35);
                if (!elite)
                    this.stagger(e, 0.94);
                break;
            case 'push': break;
            case 'pull': {
                const d = Math.hypot(x - e.x, y - e.y) || 1;
                const drag = elite ? 180 : 390;
                e.vx += (x - e.x) / d * drag;
                e.vy += (y - e.y) / d * drag;
                e.slowTimer = Math.max(e.slowTimer, 0.68);
                break;
            }
            case 'break': break;
            case 'shock':
                e.shockTimer = Math.max(e.shockTimer, elite ? 0.64 : 1.05);
                if (!elite)
                    this.stagger(e, 0.39);
                break;
            case 'poison':
                e.poisonTimer = Math.max(e.poisonTimer, 3.4);
                break;
            case 'root':
                e.rootTimer = Math.max(e.rootTimer, elite ? 0.30 : 1.12);
                if (!elite && e.state === 'windup')
                    this.stagger(e, 0.36);
                break;
            case 'charm':
                if (elite)
                    e.slowTimer = Math.max(e.slowTimer, 1.02);
                else {
                    e.charmTimer = Math.max(e.charmTimer, 1.34);
                    e.parryWindowOpen = false;
                    e.followup = 0;
                    e.state = 'chase';
                }
                break;
            case 'lifesteal':
                this.player.hp = Math.min(this.player.maxHp, this.player.hp + (elite ? 7 : 4));
                break;
        }
    }
    castMera(aim, awakened) {
        const p = this.player;
        sound.fruitMera(awakened);
        const angles = awakened ? [aim - 0.34, aim, aim + 0.34] : [aim];
        for (const ang of angles) {
            const speed = 640;
            this.projectiles.push({
                id: this.nextId++,
                x: p.x + Math.cos(ang) * 28,
                y: p.y + Math.sin(ang) * 28,
                vx: Math.cos(ang) * speed,
                vy: Math.sin(ang) * speed,
                radius: awakened ? 34 : 28,
                damage: awakened ? 68 : 54,
                fromPlayer: true,
                deflected: false,
                color: '#ff511a',
                trail: [],
                life: 0.95,
                kind: 'fireball',
                angle: ang,
                hitIds: new Set(),
            });
        }
        // Immediate fiery nova burst around caster!
        const novaR = awakened ? 195 : 118;
        this.shockwaves.push({
            x: p.x,
            y: p.y,
            radius: 16,
            maxRadius: novaR,
            life: 0.42,
            maxLife: 0.42,
            color: '#ff5d1a',
            strokeWidth: awakened ? 12 : 7,
            fillAlpha: 0.22,
        });
        this.spawnBurst(p.x, p.y - 6, awakened ? 38 : 22, '#ff511a', '#ffd147', 120, 380, 'circle');
        this.addDecal(p.x, p.y, awakened ? 72 : 44, Math.random() * 6, 'scorch', 7);
        // Ignite close foes immediately
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            if (dist <= novaR) {
                const ang = Math.atan2(e.y - p.y, e.x - p.x);
                e.burnTimer = 4.2;
                this.damageEnemy(e, awakened ? 42 : 26, Math.cos(ang) * 340, Math.sin(ang) * 340, true, 'mera');
            }
        }
        if (awakened) {
            this.fireZones.push({ x: p.x, y: p.y, radius: 92, life: 4.0, maxLife: 4.0, tickTimer: 0.35 });
        }
    }
    castGoro(aim, awakened) {
        const p = this.player;
        sound.fruitGoro(awakened);
        const maxRange = awakened ? 560 : 410;
        const alive = this.enemies.filter((e) => e.hp > 0 && !e.overboard && e.state !== 'spawn' && Math.hypot(e.x - p.x, e.y - p.y) < maxRange);
        // Sort targets preferring nearest along aim direction
        const sorted = [...alive].sort((a, b) => {
            const da = Math.hypot(a.x - p.x, a.y - p.y);
            const db = Math.hypot(b.x - p.x, b.y - p.y);
            const aa = Math.abs(this.normalizeAngle(Math.atan2(a.y - p.y, a.x - p.x) - aim));
            const ab = Math.abs(this.normalizeAngle(Math.atan2(b.y - p.y, b.x - p.x) - aim));
            return da * (0.7 + aa * 0.4) - db * (0.7 + ab * 0.4);
        });
        const maxChains = awakened ? 8 : 4;
        const targets = sorted.slice(0, maxChains);
        // If no enemies in sight, strike a dramatic sky beam directly down the aim line!
        if (targets.length === 0) {
            const tx = p.x + Math.cos(aim) * 180;
            const ty = p.y + Math.sin(aim) * 180;
            this.skyBeams.push({ x: tx, y: ty, width: awakened ? 76 : 52, life: 0.42, maxLife: 0.42, color: '#00d8ff' });
            this.spawnLightning(p.x, p.y - 8, tx, ty, '#00d8ff', '#ffffff', 5);
            this.shockwaves.push({
                x: tx,
                y: ty,
                radius: 12,
                maxRadius: 125,
                life: 0.36,
                maxLife: 0.36,
                color: '#00e5ff',
                strokeWidth: 7,
                fillAlpha: 0.2,
            });
            return;
        }
        // Call heavenly El Thor Sky Beams!
        const beamCount = awakened ? Math.min(3, targets.length) : 1;
        for (let i = 0; i < beamCount; i++) {
            const t = targets[i];
            this.skyBeams.push({
                x: t.x,
                y: t.y,
                width: awakened ? 72 : 56,
                life: 0.45,
                maxLife: 0.45,
                color: '#00d8ff',
            });
            this.addDecal(t.x, t.y, 44, Math.random() * 6, 'scorch', 5.5);
            this.shockwaves.push({
                x: t.x,
                y: t.y,
                radius: 14,
                maxRadius: awakened ? 145 : 110,
                life: 0.38,
                maxLife: 0.38,
                color: '#38ebff',
                strokeWidth: 7,
                fillAlpha: 0.22,
            });
        }
        // Chain jagged thunderbolts between enemies!
        let prevX = p.x;
        let prevY = p.y - 8;
        let multiKills = 0;
        for (let i = 0; i < targets.length; i++) {
            const e = targets[i];
            this.spawnLightning(prevX, prevY, e.x, e.y - 8, '#00c4ff', '#ffffff', i === 0 ? 5.6 : 4.1);
            prevX = e.x;
            prevY = e.y - 8;
            this.applyTrait(e, 'shock', p.x, p.y);
            const dmg = (i === 0 ? 52 : 35) * (awakened ? 1.37 : 1);
            const ang = Math.atan2(e.y - p.y, e.x - p.x);
            const died = this.damageEnemy(e, Math.round(dmg), Math.cos(ang) * 210, Math.sin(ang) * 210, true, 'goro', 21);
            if (died)
                multiKills++;
            this.spawnBurst(e.x, e.y - 6, 10, '#00d8ff', '#ffffff', 90, 260, 'spark');
        }
        // Detonate nearby barrels in the electric surge
        for (const b of this.barrels) {
            if (b.exploded)
                continue;
            if (targets.some((t) => Math.hypot(t.x - b.x, t.y - b.y) < 110)) {
                this.triggerBarrel(b, true);
            }
        }
        if (multiKills >= 2) {
            this.bumpMultiplier(0.3 * (multiKills - 1));
        }
    }
    castGura(aim, awakened) {
        const p = this.player;
        sound.fruitGura(awakened);
        const punchX = p.x + Math.cos(aim) * 34;
        const punchY = p.y + Math.sin(aim) * 34;
        // Iconic stained-glass atmospheric shatter cracks floating in midair!
        this.spawnGlassCrack(punchX, punchY, awakened ? 1.48 : 1.05);
        if (awakened) {
            this.spawnGlassCrack(p.x - Math.cos(aim) * 44, p.y - Math.sin(aim) * 44, 1.2);
        }
        // Launch sweeping seismic air-wall waves (insane overboard launch power!)
        const waveAngles = awakened ? [aim, aim + Math.PI / 2, aim + Math.PI, aim - Math.PI / 2] : [aim, aim + Math.PI];
        for (let i = 0; i < waveAngles.length; i++) {
            const ang = waveAngles[i];
            const primary = i === 0 || awakened;
            const spd = primary ? 560 : 440;
            this.projectiles.push({
                id: this.nextId++,
                x: p.x + Math.cos(ang) * 26,
                y: p.y + Math.sin(ang) * 26,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: primary ? 58 : 42,
                width: primary ? 128 : 90,
                damage: awakened ? 66 : primary ? 56 : 36,
                fromPlayer: true,
                deflected: false,
                color: '#8ad1ff',
                trail: [],
                life: awakened ? 0.92 : 0.72,
                kind: 'quakewave',
                angle: ang,
                hitIds: new Set(),
            });
        }
        // Ripple huge ocean water shockwaves under the island too!
        this.shockwaves.push({
            x: p.x,
            y: p.y,
            radius: 25,
            maxRadius: awakened ? 380 : 250,
            life: 0.65,
            maxLife: 0.65,
            color: 'rgba(218, 250, 255, 0.75)',
            strokeWidth: 10,
            isWater: true,
        });
        this.shockwaves.push({
            x: punchX,
            y: punchY,
            radius: 10,
            maxRadius: awakened ? 225 : 148,
            life: 0.42,
            maxLife: 0.42,
            color: '#ffffff',
            strokeWidth: 8,
            fillAlpha: 0.22,
        });
        this.addDecal(punchX, punchY, awakened ? 68 : 46, Math.random() * 6, 'crack', 8);
        this.spawnBurst(punchX, punchY - 8, awakened ? 36 : 22, '#ffffff', '#8ad1ff', 140, 420, 'shard');
        // Immediate point-blank guard-shatter & launch!
        const nearR = awakened ? 185 : 120;
        for (const e of this.enemies) {
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dist = Math.hypot(e.x - p.x, e.y - p.y);
            if (dist <= nearR) {
                const ang = Math.atan2(e.y - p.y, e.x - p.x);
                const push = e.kind === 'boss' ? 380 : 760;
                this.damageEnemy(e, awakened ? 42 : 28, Math.cos(ang) * push, Math.sin(ang) * push, true, 'gura', awakened ? 49 : 32);
            }
        }
    }
    // ==================== ENEMY AI & DAMAGE ====================
    damageEnemy(e, rawDmg, kbX, kbY, heavy, element, guardDamage = heavy ? 19 : 6) {
        if (e.hp <= 0 || e.overboard || e.state === 'spawn')
            return false;
        const hasArmor = e.guard > 0;
        const isCrit = e.state === 'stunned' && !hasArmor;
        const mult = isCrit ? (e.kind === 'boss' ? 1.3 : 1.46) : hasArmor ? (element === 'gura' ? 0.78 : e.kind === 'boss' ? 0.35 : 0.54) : 1;
        const dmg = Math.max(1, Math.round(rawDmg * mult));
        e.hp -= dmg;
        e.hitFlash = 0.11;
        e.scaleX = 1.24;
        e.scaleY = 0.78;
        e.lastGuardHit = 3.5;
        if (e.guard > 0) {
            e.guard = Math.max(0, e.guard - guardDamage);
            if (e.guard <= 0) {
                sound.armorBreak();
                this.stagger(e, e.kind === 'boss' ? 2.2 : 1.35);
                this.spawnFloatingText(e.x, e.y - 34, 'GUARDA QUEBRADA!', undefined, '#ffe066', 1.0, true);
            }
        }
        // Apply knockback (armored enemies resist light knockback)
        const kbResist = e.kind === 'boss' ? (e.guard > 0 ? 0.15 : 0.42) : e.guard > 0 ? 0.35 : 1.0;
        e.vx += kbX * kbResist;
        e.vy += kbY * kbResist;
        // Apply fruit charge & combo momentum
        this.combo++;
        if (this.combo > this.maxCombo)
            this.maxCombo = this.combo;
        this.multiplierDecayTimer = this.maxDecayDuration;
        if (this.combo % 5 === 0) {
            this.bumpMultiplier(0.2);
        }
        if (!element) {
            this.player.fruitCharge = Math.min(100, this.player.fruitCharge + (heavy ? 6.25 : 4.15));
        }
        // Impact sparks
        const sparkPrimary = element ? FRUITS[element].primary : isCrit ? '#ffe566' : '#fff7d6';
        const sparkSecondary = element ? FRUITS[element].secondary : '#ff5e3a';
        this.spawnBurst(e.x, e.y - 6, heavy ? 12 : 6, sparkPrimary, sparkSecondary, 80, heavy ? 290 : 190, 'spark');
        if (isCrit || heavy) {
            this.spawnFloatingText(e.x + (Math.random() - 0.5) * 16, e.y - e.radius - 10, `${dmg}${isCrit ? '!' : ''}`, undefined, isCrit ? '#ffe566' : element ? FRUITS[element].secondary : '#ffffff', isCrit ? 1.05 : 0.9, isCrit);
        }
        // Light stagger interrupts non-armored non-windup enemies (or heavy breaks ensign windup!)
        if (e.hp > 0 && e.guard <= 0 && e.kind !== 'boss' && heavy && e.state !== 'stunned' && e.state !== 'recover') {
            e.parryWindowOpen = false;
            e.state = 'recover';
            e.stateTimer = 0.25;
            e.stateDuration = 0.25;
        }
        // Check KO!
        if (e.hp <= 0) {
            this.killEnemy(e, kbX, kbY, heavy);
            return true;
        }
        // Instant Overboard Launch if a stunned non-boss enemy gets slammed heavily near the edge!
        if (this.arenaHasDrop() && e.kind !== 'boss' && e.guard <= 0 && e.hp / e.maxHp < 0.46 && heavy && Math.hypot(e.vx, e.vy) > 460) {
            const projX = e.x + e.vx * 0.16;
            const projY = e.y + e.vy * 0.16;
            if (!onArena(this.arena, projX, projY, -6)) {
                e.hp = 0;
                this.launchOverboard(e, kbX, kbY);
                return true;
            }
        }
        return false;
    }
    arenaHasDrop() {
        return this.arena.aquatic || this.arena.id === 'sky' || this.arena.id === 'volcano';
    }
    launchOverboard(e, kbX, kbY) {
        e.overboard = true;
        e.hp = 0;
        e.state = 'knockout';
        e.parryWindowOpen = false;
        const spd = Math.max(360, Math.hypot(kbX, kbY));
        const ang = Math.atan2(kbY, kbX);
        e.vx = Math.cos(ang) * spd;
        e.vy = Math.sin(ang) * spd;
        e.z = 12;
        e.vz = 260;
        this.kills++;
        // Base bounty immediately; SPLASH KO bonus fires the instant they plunge into the ocean!
        const earned = Math.round(e.bountyValue * this.multiplier);
        this.addBounty(earned, true);
        this.dropLoot(e);
    }
    killEnemy(e, kbX, kbY, heavy) {
        // Check if strong knockback sends the defeated foe flying off an island deck for a SPLASH KO!
        const pushMag = Math.hypot(kbX, kbY);
        if (this.arenaHasDrop() && e.kind !== 'boss' && (heavy || pushMag > 300)) {
            const dirX = kbX !== 0 || kbY !== 0 ? kbX / (pushMag || 1) : Math.cos(this.player.facing);
            const dirY = kbX !== 0 || kbY !== 0 ? kbY / (pushMag || 1) : Math.sin(this.player.facing);
            // Sample outward along knockback trajectory to see if there's open water within flight distance
            for (let dist = 35; dist <= 185; dist += 30) {
                if (!onArena(this.arena, e.x + dirX * dist, e.y + dirY * dist, -4)) {
                    this.launchOverboard(e, dirX * Math.max(410, pushMag), dirY * Math.max(410, pushMag));
                    return;
                }
            }
        }
        this.kills++;
        const earned = Math.round(e.bountyValue * this.multiplier);
        this.addBounty(earned, true);
        this.bumpMultiplier(e.kind === 'boss' ? 1.2 : 0.1);
        // Juicy anime defeat burst
        this.spawnBurst(e.x, e.y - 6, e.kind === 'boss' ? 42 : 15, '#fff5d1', '#ff5938', 90, e.kind === 'boss' ? 420 : 250, 'smoke');
        this.spawnBurst(e.x, e.y - 6, e.kind === 'boss' ? 28 : 10, '#ffe066', '#ffffff', 120, 360, 'star');
        if (e.kind === 'boss') {
            this.slowMoTimer = 0.55;
            this.hitstopTimer = 0.11;
            this.zoomPunch = 0.14;
            this.addTrauma(0.85);
            this.shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 18,
                maxRadius: 290,
                life: 0.55,
                maxLife: 0.55,
                color: '#ffd147',
                strokeWidth: 12,
                fillAlpha: 0.2,
            });
            this.spawnFloatingText(e.x, e.y - 40, 'BOSS DEFEATED!', `+฿ ${formatBountyCompact(earned)}`, '#ffe575', 1.5, true);
        }
        else {
            this.spawnFloatingText(e.x, e.y - 26, `+฿ ${formatBountyCompact(earned)}`, undefined, '#ffe896', 0.88);
        }
        this.dropLoot(e);
        e.hp = 0;
        e.state = 'knockout';
        e.stateTimer = 0.16;
        e.parryWindowOpen = false;
    }
    dropLoot(e) {
        const count = e.kind === 'boss' ? 10 : e.kind === 'brute' ? 4 : 2;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 75 + Math.random() * 120;
            const clamped = clampArena(this.arena, e.x, e.y, 18);
            this.pickups.push({
                id: this.nextId++,
                x: clamped.x,
                y: clamped.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                kind: 'berry',
                value: 35000,
                life: 11,
                maxLife: 11,
                bobPhase: Math.random() * 6.28,
            });
        }
        // Pirate Meat on the Bone heal drop (bosses always drop; mercy chance scales up when player HP is low!)
        const hpRatio = this.player.hp / this.player.maxHp;
        const dropChance = e.kind === 'boss'
            ? 1.0
            : e.kind === 'brute'
                ? hpRatio < 0.75 ? 0.45 : 0.2
                : hpRatio < 0.45 ? 0.18 : 0.04;
        if (Math.random() < dropChance) {
            const clamped = clampArena(this.arena, e.x, e.y, 20);
            this.pickups.push({
                id: this.nextId++,
                x: clamped.x,
                y: clamped.y,
                vx: (Math.random() - 0.5) * 90,
                vy: (Math.random() - 0.5) * 90,
                kind: 'meat',
                value: e.kind === 'boss' ? 40 : 26,
                life: 14,
                maxLife: 14,
                bobPhase: Math.random() * 6.28,
            });
        }
    }
    updateEnemies(dt) {
        const p = this.player;
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (e.hitFlash > 0)
                e.hitFlash = Math.max(0, e.hitFlash - dt);
            e.scaleX += (1 - e.scaleX) * Math.min(1, dt * 13);
            e.scaleY += (1 - e.scaleY) * Math.min(1, dt * 13);
            // Handle overboard tumbling into the sunlit ocean!
            if (e.overboard) {
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                e.vz -= 780 * dt;
                e.z += e.vz * dt;
                e.spinAngle += dt * 14;
                if (e.z <= 0) {
                    if (!onArena(this.arena, e.x, e.y, 0)) {
                        // GLORIOUS SPLASH KO!
                        this.splashKOs++;
                        this.bumpMultiplier(0.4);
                        const bonus = Math.round(250000 * this.multiplier);
                        this.addBounty(bonus, true);
                        if (this.arena.aquatic)
                            sound.splashKO();
                        else
                            sound.hit(true);
                        // Giant turquoise-white ocean geyser splash!
                        this.shockwaves.push({
                            x: e.x,
                            y: e.y,
                            radius: 10,
                            maxRadius: 96,
                            life: 0.62,
                            maxLife: 0.62,
                            color: 'rgba(235, 253, 255, 0.92)',
                            strokeWidth: 7,
                            fillAlpha: 0.28,
                            isWater: true,
                        });
                        this.shockwaves.push({
                            x: e.x,
                            y: e.y,
                            radius: 6,
                            maxRadius: 62,
                            life: 0.45,
                            maxLife: 0.45,
                            color: '#ffffff',
                            strokeWidth: 4,
                            isWater: true,
                        });
                        for (let k = 0; k < 18; k++) {
                            const a = Math.random() * Math.PI * 2;
                            const spd = 45 + Math.random() * 140;
                            this.particles.push({
                                x: e.x,
                                y: e.y,
                                vx: Math.cos(a) * spd,
                                vy: Math.sin(a) * spd * 0.6,
                                z: 4,
                                vz: 140 + Math.random() * 210,
                                size: 5 + Math.random() * 5,
                                endSize: 1.5,
                                color: k % 2 === 0 ? '#ffffff' : '#9ef3ff',
                                alpha: 0.92,
                                life: 0.55 + Math.random() * 0.2,
                                maxLife: 0.72,
                                drag: 0.96,
                                shape: 'circle',
                                angle: 0,
                                spin: 0,
                            });
                        }
                        this.spawnFloatingText(e.x, e.y - 26, this.arena.aquatic ? 'FORA DO CONVÉS!' : 'FORA DA ARENA!', `+0.4×  +฿ ${formatBountyCompact(bonus)}`, '#7ef6ff', 1.18, true);
                    }
                    else {
                        // Landed on edge of deck — quick puff remove
                        this.spawnBurst(e.x, e.y, 12, '#fff5d1', '#c99358', 60, 180, 'smoke');
                    }
                    this.enemies.splice(i, 1);
                }
                continue;
            }
            if (e.state === 'knockout') {
                e.stateTimer -= dt;
                if (e.stateTimer <= 0)
                    this.enemies.splice(i, 1);
                continue;
            }
            e.slowTimer = Math.max(0, e.slowTimer - dt);
            e.rootTimer = Math.max(0, e.rootTimer - dt);
            e.charmTimer = Math.max(0, e.charmTimer - dt);
            e.lastGuardHit -= dt;
            if (e.maxGuard > 0 && e.lastGuardHit < 0 && e.state === 'chase')
                e.guard = Math.min(e.maxGuard, e.guard + dt * (e.kind === 'boss' ? 17 : 11));
            if (e.poisonTimer > 0) {
                e.poisonTimer -= dt;
                e.poisonTick -= dt;
                if (e.poisonTick <= 0) {
                    e.poisonTick = 0.68;
                    if (this.damageEnemy(e, 5, 0, 0, false, 'venom', 2))
                        continue;
                }
            }
            // Mera burn DoT
            if (e.burnTimer > 0) {
                e.burnTimer -= dt;
                e.burnTick -= dt;
                if (e.burnTick <= 0) {
                    e.burnTick = 0.52;
                    const died = this.damageEnemy(e, 7, 0, 0, false, 'mera');
                    if (died)
                        continue;
                }
            }
            if (e.shockTimer > 0)
                e.shockTimer = Math.max(0, e.shockTimer - dt);
            // Update boss cape
            if (e.cape) {
                this.updateCape(e.cape, e.x - Math.cos(e.facing) * 8, e.y - 6, 24 - e.vx * 0.3, -e.vy * 0.3, dt, 9.5);
            }
            // Boarding drop-in spawn animation
            if (e.state === 'spawn') {
                e.stateTimer -= dt;
                const prog = 1 - Math.max(0, e.stateTimer / e.stateDuration);
                e.z = (1 - prog * prog) * 240;
                if (e.stateTimer <= 0) {
                    e.z = 0;
                    e.state = 'chase';
                    e.scaleX = 1.28;
                    e.scaleY = 0.72;
                    this.spawnBurst(e.x, e.y + 6, e.kind === 'boss' ? 18 : 7, '#ead7b5', '#ffffff', 50, 145, 'smoke');
                    if (e.kind === 'boss') {
                        this.addTrauma(0.32);
                        this.shockwaves.push({
                            x: e.x,
                            y: e.y + 4,
                            radius: 14,
                            maxRadius: 115,
                            life: 0.35,
                            maxLife: 0.35,
                            color: '#ffe07a',
                            strokeWidth: 6,
                        });
                    }
                }
                continue;
            }
            const dx = p.x - e.x;
            const dy = p.y - e.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const toPlayer = Math.atan2(dy, dx);
            const enraged = e.kind === 'boss' && e.hp <= e.maxHp * BOSS_ENRAGE_THRESHOLD;
            // Soft separation between enemies so they don't stack into one unreadable blob
            for (let j = i - 1; j >= 0; j--) {
                const o = this.enemies[j];
                if (o.overboard || o.state === 'spawn')
                    continue;
                const sdx = e.x - o.x;
                const sdy = e.y - o.y;
                const sd = Math.hypot(sdx, sdy) || 0.001;
                const minD = e.radius + o.radius + 6;
                if (sd < minD) {
                    const push = ((minD - sd) / minD) * 190 * dt;
                    e.vx += (sdx / sd) * push;
                    e.vy += (sdy / sd) * push;
                    o.vx -= (sdx / sd) * push;
                    o.vy -= (sdy / sd) * push;
                }
            }
            if (e.charmTimer > 0) {
                e.vx += (-Math.cos(toPlayer) * 74 - e.vx) * Math.min(1, dt * 7);
                e.vy += (-Math.sin(toPlayer) * 74 - e.vy) * Math.min(1, dt * 7);
            }
            else if (e.state === 'stunned') {
                e.stateTimer -= dt;
                e.vx *= Math.pow(0.04, dt);
                e.vy *= Math.pow(0.04, dt);
                if (e.stateTimer <= 0) {
                    e.state = 'chase';
                }
            }
            else if (e.state === 'chase') {
                e.facing = toPlayer;
                const speed = e.moveSpeed * e.pressure * (enraged ? 1.16 : 1) * (e.slowTimer > 0 || e.shockTimer > 0 ? 0.56 : 1);
                const goal = nextArenaGoal(this.arena, e.x, e.y, p.x, p.y, e.radius + 4);
                const gAngle = Math.atan2(goal.y - e.y, goal.x - e.x);
                if (e.kind === 'marksman') {
                    if (dist > 315) {
                        e.vx += (Math.cos(gAngle) * speed - e.vx) * Math.min(1, dt * 6);
                        e.vy += (Math.sin(gAngle) * speed - e.vy) * Math.min(1, dt * 6);
                    }
                    else if (dist < 165) {
                        // Strafe / step back slightly
                        e.vx += (-Math.cos(toPlayer) * speed * 0.7 - e.vx) * Math.min(1, dt * 6);
                        e.vy += (-Math.sin(toPlayer) * speed * 0.7 - e.vy) * Math.min(1, dt * 6);
                    }
                    else {
                        e.vx *= Math.pow(0.05, dt);
                        e.vy *= Math.pow(0.05, dt);
                    }
                    e.stateTimer -= dt;
                    if (dist < 440 && e.stateTimer <= 0) {
                        this.beginEnemyWindup(e, toPlayer, 0.71 / e.pressure);
                    }
                }
                else {
                    e.vx += (Math.cos(gAngle) * speed - e.vx) * Math.min(1, dt * 6.5);
                    e.vy += (Math.sin(gAngle) * speed - e.vy) * Math.min(1, dt * 6.5);
                    e.walkCycle += dt * (speed * 0.065);
                    const triggerRange = e.kind === 'assassin' ? 168 : e.kind === 'boss' ? 128 : e.kind === 'brute' ? 88 : 74;
                    if (dist <= triggerRange) {
                        const windupDur = e.kind === 'brute'
                            ? 0.68
                            : e.kind === 'boss'
                                ? enraged ? 0.48 : 0.58
                                : e.kind === 'assassin'
                                    ? 0.48
                                    : 0.52;
                        if (e.kind === 'boss') {
                            const config = BOSSES[e.bossId ?? bossForWave(this.wave).id];
                            e.attackPattern = (e.attackPattern + 1) % config.moves.length;
                            this.beginEnemyWindup(e, toPlayer, config.moves[e.attackPattern].telegraph * (enraged ? 0.8 : 1));
                        }
                        else
                            this.beginEnemyWindup(e, toPlayer, windupDur / e.pressure);
                    }
                    else if (e.kind === 'boss' && dist > 130 && dist < 470 && (p.swimming || Math.random() < dt * (enraged ? 1.13 : 0.75))) {
                        const config = BOSSES[e.bossId ?? bossForWave(this.wave).id];
                        e.attackPattern = (e.attackPattern + 1) % config.moves.length;
                        this.beginEnemyWindup(e, toPlayer, config.moves[e.attackPattern].telegraph * (enraged ? 0.8 : 1));
                    }
                }
            }
            else if (e.state === 'windup') {
                e.stateTimer -= dt;
                e.vx *= Math.pow(0.02, dt);
                e.vy *= Math.pow(0.02, dt);
                // Track player smoothly during early windup, then lock direction for fair dodging/parrying!
                if (e.stateTimer > 0.25) {
                    e.attackAngle = toPlayer;
                    e.facing = toPlayer;
                }
                // Open glowing golden-crimson PARRY GLINT window right before strike!
                const glintWindow = e.kind === 'brute' || e.kind === 'boss' ? 0.3 : 0.26;
                if (e.stateTimer <= glintWindow && !e.parryWindowOpen) {
                    e.parryWindowOpen = true;
                    if (!e.glintSoundPlayed && dist < 380) {
                        e.glintSoundPlayed = true;
                        sound.glint();
                    }
                }
                if (e.stateTimer <= 0) {
                    this.performEnemyAttack(e);
                }
            }
            else if (e.state === 'attack') {
                e.stateTimer -= dt;
                e.vx *= Math.pow(0.06, dt);
                e.vy *= Math.pow(0.06, dt);
                if (e.stateTimer <= 0) {
                    e.parryWindowOpen = false;
                    e.state = 'recover';
                    e.stateTimer = e.kind === 'marksman' ? 0.96 : e.kind === 'brute' ? 0.53 : e.kind === 'boss' ? (enraged ? 0.34 : 0.49) : 0.45;
                    e.stateDuration = e.stateTimer;
                }
            }
            else if (e.state === 'recover') {
                e.stateTimer -= dt;
                e.vx *= Math.pow(0.05, dt);
                e.vy *= Math.pow(0.05, dt);
                if (e.stateTimer <= 0) {
                    if (e.followup > 0 && dist < 176) {
                        e.followup = 0;
                        e.attackPattern = 0;
                        this.beginEnemyWindup(e, toPlayer, 0.42);
                    }
                    else {
                        e.followup = 0;
                        e.state = 'chase';
                        if (e.kind === 'marksman')
                            e.stateTimer = (0.25 + Math.random() * 0.40) / e.pressure;
                    }
                }
            }
            // Move & keep grounded enemies smoothly on island decks
            const motion = e.rootTimer > 0 ? 0.11 : 1;
            const nx = e.x + e.vx * dt * motion;
            const ny = e.y + e.vy * dt * motion;
            const clamped = clampArena(this.arena, nx, ny, e.radius + 4);
            e.x = clamped.x;
            e.y = clamped.y;
        }
    }
    beginEnemyWindup(e, angle, duration) {
        e.state = 'windup';
        e.stateTimer = duration;
        e.stateDuration = duration;
        e.attackAngle = angle;
        e.facing = angle;
        e.parryWindowOpen = false;
        e.glintSoundPlayed = false;
        e.hasDealtHit = false;
        e.scaleX = 0.88;
        e.scaleY = 1.15;
        if (e.kind === 'boss') {
            const config = BOSSES[e.bossId ?? 'ironjaw'];
            const move = config.moves[e.attackPattern % config.moves.length];
            const shape = move.kind === 'tentacles' ? 'rootgiant' : move.kind === 'solar' ? 'raigo' : move.kind === 'skyfall' ? 'falconwing' : move.kind === 'clones' ? 'soulcage' : move.kind === 'slam' ? 'shatter' : 'yata';
            this.addSkill(shape, e.x, e.y, move.kind === 'slam' ? 145 : 82, duration + 0.25, config.color, config.secondary, angle);
        }
    }
    bossHit(x, y, radius, damage, boss) {
        if (Math.hypot(this.player.x - x, this.player.y - y) <= radius + this.player.radius) {
            const angle = Math.atan2(this.player.y - y, this.player.x - x);
            this.hitPlayer(damage, Math.cos(angle) * 310, Math.sin(angle) * 310, true);
        }
        this.powerRing(x, y, radius, BOSSES[boss.bossId ?? 'ironjaw'].color, 0.3);
    }
    bossShot(boss, angle, speed, damage, cannon = false) {
        const color = BOSSES[boss.bossId ?? 'ironjaw'].color;
        this.projectiles.push({
            id: this.nextId++, x: boss.x + Math.cos(angle) * 30, y: boss.y + Math.sin(angle) * 30,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius: cannon ? 10 : 7, damage,
            fromPlayer: false, deflected: false, color, trail: [], life: 2.2, kind: cannon ? 'cannon' : 'bullet', angle, hitIds: new Set(),
        });
    }
    performBossAttack(e, enraged) {
        const config = BOSSES[e.bossId ?? 'ironjaw'];
        const move = config.moves[e.attackPattern % config.moves.length];
        const p = this.player;
        const aim = e.attackAngle;
        const damage = e.attackDamage * (enraged ? 1.16 : 1);
        const c = config.color, s = config.secondary;
        const target = { x: p.x + p.vx * 0.18, y: p.y + p.vy * 0.18 };
        this.spawnFloatingText(e.x, e.y - 58, move.name.toUpperCase(), config.title, c, 0.93, true);
        switch (move.kind) {
            case 'fan': {
                const count = enraged ? 11 : 7;
                for (let i = 0; i < count; i++)
                    this.bossShot(e, aim + (i - (count - 1) / 2) * 0.20, 465, damage * 0.62, true);
                this.addSkill('dragoncoil', e.x, e.y, 110, 0.55, c, s, aim);
                sound.shot();
                break;
            }
            case 'volley':
                for (let i = 0; i < 3 + (enraged ? 2 : 0); i++)
                    this.schedule(i * 0.18, () => {
                        const a = Math.atan2(p.y - e.y, p.x - e.x) + (i % 2 ? 0.10 : -0.10);
                        this.bossShot(e, a, config.id === 'gale' ? 590 : 510, damage * 0.58);
                        this.addSkill(config.id === 'gale' ? 'falconwing' : 'yata', e.x, e.y - 25, 62, 0.38, c, s, a);
                        sound.shot();
                    });
                break;
            case 'charge': {
                const shape = config.id === 'ironjaw' ? 'bisonhorns' : config.id === 'gale' ? 'falconwing' : 'wolfclaw';
                e.vx += Math.cos(aim) * 770;
                e.vy += Math.sin(aim) * 770;
                this.addSkill(shape, e.x + Math.cos(aim) * 90, e.y + Math.sin(aim) * 90, 135, 0.65, c, s, aim);
                for (let i = 0; i < 3; i++)
                    this.schedule(i * 0.09, () => this.bossHit(e.x + Math.cos(aim) * (55 + i * 45), e.y + Math.sin(aim) * (55 + i * 45), 76, damage * 0.72, e));
                e.followup = enraged ? 1 : 0;
                break;
            }
            case 'slam':
                if (config.id === 'kraken') {
                    this.addSkill('blackhole', e.x, e.y, 205, 1.2, c, s);
                    for (let i = 0; i < 3; i++)
                        this.schedule(i * 0.18, () => {
                            const a = Math.atan2(e.y - p.y, e.x - p.x);
                            if (Math.hypot(p.x - e.x, p.y - e.y) < 250) {
                                p.vx += Math.cos(a) * 290;
                                p.vy += Math.sin(a) * 290;
                            }
                        });
                }
                else
                    this.addSkill(config.id === 'sunscar' ? 'buddhapalm' : 'shatter', e.x, e.y, 180, 0.85, c, s);
                this.schedule(0.42, () => this.bossHit(e.x, e.y, config.id === 'sunscar' ? 210 : 160, damage * 1.15, e));
                e.followup = enraged ? 1 : 0;
                break;
            case 'tentacles':
                for (let i = 0; i < (enraged ? 8 : 6); i++) {
                    const a = i * 2.399, d = i === 0 ? 0 : 55 + (i % 3) * 48;
                    const x = target.x + Math.cos(a) * d, y = target.y + Math.sin(a) * d;
                    this.addSkill(config.id === 'sunscar' ? 'buddhapalm' : 'tentacle', x, y, 82, 0.9 + i * 0.07, c, s, a, false, i);
                    this.schedule(0.4 + i * 0.09, () => this.bossHit(x, y, 68, damage * 0.72, e));
                }
                break;
            case 'skyfall': {
                const x = p.x - Math.cos(aim) * 75, y = p.y - Math.sin(aim) * 75;
                const landing = clampArena(this.arena, x, y, e.radius + 5);
                this.addSkill('falconwing', landing.x, landing.y - 100, 115, 0.7, c, s, aim);
                this.schedule(0.25, () => {
                    e.x = landing.x;
                    e.y = landing.y;
                    this.addSkill('wolfclaw', e.x, e.y, 125, 0.5, c, s, aim + Math.PI);
                    this.bossHit(e.x, e.y, 125, damage, e);
                });
                break;
            }
            case 'clones':
                for (let i = 0; i < 3; i++) {
                    const a = aim + i * Math.PI * 2 / 3;
                    const x = p.x + Math.cos(a) * 120, y = p.y + Math.sin(a) * 120;
                    this.addSkill('soulcage', x, y, 105, 1.0, c, s, a, false, i);
                    this.schedule(0.38 + i * 0.12, () => { this.addSkill('wolfclaw', x, y, 92, 0.42, c, s, a + Math.PI); this.bossHit(x, y, 88, damage * 0.64, e); });
                }
                break;
            case 'solar':
                this.addSkill('raigo', target.x, target.y, 145, 1.0, c, s);
                this.schedule(0.58, () => {
                    this.skyBeams.push({ x: target.x, y: target.y, width: 95, life: 0.45, maxLife: 0.45, color: c });
                    this.spawnLightning(target.x, target.y - 480, target.x, target.y, c, s, 9);
                    this.bossHit(target.x, target.y, 112, damage * 1.3, e);
                });
                if (enraged)
                    for (let i = 0; i < 3; i++)
                        this.schedule(0.9 + i * 0.15, () => this.bossShot(e, aim + i * Math.PI * 2 / 3, 490, damage * 0.55, true));
                break;
        }
        this.addTrauma(0.24);
    }
    performEnemyAttack(e) {
        const p = this.player;
        e.state = 'attack';
        e.stateTimer = 0.16;
        e.stateDuration = 0.16;
        e.parryWindowOpen = false;
        e.scaleX = 1.24;
        e.scaleY = 0.82;
        const enraged = e.kind === 'boss' && e.hp <= e.maxHp * BOSS_ENRAGE_THRESHOLD;
        if (e.kind === 'boss') {
            this.performBossAttack(e, enraged);
            return;
        }
        if (e.kind === 'marksman') {
            sound.shot();
            const spd = 415;
            this.projectiles.push({
                id: this.nextId++,
                x: e.x + Math.cos(e.attackAngle) * 20,
                y: e.y + Math.sin(e.attackAngle) * 20,
                vx: Math.cos(e.attackAngle) * spd,
                vy: Math.sin(e.attackAngle) * spd,
                radius: 6.5,
                damage: e.attackDamage,
                fromPlayer: false,
                deflected: false,
                color: '#ff4242',
                trail: [],
                life: 2.2,
                kind: 'bullet',
                angle: e.attackAngle,
                hitIds: new Set(),
            });
            this.spawnBurst(e.x + Math.cos(e.attackAngle) * 26, e.y - 6 + Math.sin(e.attackAngle) * 26, 6, '#ffe594', '#d9d9d9', 40, 120, 'smoke');
            return;
        }
        const lunge = e.kind === 'assassin' ? 680 : e.kind === 'brute' ? 190 : 250;
        e.vx += Math.cos(e.attackAngle) * lunge;
        e.vy += Math.sin(e.attackAngle) * lunge;
        const range = e.kind === 'brute' ? 98 : e.kind === 'assassin' ? 145 : 84;
        const spread = e.kind === 'brute' ? 1.85 : 1.55;
        const dmg = e.attackDamage;
        this.slashArcs.push({
            x: e.x + Math.cos(e.attackAngle) * 10,
            y: e.y + Math.sin(e.attackAngle) * 10,
            angle: e.attackAngle,
            spread,
            radius: range * 0.85,
            swingDir: 1,
            life: 0.17,
            maxLife: 0.17,
            color: e.kind === 'assassin' ? '#c56eff' : '#ff3d3d',
            coreColor: '#ffe9b8',
            heavy: e.kind === 'brute',
            isEnemy: true,
        });
        if (e.hasDealtHit)
            return;
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= range + p.radius * 0.65) {
            const ang = Math.atan2(dy, dx);
            if (Math.abs(this.normalizeAngle(ang - e.attackAngle)) <= spread * 0.56) {
                e.hasDealtHit = true;
                this.hitPlayer(dmg, Math.cos(ang) * 260, Math.sin(ang) * 260);
            }
        }
    }
    hitPlayer(damage, kbX, kbY, armament = false) {
        const p = this.player;
        if (this.phase !== 'playing' || p.invulnTimer > 0)
            return;
        // Active Parry Check!
        if (p.parryTimer > 0) {
            const isPerfect = p.parryTimer > p.parryDuration - PERFECT_PARRY_WINDOW;
            if (isPerfect) {
                this.triggerHakiParryBurst();
                return;
            }
            // Slightly early Guard still blocks 70% damage with clean metallic clack!
            const reduced = Math.max(2, Math.round(damage * 0.3));
            p.hp = Math.max(1, p.hp - reduced);
            p.vx += kbX * 0.45;
            p.vy += kbY * 0.45;
            p.invulnTimer = 0.25;
            p.parryTimer = 0;
            sound.guardBlock();
            this.addTrauma(0.18);
            this.spawnBurst(p.x, p.y - 4, 8, '#ffe9a6', '#ffffff', 60, 170, 'spark');
            this.spawnFloatingText(p.x, p.y - 34, 'GUARD', `-${reduced}`, '#e2e8f0', 0.9);
            this.emitHud(true);
            return;
        }
        if (p.traitTimer > 0 && !armament) {
            p.traitTimer = 0;
            this.spawnFloatingText(p.x, p.y - 33, 'INTANGÍVEL', 'LOGIA', FRUITS[p.fruit].secondary, 0.94);
            this.spawnBurst(p.x, p.y - 5, 13, FRUITS[p.fruit].primary, FRUITS[p.fruit].secondary, 53, 165, 'smoke');
            return;
        }
        const raceShield = p.racialTimer > 0 ? p.build.race === 'cyborg' ? 0.54 : p.build.race === 'human' ? 0.32 : 0 : 0;
        const formShield = this.activeForm()?.shield ?? 0;
        damage = Math.max(1, Math.round(damage * (1 - Math.max(raceShield, formShield))));
        p.hp = Math.max(0, p.hp - damage);
        p.advance = null;
        p.hurtFlash = 0.2;
        p.invulnTimer = 0.48;
        p.vx += kbX;
        p.vy += kbY;
        p.scaleX = 0.8;
        p.scaleY = 1.24;
        this.hurtVignette = 1.0;
        this.hurtFlashTick++;
        this.addTrauma(0.45);
        this.hitstopTimer = 0.04;
        sound.hurt();
        // Trim multiplier fairly (35% drop, never instantly brutal reset from high tier!)
        if (this.multiplier > 1.0) {
            this.multiplier = Math.max(1.0, Math.round(this.multiplier * 0.65 * 10) / 10);
            this.combo = 0;
        }
        this.spawnBurst(p.x, p.y - 4, 12, '#ff334b', '#ffffff', 90, 230, 'spark');
        this.spawnFloatingText(p.x, p.y - 34, `-${damage}`, undefined, '#ff5964', 1.05, true);
        if (p.hp <= 0 && this.inventory.fruit === 'revive' && !p.reviveUsed && p.fruitCharge >= 50) {
            p.reviveUsed = true;
            p.fruitCharge -= 50;
            p.hp = Math.round(p.maxHp * 0.28);
            p.invulnTimer = 1.05;
            this.powerRing(p.x, p.y, 145, FRUITS.revive.primary, 0.54);
            this.spawnFloatingText(p.x, p.y - 51, 'REVIVER!', undefined, FRUITS.revive.secondary, 1.24, true);
            sound.heal();
            this.emitHud(true);
        }
        else if (p.hp <= 0) {
            this.triggerGameOver();
        }
        else {
            this.emitHud(true);
        }
    }
    triggerGameOver() {
        this.phase = 'gameover';
        this.mouseDownLeft = false;
        this.touchSlashHeld = false;
        this.touchMoveX = 0;
        this.touchMoveY = 0;
        this.keys.clear();
        sound.gameOver();
        this.addTrauma(0.75);
        this.spawnBurst(this.player.x, this.player.y, 28, '#ff4d4d', '#ffd147', 100, 320, 'smoke');
        const prevBest = getBestBounty();
        const rank = getBountyRank(this.bounty).title;
        this.lastRun = {
            bounty: Math.round(this.bounty),
            wave: this.wave,
            kills: this.kills,
            parries: this.parries,
            splashKOs: this.splashKOs,
            fruitCasts: this.fruitCasts,
            maxMulti: this.maxMulti,
            maxCombo: this.maxCombo,
            fruit: this.player.fruit,
            build: { ...this.player.build },
            rank,
            isNewRecord: this.bounty > prevBest && this.bounty > 0,
            deflectedKills: this.deflectedKills,
        };
        this.emitHud(true);
    }
    // ==================== PROJECTILES, BARRELS, PICKUPS, ZONES ====================
    updateProjectiles(dt) {
        const p = this.player;
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.life -= dt;
            if (proj.life <= 0) {
                if (proj.splash)
                    this.explodeShot(proj);
                this.projectiles.splice(i, 1);
                continue;
            }
            const prevX = proj.x, prevY = proj.y;
            if (proj.returnAt !== undefined && !proj.returned && proj.life <= proj.returnAt) {
                proj.returned = true;
                const angle = Math.atan2(this.player.y - proj.y, this.player.x - proj.x);
                const speed = Math.hypot(proj.vx, proj.vy);
                proj.vx = Math.cos(angle) * speed;
                proj.vy = Math.sin(angle) * speed;
                proj.angle = angle;
                proj.hitIds.clear();
            }
            if (proj.returned && Math.hypot(proj.x - this.player.x, proj.y - this.player.y) < 24) {
                this.projectiles.splice(i, 1);
                continue;
            }
            if (proj.kind !== 'fireball' && proj.kind !== 'quakewave') {
                proj.trail.push({ x: proj.x, y: proj.y });
                if (proj.trail.length > 6)
                    proj.trail.shift();
            }
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            // Elemental projectile trails
            if (proj.kind === 'fireball') {
                if (Math.random() < 0.85) {
                    this.particles.push({
                        x: proj.x + (Math.random() - 0.5) * proj.radius,
                        y: proj.y + (Math.random() - 0.5) * proj.radius,
                        vx: (Math.random() - 0.5) * 60,
                        vy: -30 - Math.random() * 50,
                        size: 10 + Math.random() * 7,
                        endSize: 1,
                        color: Math.random() < 0.5 ? '#ff511a' : '#ffd147',
                        alpha: 0.85,
                        life: 0.32,
                        maxLife: 0.32,
                        drag: 0.94,
                        shape: 'circle',
                        angle: 0,
                        spin: 0,
                    });
                }
                // Leave burning ember patches along the deck!
                if (onArena(this.arena, proj.x, proj.y, 12) && Math.random() < dt * 7) {
                    this.addPowerZone(proj.x, proj.y, 44, 2.8, '#ff661a', 'burn', 6, 'mera');
                    this.addDecal(proj.x, proj.y, 32, Math.random() * 6, 'scorch', 6.5);
                }
            }
            else if (proj.kind === 'quakewave') {
                proj.width = (proj.width || 95) + dt * 110;
                proj.radius += dt * 42;
                if (Math.random() < 0.55) {
                    this.particles.push({
                        x: proj.x + (Math.random() - 0.5) * 40,
                        y: proj.y + (Math.random() - 0.5) * 40,
                        vx: (Math.random() - 0.5) * 90,
                        vy: (Math.random() - 0.5) * 90,
                        size: 5,
                        endSize: 0.5,
                        color: '#d4f0ff',
                        alpha: 0.8,
                        life: 0.25,
                        maxLife: 0.25,
                        drag: 0.92,
                        shape: 'shard',
                        angle: Math.random() * 6,
                        spin: 8,
                    });
                }
            }
            // Remove bullets far off world
            if (proj.x < this.arena.bounds.minX - 300 ||
                proj.x > this.arena.bounds.maxX + 300 ||
                proj.y < this.arena.bounds.minY - 300 ||
                proj.y > this.arena.bounds.maxY + 300) {
                this.projectiles.splice(i, 1);
                continue;
            }
            if (proj.fromPlayer) {
                const dx = proj.x - prevX, dy = proj.y - prevY;
                const travelSq = dx * dx + dy * dy || 1;
                const meets = (x, y, radius) => {
                    const t = Math.max(0, Math.min(1, ((x - prevX) * dx + (y - prevY) * dy) / travelSq));
                    return (x - prevX - dx * t) ** 2 + (y - prevY - dy * t) ** 2 <= (proj.radius + radius) ** 2;
                };
                let consumed = false;
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const e = this.enemies[j];
                    if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                        continue;
                    if (proj.hitIds.has(e.id))
                        continue;
                    if (meets(e.x, e.y, e.radius)) {
                        proj.hitIds.add(e.id);
                        const kbMag = proj.kind === 'quakewave' ? 690 : proj.trait === 'push' ? 630 : proj.kind === 'fireball' ? 325 : proj.charged || proj.deflected ? 235 : 87;
                        const elem = proj.element ?? (proj.kind === 'fireball' ? 'mera' : proj.kind === 'quakewave' ? 'gura' : undefined);
                        const heavy = Boolean(proj.charged || proj.deflected || proj.kind === 'fireball' || proj.kind === 'quakewave');
                        this.applyTrait(e, proj.trait ?? (proj.kind === 'fireball' ? 'burn' : undefined), proj.x, proj.y);
                        const died = this.damageEnemy(e, proj.damage, Math.cos(proj.angle) * kbMag, Math.sin(proj.angle) * kbMag, heavy, elem, proj.guardDamage ?? (proj.kind === 'quakewave' ? 42 : undefined));
                        if (heavy)
                            this.addTrauma(0.10);
                        sound.hit(heavy, this.combo);
                        if (died && proj.deflected) {
                            this.deflectedKills++;
                            this.bumpMultiplier(0.3);
                        }
                        if (proj.splash)
                            this.explodeShot(proj, e.id);
                        if (!proj.pierce && proj.kind !== 'fireball' && proj.kind !== 'quakewave') {
                            consumed = true;
                            break;
                        }
                    }
                }
                for (const b of consumed ? [] : this.barrels) {
                    if (b.exploded)
                        continue;
                    if (meets(b.x, b.y, b.radius)) {
                        this.triggerBarrel(b, true);
                        if (proj.splash)
                            this.explodeShot(proj);
                        if (!proj.pierce && proj.kind !== 'fireball' && proj.kind !== 'quakewave') {
                            consumed = true;
                            break;
                        }
                    }
                }
                if (consumed) {
                    this.projectiles.splice(i, 1);
                }
            }
            else {
                // Hostile bullet vs Player
                const dist = Math.hypot(p.x - proj.x, p.y - proj.y);
                if (dist <= proj.radius + p.radius + (p.parryTimer > 0 ? 22 : 0)) {
                    if (p.parryTimer > 0 && p.parryTimer > p.parryDuration - PERFECT_PARRY_WINDOW) {
                        this.deflectProjectile(proj);
                        this.triggerHakiParryBurst();
                    }
                    else {
                        this.hitPlayer(proj.damage, proj.vx * 0.45, proj.vy * 0.45, proj.kind === 'cannon');
                        this.projectiles.splice(i, 1);
                    }
                }
            }
        }
    }
    explodeShot(shot, primary) {
        if (!shot.splash)
            return;
        sound.explosion();
        this.addTrauma(shot.charged ? 0.28 : 0.14);
        this.impactArea(shot.x, shot.y, shot.splash, shot.damage * 0.76, shot.color, shot.trait ?? 'push', (shot.guardDamage ?? 22) * 0.76, shot.element, primary);
    }
    triggerBarrel(b, instant = false) {
        if (b.exploded)
            return;
        b.hitFlash = 0.1;
        if (instant) {
            this.explodeBarrel(b);
        }
        else if (b.fuseTimer <= 0) {
            b.fuseTimer = 0.48;
        }
    }
    explodeBarrel(b) {
        if (b.exploded)
            return;
        b.exploded = true;
        sound.explosion();
        this.addTrauma(0.55);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.036);
        const blastR = 132;
        this.shockwaves.push({
            x: b.x,
            y: b.y,
            radius: 12,
            maxRadius: blastR,
            life: 0.36,
            maxLife: 0.36,
            color: '#ff641a',
            strokeWidth: 10,
            fillAlpha: 0.25,
        });
        this.addDecal(b.x, b.y, 52, Math.random() * 6, 'scorch', 9);
        this.spawnBurst(b.x, b.y - 4, 24, '#ff5917', '#ffd147', 120, 360, 'circle');
        this.spawnBurst(b.x, b.y - 4, 14, '#7d4b26', '#4a2a14', 100, 320, 'splinter');
        this.spawnFloatingText(b.x, b.y - 30, 'BOOM!', undefined, '#ffbe3d', 1.2, true);
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                continue;
            const dx = e.x - b.x;
            const dy = e.y - b.y;
            const d = Math.hypot(dx, dy);
            if (d <= blastR + e.radius) {
                const ang = Math.atan2(dy, dx);
                e.burnTimer = 3.0;
                this.damageEnemy(e, 72, Math.cos(ang) * 640, Math.sin(ang) * 640, true, 'mera');
            }
        }
        // Chain-detonate nearby powder kegs!
        for (const o of this.barrels) {
            if (!o.exploded && Math.hypot(o.x - b.x, o.y - b.y) <= blastR + 24) {
                o.fuseTimer = 0.16;
            }
        }
    }
    updateBarrels(dt) {
        for (const b of this.barrels) {
            if (b.exploded)
                continue;
            if (b.hitFlash > 0)
                b.hitFlash = Math.max(0, b.hitFlash - dt);
            if (b.fuseTimer > 0) {
                b.fuseTimer -= dt;
                if (b.fuseTimer <= 0) {
                    this.explodeBarrel(b);
                }
            }
        }
    }
    updatePickups(dt) {
        const p = this.player;
        for (let i = this.pickups.length - 1; i >= 0; i--) {
            const pk = this.pickups[i];
            pk.life -= dt;
            if (pk.life <= 0) {
                this.pickups.splice(i, 1);
                continue;
            }
            pk.vx *= Math.pow(0.05, dt);
            pk.vy *= Math.pow(0.05, dt);
            const dx = p.x - pk.x;
            const dy = p.y - pk.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            // Magnetic zip for Berries & Meat (NOT Devil Fruits so you only swap when intentionally grabbing!)
            const magRange = pk.kind === 'berry' ? 145 + this.inventory.upgrades.magnet * 70 : pk.kind === 'meat' ? 72 : 0;
            if (dist < magRange) {
                const pull = pk.kind === 'berry' ? 540 : 320;
                pk.vx += (dx / dist) * pull * dt * 6;
                pk.vy += (dy / dist) * pull * dt * 6;
            }
            const c = clampArena(this.arena, pk.x + pk.vx * dt, pk.y + pk.vy * dt, 16);
            pk.x = c.x;
            pk.y = c.y;
            const grabDist = pk.kind === 'fruit' ? 28 : 26;
            if (dist <= grabDist) {
                if (pk.kind === 'berry') {
                    sound.berry();
                    this.addBounty(Math.round(pk.value * this.multiplier), false);
                    this.coins += Math.max(3, Math.round(pk.value / 5000));
                    this.spawnBurst(pk.x, pk.y, 4, '#ffe575', '#ffffff', 30, 90, 'spark');
                }
                else if (pk.kind === 'meat') {
                    sound.heal();
                    const healed = Math.min(pk.value, p.maxHp - p.hp);
                    p.hp = Math.min(p.maxHp, p.hp + pk.value);
                    this.spawnBurst(p.x, p.y - 6, 12, '#7aff97', '#ffffff', 60, 160, 'star');
                    this.spawnFloatingText(p.x, p.y - 34, healed > 0 ? `+${Math.round(healed)} HP` : 'FULL HP!', undefined, '#80ff9b', 1.05, true);
                    this.emitHud(true);
                }
                else if (pk.kind === 'fruit' && pk.fruitId) {
                    sound.fruitSwap();
                    this.inventory.fruit = pk.fruitId;
                    p.fruit = pk.fruitId;
                    p.traitTimer = 0;
                    p.form = null;
                    p.fruitCharge = 100; // Instant full AWAKENED charge!
                    p.hp = Math.min(p.maxHp, p.hp + 20);
                    const fc = FRUITS[pk.fruitId];
                    this.shockwaves.push({
                        x: p.x,
                        y: p.y,
                        radius: 12,
                        maxRadius: 125,
                        life: 0.4,
                        maxLife: 0.4,
                        color: fc.primary,
                        strokeWidth: 7,
                        fillAlpha: 0.2,
                    });
                    this.spawnBurst(p.x, p.y - 6, 22, fc.primary, fc.secondary, 100, 280, 'star');
                    this.spawnFloatingText(p.x, p.y - 46, `${fc.name.toUpperCase()}!`, 'MAX CHARGE +20 HP', fc.secondary, 1.28, true);
                    this.emitHud(true);
                }
                this.pickups.splice(i, 1);
            }
        }
    }
    updateFireZones(dt) {
        for (let i = this.fireZones.length - 1; i >= 0; i--) {
            const z = this.fireZones[i];
            z.life -= dt;
            if (z.life <= 0) {
                this.fireZones.splice(i, 1);
                continue;
            }
            z.tickTimer -= dt;
            if (z.tickTimer <= 0) {
                z.tickTimer = 0.61;
                for (let j = this.enemies.length - 1; j >= 0; j--) {
                    const e = this.enemies[j];
                    if (e.hp <= 0 || e.overboard || e.state === 'spawn')
                        continue;
                    if (Math.hypot(e.x - z.x, e.y - z.y) <= z.radius + e.radius * 0.5) {
                        this.applyTrait(e, z.trait ?? 'burn', z.x, z.y);
                        this.damageEnemy(e, z.damage ?? 7, 0, 0, false, z.element ?? 'mera', 2);
                    }
                }
            }
        }
    }
    // ==================== BOUNTY & VFX HELPERS ====================
    addBounty(amount, pop) {
        this.bounty += amount;
        if (pop)
            this.bountyPopTick++;
        const nextRank = getBountyRank(this.bounty);
        if (nextRank.title !== this.currentRankTitle) {
            this.currentRankTitle = nextRank.title;
            sound.fruitSwap();
            this.shockwaves.push({
                x: this.player.x,
                y: this.player.y,
                radius: 16,
                maxRadius: 155,
                life: 0.48,
                maxLife: 0.48,
                color: nextRank.color,
                strokeWidth: 6,
                fillAlpha: 0.14,
            });
            this.spawnBurst(this.player.x, this.player.y - 10, 18, nextRank.color, '#ffffff', 90, 260, 'star');
            this.spawnFloatingText(this.player.x, this.player.y - 68, `${nextRank.title}!`, 'BOUNTY RANK UP', nextRank.color, 1.38, true);
            this.emitHud(true);
        }
    }
    bumpMultiplier(delta) {
        this.multiplier = Math.min(15.0, Math.round((this.multiplier + delta) * 10) / 10);
        if (this.multiplier > this.maxMulti)
            this.maxMulti = this.multiplier;
        this.multiplierDecayTimer = this.maxDecayDuration;
        this.bountyPopTick++;
    }
    addTrauma(amount) {
        this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
    }
    updateShake(dt) {
        this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.4);
        const shake = this.shakeTrauma * this.shakeTrauma * 19 * this.motionScale;
        this.shakeX = (Math.random() * 2 - 1) * shake;
        this.shakeY = (Math.random() * 2 - 1) * shake;
    }
    updateCamera(dt) {
        const p = this.player;
        // Gentle directional look-ahead toward mouse on desktop
        let lookX = 0;
        let lookY = 0;
        if (this.phase === 'playing' && this.inputMode === 'mouse') {
            lookX = Math.max(-55, Math.min(55, (this.mouseWorldX - p.x) * 0.14));
            lookY = Math.max(-35, Math.min(35, (this.mouseWorldY - p.y) * 0.14));
        }
        const portrait = this.width < this.height;
        const targetX = p.x * (portrait ? 0.88 : 0.64) + lookX;
        const targetY = p.y * 0.72 + lookY;
        this.cameraX += (targetX - this.cameraX) * Math.min(1, dt * 6.5);
        this.cameraY += (targetY - this.cameraY) * Math.min(1, dt * 6.5);
        this.zoomPunch *= Math.pow(0.015, dt);
        const desiredZoom = this.getTargetZoom() + this.zoomPunch * this.motionScale;
        this.cameraZoom += (desiredZoom - this.cameraZoom) * Math.min(1, dt * 10);
    }
    spawnBurst(x, y, count, colorA, colorB, minSpd, maxSpd, shape) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = minSpd + Math.random() * (maxSpd - minSpd);
            const life = 0.22 + Math.random() * 0.28;
            this.particles.push({
                x,
                y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                size: shape === 'smoke' ? 7 + Math.random() * 6 : shape === 'star' ? 6 + Math.random() * 5 : 4 + Math.random() * 4.5,
                endSize: shape === 'smoke' ? 1.5 : 0.4,
                color: i % 2 === 0 ? colorA : colorB,
                alpha: 0.95,
                life,
                maxLife: life,
                drag: shape === 'smoke' ? 0.9 : 0.93,
                shape,
                angle: a,
                spin: (Math.random() - 0.5) * 10,
                outline: shape === 'splinter' || shape === 'shard',
            });
        }
        if (this.particles.length > MAX_PARTICLES) {
            this.particles.splice(0, this.particles.length - MAX_PARTICLES);
        }
    }
    spawnLightning(x1, y1, x2, y2, color, coreColor, width) {
        const segs = 7;
        const points = [{ x: x1, y: y1 }];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const jitter = Math.min(34, len * 0.2);
        const branches = [];
        for (let i = 1; i < segs; i++) {
            const t = i / segs;
            const off = (Math.random() - 0.5) * 2 * jitter;
            const px = x1 + dx * t + nx * off;
            const py = y1 + dy * t + ny * off;
            points.push({ x: px, y: py });
            if (Math.random() < 0.4) {
                const ba = Math.atan2(dy, dx) + (Math.random() < 0.5 ? 0.75 : -0.75);
                const bl = 22 + Math.random() * 32;
                branches.push([
                    { x: px, y: py },
                    {
                        x: px + Math.cos(ba) * bl * 0.5 + (Math.random() - 0.5) * 10,
                        y: py + Math.sin(ba) * bl * 0.5 + (Math.random() - 0.5) * 10,
                    },
                    { x: px + Math.cos(ba) * bl, y: py + Math.sin(ba) * bl },
                ]);
            }
        }
        points.push({ x: x2, y: y2 });
        this.lightning.push({
            points,
            branches,
            life: 0.28,
            maxLife: 0.28,
            color,
            coreColor,
            width,
        });
    }
    spawnGlassCrack(x, y, scale) {
        const rayCount = 9;
        const rays = [];
        for (let i = 0; i < rayCount; i++) {
            const a = (i / rayCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
            const len = 72 + Math.random() * 64;
            const kinks = [];
            for (let k = 1; k <= 3; k++) {
                const frac = k / 3;
                const wob = (Math.random() - 0.5) * 16;
                kinks.push({
                    x: Math.cos(a) * len * frac - Math.sin(a) * wob,
                    y: Math.sin(a) * len * frac + Math.cos(a) * wob,
                });
            }
            rays.push({ angle: a, len, kinks });
        }
        this.glassCracks.push({
            x,
            y,
            angle: Math.random() * Math.PI * 2,
            rays,
            rings: [26, 56],
            life: 0.85,
            maxLife: 0.85,
            scale,
        });
    }
    addDecal(x, y, radius, angle, kind, life) {
        this.decals.push({ x, y, radius, angle, kind, life, maxLife: life });
        if (this.decals.length > MAX_DECALS) {
            this.decals.shift();
        }
    }
    spawnFloatingText(x, y, text, subText, color, scale = 1, bold = false) {
        this.floatingTexts.push({
            x,
            y,
            vy: bold ? -52 : -40,
            text,
            subText,
            color,
            scale,
            life: bold ? 0.92 : 0.68,
            maxLife: bold ? 0.92 : 0.68,
            bold,
        });
        if (this.floatingTexts.length > MAX_TEXTS) {
            this.floatingTexts.shift();
        }
    }
    updateSkills(dt) {
        for (let i = this.scheduled.length - 1; i >= 0; i--) {
            const action = this.scheduled[i];
            action.time -= dt;
            if (action.time <= 0) {
                this.scheduled.splice(i, 1);
                action.run();
            }
        }
        for (let i = this.skills.length - 1; i >= 0; i--) {
            const skill = this.skills[i];
            skill.life -= dt;
            if (skill.followPlayer) {
                if (skill.shape === 'snowman') {
                    const angle = (skill.index ?? 0) * Math.PI * 0.66 + this.time * 1.4;
                    skill.x = this.player.x + Math.cos(angle) * 90;
                    skill.y = this.player.y + Math.sin(angle) * 65;
                }
                else {
                    skill.x = this.player.x;
                    skill.y = this.player.y;
                }
            }
            if (skill.life <= 0)
                this.skills.splice(i, 1);
        }
    }
    updateVfx(dt) {
        for (let i = this.slashArcs.length - 1; i >= 0; i--) {
            this.slashArcs[i].life -= dt;
            if (this.slashArcs[i].life <= 0)
                this.slashArcs.splice(i, 1);
        }
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            this.shockwaves[i].life -= dt;
            if (this.shockwaves[i].life <= 0)
                this.shockwaves.splice(i, 1);
        }
        for (let i = this.lightning.length - 1; i >= 0; i--) {
            this.lightning[i].life -= dt;
            if (this.lightning[i].life <= 0)
                this.lightning.splice(i, 1);
        }
        for (let i = this.glassCracks.length - 1; i >= 0; i--) {
            this.glassCracks[i].life -= dt;
            if (this.glassCracks[i].life <= 0)
                this.glassCracks.splice(i, 1);
        }
        for (let i = this.skyBeams.length - 1; i >= 0; i--) {
            this.skyBeams[i].life -= dt;
            if (this.skyBeams[i].life <= 0)
                this.skyBeams.splice(i, 1);
        }
        for (let i = this.afterimages.length - 1; i >= 0; i--) {
            this.afterimages[i].life -= dt;
            if (this.afterimages[i].life <= 0)
                this.afterimages.splice(i, 1);
        }
        for (let i = this.decals.length - 1; i >= 0; i--) {
            this.decals[i].life -= dt;
            if (this.decals[i].life <= 0)
                this.decals.splice(i, 1);
        }
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.life -= dt;
            ft.y += ft.vy * dt;
            ft.vy *= Math.pow(0.28, dt);
            if (ft.life <= 0)
                this.floatingTexts.splice(i, 1);
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.life -= dt;
            if (pt.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            const damp = Math.pow(pt.drag, dt * 60);
            pt.vx *= damp;
            pt.vy *= damp;
            if (pt.vz !== undefined) {
                pt.vz -= 640 * dt;
                pt.z = Math.max(0, (pt.z || 0) + pt.vz * dt);
            }
            pt.angle += pt.spin * dt;
        }
    }
    draw() {
        this.ctx.save();
        this.ctx.scale(this.dpr, this.dpr);
        const state = {
            time: this.time,
            wave: this.wave,
            phase: this.phase,
            player: this.player,
            enemies: this.enemies,
            projectiles: this.projectiles,
            barrels: this.barrels,
            pickups: this.pickups,
            slashArcs: this.slashArcs,
            shockwaves: this.shockwaves,
            lightning: this.lightning,
            glassCracks: this.glassCracks,
            fireZones: this.fireZones,
            skyBeams: this.skyBeams,
            afterimages: this.afterimages,
            particles: this.particles,
            decals: this.decals,
            floatingTexts: this.floatingTexts,
            seagulls: this.seagulls,
            cameraX: this.cameraX,
            cameraY: this.cameraY,
            cameraZoom: this.cameraZoom,
            shakeX: this.shakeX,
            shakeY: this.shakeY,
            hakiFlash: this.hakiFlash * this.motionScale,
            hurtVignette: this.hurtVignette,
            awakenedFlash: this.awakenedFlash * this.motionScale,
            awakenedColor: this.awakenedColor,
            aimWorldX: this.mouseWorldX,
            aimWorldY: this.mouseWorldY,
            showAimReticle: this.inputMode === 'mouse',
            showParryHint: this.parries === 0 && this.wave <= 2,
            skills: this.skills,
        };
        this.renderer.render(this.ctx, this.width, this.height, state);
        this.ctx.restore();
    }
    emitHud(force) {
        if (!force && !this.onHudUpdate)
            return;
        const p = this.player;
        const rankInfo = getBountyRank(this.bounty);
        const activeBoss = this.enemies.find((e) => e.kind === 'boss' && e.hp > 0 && !e.overboard);
        const enemiesRemaining = this.enemies.filter((e) => e.hp > 0 && !e.overboard).length + this.spawnQueue.length;
        this.onHudUpdate({
            phase: this.phase,
            coins: this.coins,
            inventory: { ...this.inventory, upgrades: { ...this.inventory.upgrades } },
            shop: this.shopOffers ? this.shopOffers.map((item) => ({ ...item })) : null,
            hp: Math.ceil(p.hp),
            maxHp: p.maxHp,
            fruit: p.fruit,
            build: p.build,
            map: this.arena.id,
            specCooldown: p.specCooldown,
            heavyCooldown: p.heavyCooldown,
            racialCooldown: p.racialCooldown,
            reloadTimer: p.reloadTimer,
            formTime: p.form?.time ?? 0,
            racialTime: p.racialTimer,
            moonFull: this.moonFull,
            swimming: p.swimming,
            submerged: p.submerged,
            flying: this.canFly(),
            fruitCharge: Math.min(100, Math.floor(p.fruitCharge)),
            isAwakenedReady: p.fruitCharge >= 99.5,
            dashCharges: p.dashCharges,
            maxDashCharges: p.maxDashCharges,
            dashRecharge: p.dashRecharge,
            parryCooldownRatio: Math.min(1, p.parryCooldown / PARRY_RECHARGE),
            bounty: Math.round(this.bounty),
            multiplier: this.multiplier,
            multiplierDecay: this.multiplier > 1.0 ? Math.max(0, Math.min(1, this.multiplierDecayTimer / this.maxDecayDuration)) : 0,
            combo: this.combo,
            rank: rankInfo.title,
            rankColor: rankInfo.color,
            wave: this.wave,
            waveBanner: this.waveBanner ? { ...this.waveBanner } : null,
            enemiesRemaining,
            boss: activeBoss
                ? {
                    id: activeBoss.bossId ?? 'ironjaw',
                    move: BOSSES[activeBoss.bossId ?? 'ironjaw'].moves[activeBoss.attackPattern % BOSSES[activeBoss.bossId ?? 'ironjaw'].moves.length].name,
                    name: activeBoss.name || 'MARINE CAPTAIN',
                    hp: Math.max(0, Math.ceil(activeBoss.hp)),
                    maxHp: activeBoss.maxHp,
                    guard: Math.max(0, Math.ceil(activeBoss.guard)),
                    maxGuard: activeBoss.maxGuard,
                }
                : null,
            muted: sound.isMuted(),
            hasUsedSlash: this.hasUsedSlash,
            hasUsedParry: this.hasUsedParry,
            hasUsedDash: this.hasUsedDash,
            hasUsedFruit: this.hasUsedFruit,
            parryFlashTick: this.parryFlashTick,
            bountyPopTick: this.bountyPopTick,
            hurtFlashTick: this.hurtFlashTick,
            lastRun: this.lastRun ? { ...this.lastRun } : null,
        });
    }
}
