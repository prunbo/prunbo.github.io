export { FRUITS, FRUIT_ORDER } from './fruits.js';
// Union of overlapping axis-aligned island decks & bridges
export const DECK_RECTS = [
    // Main Central Timber Plaza (slightly larger for fast readable brawls)
    { x: -340, y: -215, w: 680, h: 430, kind: 'main', material: 'wood' },
    // West Bridge
    { x: -468, y: -78, w: 142, h: 156, kind: 'bridge', material: 'plank' },
    // East Bridge
    { x: 326, y: -78, w: 142, h: 156, kind: 'bridge', material: 'plank' },
    // West Sandstone Island Pier
    { x: -675, y: -165, w: 220, h: 330, kind: 'pier', material: 'stone' },
    // East Pirate Galleon Forecastle
    { x: 455, y: -165, w: 220, h: 330, kind: 'forecastle', material: 'wood' },
    // North Lookout Dock
    { x: -155, y: -298, w: 310, h: 98, kind: 'lookout', material: 'wood' },
    // South Boarding Jetty
    { x: -155, y: 200, w: 310, h: 98, kind: 'lookout', material: 'wood' },
];
export const WORLD_BOUNDS = {
    minX: -675,
    maxX: 675,
    minY: -298,
    maxY: 298,
};
// Decorative palm anchor corners outside walkable center
export const PALM_TREES = [
    { x: -648, y: -140, scale: 1.05, seed: 0.3 },
    { x: -645, y: 138, scale: 0.92, seed: 2.1 },
    { x: -480, y: -145, scale: 0.78, seed: 4.2 },
];
// Deck lantern warm glow anchors
export const LANTERNS = [
    { x: -318, y: -195 },
    { x: 318, y: -195 },
    { x: -318, y: 195 },
    { x: 318, y: 195 },
    { x: -135, y: -278 },
    { x: 135, y: -278 },
    { x: -135, y: 278 },
    { x: 135, y: 278 },
    { x: 648, y: -140 },
    { x: 648, y: 140 },
];
// Preset explosive keg spawn spots
export const BARREL_SPOTS = [
    { x: -235, y: -125 },
    { x: 235, y: -125 },
    { x: -235, y: 125 },
    { x: 235, y: 125 },
    { x: -555, y: 0 },
    { x: 555, y: 0 },
    { x: 0, y: -245 },
    { x: 0, y: 245 },
];
// Check if point lies on any walkable island deck (with optional inward inset margin)
export function isOnDeck(x, y, margin = 0) {
    for (let i = 0; i < DECK_RECTS.length; i++) {
        const r = DECK_RECTS[i];
        if (x >= r.x + margin &&
            x <= r.x + r.w - margin &&
            y >= r.y + margin &&
            y <= r.y + r.h - margin) {
            return true;
        }
    }
    return false;
}
// Build shrunk walkable interior rectangles where connected bridge/lookout corridors overlap deeply
export function getWalkableBounds(r, margin) {
    const m = Math.min(margin, r.w * 0.4, r.h * 0.4);
    if (r.kind === 'bridge') {
        // Extend horizontally deep into both adjacent decks so entities of any radius glide across seamlessly
        return {
            minX: r.x - 42,
            maxX: r.x + r.w + 42,
            minY: r.y + m,
            maxY: r.y + r.h - m,
        };
    }
    if (r.kind === 'lookout') {
        const isNorth = r.y < 0;
        return {
            minX: r.x + m,
            maxX: r.x + r.w - m,
            minY: isNorth ? r.y + m : r.y - 42,
            maxY: isNorth ? r.y + r.h + 42 : r.y + r.h - m,
        };
    }
    return {
        minX: r.x + m,
        maxX: r.x + r.w - m,
        minY: r.y + m,
        maxY: r.y + r.h - m,
    };
}
// Smoothly clamp an entity inside the union of connected deck rectangles with zero seam snagging
export function clampToDeck(x, y, margin) {
    for (let i = 0; i < DECK_RECTS.length; i++) {
        const b = getWalkableBounds(DECK_RECTS[i], margin);
        if (x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY) {
            return { x, y, clamped: false };
        }
    }
    let bestX = x;
    let bestY = y;
    let bestDistSq = Infinity;
    for (let i = 0; i < DECK_RECTS.length; i++) {
        const b = getWalkableBounds(DECK_RECTS[i], margin);
        const cx = Math.max(b.minX, Math.min(b.maxX, x));
        const cy = Math.max(b.minY, Math.min(b.maxY, y));
        const dx = x - cx;
        const dy = y - cy;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestX = cx;
            bestY = cy;
        }
    }
    return { x: bestX, y: bestY, clamped: true };
}
export const RANK_TIERS = [
    { minBounty: 0, title: 'ROOKIE', color: '#e5d4b1' },
    { minBounty: 2000000, title: 'DECK RAIDER', color: '#9ee37d' },
    { minBounty: 6500000, title: 'SUPERNOVA', color: '#5be3ff' },
    { minBounty: 16000000, title: 'GRAND CORSAIR', color: '#ffd34e' },
    { minBounty: 35000000, title: 'WARLORD', color: '#ff8a3d' },
    { minBounty: 75000000, title: 'EMPEROR', color: '#ff496c' },
    { minBounty: 150000000, title: 'PIRATE KING', color: '#ffe57a' },
];
export function getBountyRank(bounty) {
    let current = RANK_TIERS[0];
    for (const tier of RANK_TIERS) {
        if (bounty >= tier.minBounty)
            current = tier;
    }
    return current;
}
export function formatBounty(bounty) {
    const rounded = Math.round(bounty);
    return rounded.toLocaleString('pt-BR');
}
export function formatBountyCompact(bounty) {
    if (bounty >= 1000000000)
        return `${(bounty / 1000000000).toFixed(2)}B`;
    if (bounty >= 1000000)
        return `${(bounty / 1000000).toFixed(bounty >= 100000000 ? 0 : 1)}M`;
    if (bounty >= 1000)
        return `${Math.round(bounty / 1000)}K`;
    return `${Math.round(bounty)}`;
}
export const BOSS_NAMES = [
    'CAPT. IRONJAW VANCE',
    'COMMODORE REDWAKE',
    'WARLORD KRAKEN MORG',
    'VICE ADMIRAL GALE',
    'BLACKSAIL DARGON',
    'ADMIRAL SUNSCAR',
];
export const SEA_MOODS = [
    // Bright sunlit tropical Grand Line noon
    {
        name: 'SUNBREAK NOON',
        deep: '#0a5e8c',
        mid: '#1484b5',
        shallow: '#2ab3cf',
        wash: 'rgba(255, 244, 200, 0.04)',
        caustic: 'rgba(204, 248, 255, 0.16)',
    },
    // Warm golden hour maritime sunset
    {
        name: 'GOLDEN HORIZON',
        deep: '#0f4c75',
        mid: '#1b6d96',
        shallow: '#3ba3b5',
        wash: 'rgba(255, 168, 76, 0.11)',
        caustic: 'rgba(255, 224, 158, 0.18)',
    },
    // Crimson Grand Line dusk
    {
        name: 'CRIMSON TIDE',
        deep: '#19355c',
        mid: '#274d78',
        shallow: '#45769c',
        wash: 'rgba(235, 82, 96, 0.12)',
        caustic: 'rgba(255, 196, 178, 0.15)',
    },
    // Emerald storm twilight
    {
        name: 'CONQUEROR SQUALL',
        deep: '#083a4d',
        mid: '#105c70',
        shallow: '#1e8a9c',
        wash: 'rgba(92, 225, 255, 0.08)',
        caustic: 'rgba(170, 255, 246, 0.18)',
    },
];
export const DEFAULT_HIGH_SCORES = [
    {
        id: 'seed-1',
        name: 'REDWAKE KAEL',
        bounty: 24500000,
        wave: 8,
        maxMulti: 6.5,
        parries: 18,
        fruit: 'mera',
        rank: 'GRAND CORSAIR',
        date: 1,
    },
    {
        id: 'seed-2',
        name: 'VOLT SIREN VEX',
        bounty: 14200000,
        wave: 6,
        maxMulti: 5.0,
        parries: 12,
        fruit: 'goro',
        rank: 'SUPERNOVA',
        date: 2,
    },
    {
        id: 'seed-3',
        name: 'IRONCLAD TARO',
        bounty: 7800000,
        wave: 4,
        maxMulti: 3.8,
        parries: 7,
        fruit: 'gura',
        rank: 'SUPERNOVA',
        date: 3,
    },
    {
        id: 'seed-4',
        name: 'CORAL FINN',
        bounty: 3100000,
        wave: 3,
        maxMulti: 2.5,
        parries: 4,
        fruit: 'mera',
        rank: 'DECK RAIDER',
        date: 4,
    },
];
