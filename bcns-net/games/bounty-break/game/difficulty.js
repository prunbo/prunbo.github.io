const ARCHETYPES = {
    ensign: { hp: 60, guard: 0, damage: 13, speed: 158 },
    marksman: { hp: 49, guard: 0, damage: 15, speed: 127 },
    brute: { hp: 128, guard: 57, damage: 21, speed: 118 },
    assassin: { hp: 83, guard: 0, damage: 16, speed: 210 },
    boss: { hp: 650, guard: 155, damage: 25, speed: 156 },
};
export function enemyStats(kind, wave) {
    const base = ARCHETYPES[kind];
    const level = Math.max(0, wave - (kind === 'boss' ? 3 : 1));
    const growth = kind === 'boss' ? 0.115 : 0.078;
    const opening = wave === 1 && kind !== 'boss';
    return {
        hp: Math.round(base.hp * (opening ? 0.85 : 1) * (1 + Math.min(level, 22) * growth + Math.max(0, level - 22) * growth * 0.45)),
        guard: Math.round(base.guard * (1 + level * 0.028)),
        damage: Math.round(base.damage * (opening ? 0.76 : 1) * (1 + Math.min(level, 55) * 0.031)),
        speed: base.speed * (1 + Math.min(level, 26) * 0.008),
    };
}
export const HEAVY_RECHARGE = 1.55;
export const PARRY_RECHARGE = 0.65;
export const BOSS_ENRAGE_THRESHOLD = 0.5;
