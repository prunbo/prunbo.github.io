import { FRUIT_ORDER, FRUITS } from './fruits.js';
import { WEAPONS, WEAPON_ORDER } from './arsenal.js';
export const UPGRADE_INFO = {
    vitality: { name: 'Coração do Corsário', detail: '+18 de vida máxima e cura 18.' },
    power: { name: 'Punhos de Aço', detail: '+14% de dano em todos os ataques.' },
    haste: { name: 'Passo do Vento', detail: '+9% de velocidade e ataques mais rápidos.' },
    magnet: { name: 'Bússola de Berries', detail: '+70 de alcance para atrair moedas.' },
    dash: { name: 'Soru Avançado', detail: '+1 carga de dash (máximo 5).' },
    haki: { name: 'Haki Aprimorado', detail: '+15% de carga de fruta e defesa mais longa.' },
};
export const EMPTY_INVENTORY = () => ({
    weapon: null, fruit: null, weaponLevel: 1, fruitLevel: 1,
    upgrades: { vitality: 0, power: 0, haste: 0, magnet: 0, dash: 0, haki: 0 },
});
function priceForWeapon(weapon, wave, owned) {
    const config = WEAPONS[weapon];
    const rarity = config.rarity ?? 1;
    return Math.round((owned ? 32 : 38) * rarity + wave * 4 + (owned ? 20 : 0));
}
function priceForFruit(fruit, wave, owned) {
    const config = FRUITS[fruit];
    const rarity = config.rarity ?? 1;
    return Math.round((owned ? 38 : 48) * rarity + wave * 4 + (owned ? 23 : 0));
}
export function generateShop(wave, inventory, random = Math.random) {
    const offers = [];
    const tier = wave >= 9 ? 1.24 : wave >= 5 ? 1.12 : 1;
    if (wave === 1 && !inventory.weapon && !inventory.fruit) {
        const starters = ['cutlass', 'daggers', 'pistol'];
        const chosen = starters[Math.floor(random() * starters.length)];
        offers.push({ id: 'recruit-weapon', kind: 'weapon', weapon: chosen, name: WEAPONS[chosen].name, detail: `Recruta • ${WEAPONS[chosen].spec}`, price: 0, rarity: 'recruta' });
        const fruit = ['mera', 'ice', 'rubber'][Math.floor(random() * 3)];
        offers.push({ id: 'recruit-fruit', kind: 'fruit', fruit, name: FRUITS[fruit].name, detail: `Recruta • ${FRUITS[fruit].skillName}`, price: 28, rarity: 'recruta' });
    }
    else {
        if (random() < 0.74 || !inventory.weapon) {
            const weapon = WEAPON_ORDER[Math.floor(random() * WEAPON_ORDER.length)];
            const owned = inventory.weapon === weapon;
            offers.push({ id: `weapon-${weapon}`, kind: 'weapon', weapon, name: owned ? `${WEAPONS[weapon].name} +${inventory.weaponLevel}` : WEAPONS[weapon].name, detail: owned ? 'Aprimoramento: +22% de dano e habilidade reforçada.' : WEAPONS[weapon].specHint, price: Math.round(priceForWeapon(weapon, wave, owned) / tier), rarity: (WEAPONS[weapon].rarity ?? 1) >= 1.6 ? 'lendário' : (WEAPONS[weapon].rarity ?? 1) >= 1.25 ? 'épico' : 'raro' });
        }
        if (random() < 0.72 || !inventory.fruit) {
            const fruit = FRUIT_ORDER[Math.floor(random() * FRUIT_ORDER.length)];
            const owned = inventory.fruit === fruit;
            offers.push({ id: `fruit-${fruit}`, kind: 'fruit', fruit, name: owned ? `${FRUITS[fruit].name} +${inventory.fruitLevel}` : FRUITS[fruit].name, detail: owned ? 'Aprimoramento: +20% de dano e efeitos mais duradouros.' : FRUITS[fruit].tag, price: Math.round(priceForFruit(fruit, wave, owned) / tier), rarity: (FRUITS[fruit].rarity ?? 1) >= 1.6 ? 'lendário' : (FRUITS[fruit].rarity ?? 1) >= 1.25 ? 'épico' : 'raro' });
        }
    }
    const upgradeIds = Object.keys(UPGRADE_INFO);
    while (offers.length < 3) {
        const upgrade = upgradeIds[Math.floor(random() * upgradeIds.length)];
        if (offers.some((item) => item.upgrade === upgrade))
            continue;
        offers.push({ id: `upgrade-${upgrade}`, kind: 'upgrade', upgrade, name: UPGRADE_INFO[upgrade].name, detail: UPGRADE_INFO[upgrade].detail, price: 24 + wave * 5 + inventory.upgrades[upgrade] * 15, rarity: 'raro' });
    }
    offers.push({ id: 'ration', kind: 'ration', name: 'Banquete do Cozinheiro', detail: 'Restaura 45% da vida máxima.', price: 19 + wave * 3, rarity: 'recruta' });
    return offers.slice(0, 4);
}
