import { DEFAULT_HIGH_SCORES } from './constants.js';
import { DEFAULT_BUILD, RACE_ORDER, WEAPON_ORDER } from './arsenal.js';
import { isFruitId } from './fruits.js';
const KEYS = {
    SCORES: 'bounty_break_scores_v1',
    FRUIT: 'bounty_break_fruit_v1',
    NAME: 'bounty_break_captain_v1',
    MUTED: 'bounty_break_muted_v1',
    BUILD: 'bounty_break_build_v1',
};
const MAX_ENTRIES = 10;
export function loadHighScores() {
    try {
        const raw = localStorage.getItem(KEYS.SCORES);
        if (!raw)
            return [...DEFAULT_HIGH_SCORES];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            return [...DEFAULT_HIGH_SCORES];
        }
        return parsed
            .filter((e) => e && Number.isFinite(e.bounty) && Number.isFinite(e.maxMulti) && typeof e.name === 'string' && isFruitId(e.fruit))
            .sort((a, b) => b.bounty - a.bounty)
            .slice(0, MAX_ENTRIES);
    }
    catch {
        return [...DEFAULT_HIGH_SCORES];
    }
}
export function saveHighScore(entry) {
    const existing = loadHighScores();
    const cleanName = entry.name.trim().toUpperCase().slice(0, 16) || 'STRAW CAPTAIN';
    const next = {
        ...entry,
        name: cleanName,
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: Date.now(),
        isPlayer: true,
    };
    const merged = [...existing, next]
        .sort((a, b) => b.bounty - a.bounty)
        .slice(0, MAX_ENTRIES);
    try {
        localStorage.setItem(KEYS.SCORES, JSON.stringify(merged));
        localStorage.setItem(KEYS.NAME, cleanName);
    }
    catch {
        // ignore quota issues
    }
    return merged;
}
export function getBestBounty() {
    const list = loadHighScores();
    return list.length > 0 ? list[0].bounty : 0;
}
export function loadSavedFruit() {
    try {
        const f = localStorage.getItem(KEYS.FRUIT);
        if (isFruitId(f))
            return f;
    }
    catch {
        // ignore
    }
    return 'mera';
}
export function saveFruit(fruit) {
    try {
        localStorage.setItem(KEYS.FRUIT, fruit);
    }
    catch {
        // ignore
    }
}
export function loadBuild() {
    try {
        const data = JSON.parse(localStorage.getItem(KEYS.BUILD) || 'null');
        if (data) {
            return {
                weapon: WEAPON_ORDER.includes(data.weapon) ? data.weapon : DEFAULT_BUILD.weapon,
                race: RACE_ORDER.includes(data.race) ? data.race : DEFAULT_BUILD.race,
                horns: [0, 1, 2].includes(data.horns) ? data.horns : 0,
            };
        }
    }
    catch {
        // Use the default captain when storage is unavailable.
    }
    return { ...DEFAULT_BUILD };
}
export function saveBuild(build) {
    try {
        localStorage.setItem(KEYS.BUILD, JSON.stringify(build));
    }
    catch { /* Storage is optional. */ }
}
export function loadCaptainName() {
    try {
        const n = localStorage.getItem(KEYS.NAME);
        if (n && n.trim())
            return n.trim().slice(0, 16);
    }
    catch {
        // ignore
    }
    return 'CAPT. RELL';
}
export function saveCaptainName(name) {
    try {
        localStorage.setItem(KEYS.NAME, name.trim().toUpperCase().slice(0, 16));
    }
    catch {
        // ignore
    }
}
export function loadMuted() {
    try {
        return localStorage.getItem(KEYS.MUTED) === '1';
    }
    catch {
        return false;
    }
}
export function saveMuted(muted) {
    try {
        localStorage.setItem(KEYS.MUTED, muted ? '1' : '0');
    }
    catch {
        // ignore
    }
}
