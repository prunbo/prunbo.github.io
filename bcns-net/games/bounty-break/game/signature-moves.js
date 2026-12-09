import { FRUITS } from './fruits.js';
import { WEAPONS } from './arsenal.js';
import { sound } from './audio.js';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function targets(api, range, count, origin = api.player) {
    return api.enemies.filter((e) => e.hp > 0 && !e.overboard && e.state !== 'spawn' && dist(e, origin) <= range)
        .sort((a, b) => dist(a, origin) - dist(b, origin)).slice(0, count);
}
function strike(api, enemy, damage, fruit, trait, push = 170, guard = 18) {
    const a = Math.atan2(enemy.y - api.player.y, enemy.x - api.player.x);
    api.trait(enemy, trait, api.player.x, api.player.y);
    api.damage(enemy, damage, Math.cos(a) * push, Math.sin(a) * push, true, fruit, guard);
}
function fireFan(api, aim, count, spread, range, damage, color, extra = {}) {
    for (let i = 0; i < count; i++)
        api.fire(aim + (i - (count - 1) / 2) * spread, range, damage, color, extra);
}
export function castFruitSignature(fruit, aim, awakened, api) {
    const p = api.player, fc = FRUITS[fruit], c = fc.primary, s = fc.secondary;
    const mult = (awakened ? 1.38 : 1) * api.power;
    const count = awakened ? 2 : 1;
    const area = (x, y, r, d, trait, guard = 18) => api.impact(x, y, r * (awakened ? 1.2 : 1), d * mult, c, trait, guard, fruit);
    const point = api.point(aim, fc.power?.range ?? 310, 60);
    const target = api.nearest(420, aim);
    const center = target ? { x: target.x, y: target.y } : point;
    const shape = (kind, x = center.x, y = center.y, radius = 90, life = 0.75, angle = aim, follow = false, index = 0) => api.skill(kind, x, y, radius, life, c, s, angle, follow, index);
    switch (fruit) {
        case 'sand':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.32, () => {
                    const e = api.nearest(430, aim);
                    if (!e)
                        return;
                    shape('sandserpent', e.x - Math.cos(aim) * 50, e.y - Math.sin(aim) * 50, 92, 0.72, Math.atan2(e.y - p.y, e.x - p.x));
                    strike(api, e, 25 * mult, fruit, 'slow', 65, 12);
                    if (i === 2 + count) {
                        area(e.x, e.y, 125, 23, 'slow');
                        api.zone(e.x, e.y, 125, 4.5, c, 'slow', 6, fruit);
                    }
                });
            break;
        case 'light': {
            const nodes = targets(api, 440, 4 + count);
            let from = { x: p.x, y: p.y };
            nodes.forEach((e, i) => api.schedule(i * 0.16, () => {
                shape('yata', (from.x + e.x) / 2, (from.y + e.y) / 2, 65, 0.42, Math.atan2(e.y - from.y, e.x - from.x));
                api.lightning(from.x, from.y, e.x, e.y, c, s, 3.5);
                strike(api, e, 28 * mult, fruit, 'shock', 90, 14);
                from = { x: e.x, y: e.y };
            }));
            api.schedule(nodes.length * 0.16 + 0.18, () => {
                api.move(from.x, from.y);
                for (const e of targets(api, 380, 9 + count * 3)) {
                    shape('yata', e.x, e.y - 55, 30, 0.48, Math.PI / 2);
                    strike(api, e, 18 * mult, fruit, 'shock', 40, 8);
                }
            });
            break;
        }
        case 'magma':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.26, () => {
                    const e = targets(api, 390, 3 + count)[i % (3 + count)] ?? target;
                    if (!e)
                        return;
                    shape('dogfang', e.x, e.y - 20, 76, 0.8);
                    area(e.x, e.y, 85, 39, 'burn', 29);
                });
            if (awakened)
                for (let i = 0; i < 5; i++)
                    api.schedule(0.75 + i * 0.18, () => {
                        const e = targets(api, 520, 5)[i] ?? target;
                        if (!e)
                            return;
                        shape('meteor', e.x, e.y - 100, 66, 0.6);
                        area(e.x, e.y, 98, 48, 'burn', 33);
                    });
            api.zone(center.x, center.y, 95, 4, c, 'burn', 8, fruit);
            break;
        case 'ice':
            shape('pheasant', p.x + Math.cos(aim) * 85, p.y + Math.sin(aim) * 85, 105, 0.95);
            api.fire(aim, 480 * (awakened ? 1.2 : 1), 47 * mult, c, { kind: 'element', element: fruit, radius: 37, pierce: true, trait: 'freeze', guardDamage: 27, visual: 'arrow', charged: true });
            if (awakened)
                api.schedule(0.36, () => { area(p.x, p.y, 270, 24, 'freeze', 35); for (const e of targets(api, 280, 20))
                    e.slowTimer = 3; });
            api.zone(point.x, point.y, 70, 3.6, c, 'freeze', 5, fruit);
            break;
        case 'smoke':
            if (target) {
                shape('whiteout', target.x, target.y, 85, 1.15);
                api.trait(target, 'root', p.x, p.y);
                api.schedule(0.65, () => {
                    const e = target;
                    const a = Math.atan2(e.y - p.y, e.x - p.x);
                    strike(api, e, 36 * mult, fruit, 'push', 620, 24);
                    area(e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70, 105, 25, 'slow');
                });
            }
            shape('whiteout', p.x, p.y, 110, 2.5, 0, true);
            api.form(fruit, 3.5, awakened);
            break;
        case 'darkness':
            shape('blackhole', p.x, p.y, awakened ? 190 : 150, 1.8);
            for (let i = 0; i < 4; i++)
                api.schedule(i * 0.31, () => {
                    for (const e of targets(api, awakened ? 265 : 205, 30)) {
                        const a = Math.atan2(p.y - e.y, p.x - e.x);
                        e.vx += Math.cos(a) * 260;
                        e.vy += Math.sin(a) * 260;
                        strike(api, e, 13 * mult, fruit, 'pull', -130, 24);
                    }
                });
            api.schedule(1.32, () => area(p.x, p.y, awakened ? 245 : 175, 56, 'push', 42));
            break;
        case 'snow':
            for (let i = 0; i < 3 + count; i++) {
                shape('snowman', p.x, p.y, 62, 4.8, i * Math.PI * 0.66, true, i);
                for (let j = 0; j < 3; j++)
                    api.schedule(0.8 + j * 1.15 + i * 0.18, () => {
                        const a = i * Math.PI * 0.66 + j * 1.7;
                        const x = p.x + Math.cos(a) * 105, y = p.y + Math.sin(a) * 105;
                        shape('whiteout', x, y, 75, 0.7);
                        area(x, y, 90, 19, 'freeze', 12);
                    });
            }
            api.form(fruit, 5.5, awakened);
            break;
        case 'revive':
            for (let i = 0; i < 4 + count; i++)
                api.schedule(i * 0.2, () => {
                    const e = targets(api, 390, 6)[i % 6];
                    if (!e)
                        return;
                    shape('soulcage', e.x, e.y - 18, 74, 1.1);
                    strike(api, e, 28 * mult, fruit, 'charm', 65, 15);
                    api.heal(3 * mult);
                });
            api.heal(12 * mult);
            break;
        case 'paw':
            shape('pawbubble', center.x, center.y, awakened ? 145 : 100, 1.05);
            for (const e of targets(api, 410, 20, center))
                api.trait(e, 'slow', center.x, center.y);
            api.schedule(0.8, () => { shape('pawbubble', center.x, center.y, awakened ? 205 : 150, 0.48); area(center.x, center.y, awakened ? 225 : 155, 72, 'push', 45); });
            break;
        case 'dough':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.25, () => {
                    const e = targets(api, 420, 5)[i % 5] ?? target;
                    if (!e)
                        return;
                    shape('mochifist', e.x - Math.cos(aim) * 45, e.y - 15, 85, 0.65);
                    strike(api, e, 34 * mult, fruit, 'root', 330, 26);
                    api.zone(e.x, e.y, 58, 4.2, c, 'root', 6, fruit);
                });
            break;
        case 'chop':
            shape('atom', p.x, p.y, 150, 2.8, 0, true);
            for (let i = 0; i < 7 + count * 2; i++)
                api.schedule(i * 0.16, () => {
                    const e = api.nearest(290);
                    if (!e)
                        return;
                    shape('atom', e.x, e.y, 52, 0.45, i * 0.8);
                    strike(api, e, 19 * mult, fruit, 'break', 95, 27);
                });
            api.form(fruit, 4.3, awakened);
            break;
        case 'bomb': {
            const marked = targets(api, 420, 5 + count * 2);
            marked.forEach((e, i) => {
                shape('bombmark', e.x, e.y - 26, 40, 1.15 + i * 0.12, 0, false, i);
                api.schedule(0.85 + i * 0.13, () => { if (e.hp > 0) {
                    shape('bombmark', e.x, e.y, 95, 0.4);
                    area(e.x, e.y, 110, 47, 'push', 38);
                } });
            });
            break;
        }
        case 'barrier': {
            const start = { x: p.x, y: p.y };
            for (let i = 0; i < 5; i++)
                api.schedule(i * 0.17, () => {
                    const x = start.x + Math.cos(aim) * (45 + i * 66), y = start.y + Math.sin(aim) * (45 + i * 66);
                    shape('barrier', x, y, 100, 0.72, aim + Math.PI / 2);
                    area(x, y, 88, 26, 'push', 35);
                });
            api.form(fruit, 4.5, awakened);
            break;
        }
        case 'venom':
            shape('hydra', center.x, center.y, 115, 1.65);
            for (let i = 0; i < 3; i++)
                api.schedule(0.25 + i * 0.3, () => {
                    fireFan(api, aim, 3, 0.38, 330, 22 * mult, c, { kind: 'element', element: fruit, radius: 18, trait: 'poison', visual: 'orb', charged: true });
                });
            api.zone(center.x, center.y, awakened ? 155 : 105, 5.5, c, 'poison', 8, fruit);
            break;
        case 'string':
            shape('birdcage', p.x, p.y, awakened ? 260 : 190, 1.45);
            for (let i = 0; i < 4; i++)
                api.schedule(i * 0.24, () => {
                    for (const e of targets(api, awakened ? 330 : 245, 25)) {
                        api.lightning(p.x, p.y, e.x, e.y, c, s, 2.2);
                        strike(api, e, 20 * mult, fruit, i < 3 ? 'pull' : 'break', i < 3 ? -170 : 250, 22);
                    }
                });
            break;
        case 'soul': {
            const victims = targets(api, 350, 6 + count * 2);
            victims.forEach((e, i) => api.schedule(i * 0.12, () => {
                shape('soulcage', e.x, e.y, 58, 0.65);
                strike(api, e, 30 * mult, fruit, 'charm', 80, 14);
                api.heal(5 * mult);
            }));
            shape('homie', p.x, p.y, 65, 5, 0, true);
            for (let i = 0; i < 4; i++)
                api.schedule(1 + i * 0.8, () => {
                    const e = api.nearest(330);
                    if (!e)
                        return;
                    shape('homie', e.x, e.y, 48, 0.48);
                    strike(api, e, 24 * mult, fruit, 'burn', 100, 18);
                });
            break;
        }
        case 'gravity':
            shape('meteor', center.x, center.y - 170, 105, 1.1, 0.7);
            api.schedule(0.72, () => {
                shape('blackhole', center.x, center.y, 145, 2.2);
                area(center.x, center.y, 155, 58, 'pull', 35);
                api.zone(center.x, center.y, 145, 3.7, c, 'pull', 9, fruit);
            });
            break;
        case 'operation': {
            const victims = targets(api, 360, 12 + count * 3);
            shape('room', p.x, p.y, awakened ? 280 : 210, 1.8);
            victims.forEach((e, i) => api.schedule(0.18 + i * 0.1, () => {
                const other = victims[(i + 1) % victims.length];
                if (other && other !== e) {
                    const x = e.x, y = e.y;
                    e.x = other.x;
                    e.y = other.y;
                    other.x = x;
                    other.y = y;
                }
                shape('room', e.x, e.y, 62, 0.45, i);
                strike(api, e, 27 * mult, fruit, 'break', 75, 45);
            }));
            if (target)
                api.schedule(0.15, () => api.move(target.x - Math.cos(aim) * 28, target.y - Math.sin(aim) * 28));
            break;
        }
        case 'rubber':
            shape('giantpistol', p.x + Math.cos(aim) * 115, p.y + Math.sin(aim) * 115, awakened ? 165 : 110, 0.85);
            api.fire(aim, awakened ? 370 : 260, 48 * mult, c, { kind: 'element', element: fruit, radius: awakened ? 75 : 53, pierce: true, trait: 'push', guardDamage: 34, visual: 'blade', charged: true });
            api.form(fruit, 7.5, awakened);
            break;
        case 'flower':
            targets(api, 390, 5 + count * 2).forEach((e, i) => api.schedule(i * 0.18, () => {
                shape('flowerarms', e.x, e.y, 76, 0.85, i);
                strike(api, e, 29 * mult, fruit, 'root', 65, 18);
            }));
            if (awakened)
                api.schedule(1.05, () => { shape('flowerarms', center.x, center.y, 165, 1.4); area(center.x, center.y, 175, 44, 'root', 26); });
            break;
        case 'love':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.19, () => {
                    fireFan(api, aim, 3, 0.24, 380, 22 * mult, c, { kind: 'element', element: fruit, radius: 26, trait: 'charm', pierce: true, visual: 'orb', charged: true });
                });
            for (const e of targets(api, 390, 14)) {
                shape('heartpetal', e.x, e.y - 22, 48, 0.8);
                api.trait(e, 'charm', p.x, p.y);
            }
            break;
        case 'wolf':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.2, () => {
                    const e = api.nearest(330, aim);
                    if (!e)
                        return;
                    shape('wolfclaw', e.x, e.y, 88, 0.5, Math.atan2(e.y - p.y, e.x - p.x));
                    api.move(e.x - Math.cos(aim) * 22, e.y - Math.sin(aim) * 22);
                    strike(api, e, 31 * mult, fruit, 'push', 190, 23);
                });
            api.form(fruit, 7, awakened);
            break;
        case 'falcon':
            api.dash(aim, 1080, 0.3);
            shape('falconwing', p.x + Math.cos(aim) * 80, p.y + Math.sin(aim) * 80, 120, 1.1, 0, true);
            for (let i = 0; i < 3 + count; i++)
                api.schedule(0.12 + i * 0.16, () => {
                    const e = targets(api, 330, 5)[i % 5];
                    if (!e)
                        return;
                    shape('falconwing', e.x, e.y - 45, 60, 0.48, aim);
                    area(e.x, e.y, 74, 26, 'push', 20);
                });
            api.form(fruit, 6.5, awakened);
            break;
        case 'bison':
            shape('bisonhorns', p.x + Math.cos(aim) * 55, p.y + Math.sin(aim) * 55, 110, 0.9);
            api.dash(aim, 1130, 0.25);
            for (let i = 0; i < 4; i++)
                api.schedule(i * 0.09, () => { shape('bisonhorns', p.x, p.y, 72, 0.4, aim, true); area(p.x, p.y, 75, 24, 'break', 43); });
            api.schedule(0.43, () => area(p.x, p.y, 130, 44, 'push', 58));
            api.form(fruit, 7, awakened);
            break;
        case 'giraffe':
            for (let i = 0; i < 3; i++)
                api.schedule(i * 0.24, () => {
                    shape('giraffeneck', p.x, p.y, awakened ? 240 : 180, 0.7, aim + i * 2.1);
                    area(p.x, p.y, awakened ? 235 : 175, 31, 'push', 26);
                });
            api.form(fruit, 8, awakened);
            break;
        case 'leopard':
            for (let i = 0; i < 7; i++)
                api.schedule(i * 0.09, () => {
                    const x = p.x + Math.cos(aim) * (45 + i * 28), y = p.y + Math.sin(aim) * (45 + i * 28);
                    shape('leopardkick', x, y, 47, 0.36, aim);
                    area(x, y, 45, 16, 'shock', 16);
                });
            api.schedule(0.75, () => { shape('raigo', p.x + Math.cos(aim) * 120, p.y + Math.sin(aim) * 120, 85, 0.5); area(p.x + Math.cos(aim) * 120, p.y + Math.sin(aim) * 120, 110, 37, 'break', 40); });
            api.form(fruit, 7, awakened);
            break;
        case 'human':
            shape('humanheart', p.x, p.y, 160, 2.5, 0, true);
            api.heal(24 * mult);
            api.form(fruit, 9, awakened);
            for (const e of targets(api, 180, 20))
                strike(api, e, 20 * mult, fruit, 'charm', 250, 12);
            break;
        case 'allosaurus':
            if (target) {
                shape('dinojaw', target.x, target.y, 105, 0.9);
                api.trait(target, 'root', p.x, p.y);
                api.schedule(0.5, () => { strike(api, target, 48 * mult, fruit, 'break', 310, 47); shape('dinojaw', p.x, p.y, 145, 0.7); area(p.x, p.y, 145, 39, 'push', 32); });
            }
            api.form(fruit, 8, awakened);
            break;
        case 'buddha':
            shape('buddhapalm', center.x, center.y - 110, 145, 1.2);
            api.schedule(0.55, () => { shape('buddhapalm', center.x, center.y, awakened ? 220 : 165, 0.8); area(center.x, center.y, awakened ? 235 : 175, 62, 'push', 48); });
            api.form(fruit, 8.5, awakened);
            break;
        case 'phoenix':
            shape('phoenixbird', p.x + Math.cos(aim) * 70, p.y + Math.sin(aim) * 70, 130, 1.2, aim);
            api.dash(aim, 1060, 0.3);
            api.heal(20 * mult);
            api.form(fruit, 8, awakened);
            for (let i = 0; i < 5; i++)
                api.schedule(i * 0.16, () => { const e = targets(api, 300, 5)[i % 5]; if (e) {
                    shape('phoenixbird', e.x, e.y, 58, 0.5, aim);
                    strike(api, e, 24 * mult, fruit, 'burn', 120, 16);
                } api.heal(2); });
            break;
        case 'kitsune':
            for (let i = 0; i < 3 + count; i++)
                api.schedule(i * 0.19, () => {
                    const e = targets(api, 420, 5)[i % 5];
                    if (!e)
                        return;
                    shape('foxclone', e.x - 35, e.y - 15, 80, 0.85, aim);
                    strike(api, e, 31 * mult, fruit, 'freeze', 130, 23);
                });
            if (awakened)
                for (let i = 0; i < 9; i++)
                    api.schedule(0.85 + i * 0.055, () => area(center.x + Math.cos(i * 2.4) * 85, center.y + Math.sin(i * 2.4) * 85, 65, 17, 'freeze', 15));
            api.form(fruit, 8, awakened);
            break;
        case 'dragon':
            shape('dragoncoil', p.x, p.y, 165, 1.6, 0, true);
            api.form(fruit, 8, awakened);
            for (let i = 0; i < 4; i++)
                api.schedule(i * 0.24, () => {
                    fireFan(api, aim + Math.sin(i) * 0.16, 2, 0.24, 330, 22 * mult, c, { kind: 'element', element: fruit, radius: 38, trait: 'burn', pierce: true, visual: 'orb', charged: true });
                    shape('falconwing', p.x + Math.cos(aim) * 125, p.y + Math.sin(aim) * 125, 100, 0.42, aim);
                });
            if (awakened)
                api.schedule(1.15, () => { shape('dragoncoil', center.x, center.y, 190, 1.2); area(center.x, center.y, 205, 48, 'push', 36); });
            break;
        case 'forest':
            for (let i = 0; i < 5 + count; i++)
                api.schedule(i * 0.15, () => {
                    const x = p.x + Math.cos(aim) * (45 + i * 60), y = p.y + Math.sin(aim) * (45 + i * 60);
                    shape('rootgiant', x, y, 65 + i * 6, 0.9, aim);
                    area(x, y, 58, 22, 'root', 18);
                });
            api.schedule(0.85, () => { shape('rootgiant', center.x, center.y, 145, 2.4); api.zone(center.x, center.y, 140, 5.5, c, 'root', 7, fruit); api.heal(15 * mult); });
            api.form(fruit, 8, awakened);
            break;
        default: break;
    }
    if (['sand', 'magma', 'venom', 'gravity', 'forest', 'dragon', 'buddha'].includes(fruit))
        sound.fruitMera(awakened);
    else if (['light', 'kitsune', 'leopard', 'ice', 'snow'].includes(fruit))
        sound.fruitGoro(awakened);
    else
        sound.fruitGura(awakened);
}
export function castWeaponSignature(id, aim, api) {
    const p = api.player, w = WEAPONS[id], c = w.color ?? '#efc982', s = '#fff4d5', power = api.weaponPower;
    const point = api.point(aim, w.specRange, 70);
    const area = (x, y, r, damage, trait, guard = w.heavyGuard) => api.impact(x, y, r, damage * power, c, trait, guard);
    const shape = (kind, x = point.x, y = point.y, radius = 95, life = 0.7, angle = aim, follow = false, index = 0) => api.skill(kind, x, y, radius, life, c, s, angle, follow, index);
    const shot = (angle, damage, extra = {}) => api.fire(angle, w.specRange, damage * power, c, { charged: true, ...extra });
    switch (id) {
        case 'daggers':
            for (let i = 0; i < 4; i++)
                api.schedule(i * 0.11, () => { const e = api.nearest(230, aim); if (!e)
                    return; shape('wolfclaw', e.x, e.y, 58, 0.34, i % 2 ? 0.7 : -0.7); api.move(e.x - Math.cos(aim) * 20, e.y - Math.sin(aim) * 20); strike(api, e, w.specDamage * power * 0.28, 'mera', undefined, 70, 16); });
            break;
        case 'cutlass':
            shot(aim, w.specDamage * power, { visual: 'blade', radius: 55, pierce: true, guardDamage: 42 });
            break;
        case 'spear':
            for (let i = 0; i < 3; i++)
                api.schedule(i * 0.14, () => shot(aim + (i - 1) * 0.09, w.specDamage * power * 0.62, { visual: 'beam', radius: 25, pierce: true, guardDamage: 27 }));
            break;
        case 'axe':
            shape('shatter', point.x, point.y, 120, 0.8);
            api.schedule(0.28, () => area(point.x, point.y, 150, w.specDamage * power, 'break', 80));
            break;
        case 'bazooka':
            for (let i = 0; i < 3; i++)
                api.schedule(i * 0.24, () => { shape('meteor', point.x + (i - 1) * 70, point.y - 90, 72, 0.65); area(point.x + (i - 1) * 70, point.y, 112, w.specDamage * power * 0.57, 'push', 76); });
            break;
        case 'gatling':
            for (let i = 0; i < 12; i++)
                api.schedule(i * 0.055, () => shot(aim + Math.sin(i * 2.1) * 0.28, w.specDamage * power * 0.14, { visual: 'beam', radius: 9, guardDamage: 11 }));
            break;
        case 'pistol':
            shot(aim, w.specDamage * power, { visual: 'beam', radius: 10, pierce: true, guardDamage: 38 });
            break;
        case 'bow':
            for (let i = 0; i < 7; i++)
                api.schedule(i * 0.1, () => { const e = api.nearest(380); const x = e ? e.x + (i % 3 - 1) * 28 : point.x, y = e ? e.y : point.y; shape('pheasant', x, y - 65, 34, 0.5, Math.PI / 2); area(x, y, 45, w.specDamage * power * 0.24, 'root', 18); });
            break;
        case 'sling':
            shape('hydra', point.x, point.y, 100, 1.5);
            area(point.x, point.y, 105, w.specDamage * power, 'poison', 26);
            api.zone(point.x, point.y, 110, 5, c, 'poison', 8);
            break;
        case 'gauntlet':
            for (let i = 0; i < 8; i++)
                api.schedule(i * 0.085, () => { const e = api.nearest(250, aim); if (!e)
                    return; shape('gauntlet', e.x - Math.cos(aim) * 35, e.y, 48, 0.35, aim); strike(api, e, w.specDamage * power * 0.16, 'mera', 'push', 140, 17); });
            break;
        case 'whip':
            shape('whip', p.x, p.y, 150, 2.3, 0, true);
            for (let i = 0; i < 6; i++)
                api.schedule(i * 0.27, () => { shape('whip', p.x, p.y, 150, 0.55, i * 1.1, true); area(p.x, p.y, 143, w.specDamage * power * 0.23, 'slow', 17); });
            break;
        case 'chakram':
            shape('chakram', p.x, p.y, 145, 2.4, 0, true);
            for (let i = 0; i < 7; i++)
                api.schedule(i * 0.25, () => area(p.x + Math.cos(i * 1.7) * 90, p.y + Math.sin(i * 1.7) * 90, 78, w.specDamage * power * 0.22, 'break', 21));
            break;
        case 'tonfa':
            for (let i = 0; i < 3; i++)
                api.schedule(i * 0.18, () => { const x = p.x + Math.cos(aim) * (55 + i * 78), y = p.y + Math.sin(aim) * (55 + i * 78); shape('shatter', x, y, 70 + i * 13, 0.55); area(x, y, 72 + i * 16, w.specDamage * power * 0.48, 'break', 48); });
            break;
        case 'kanabo':
            shape('kanabo', point.x, point.y - 45, 115, 1.05);
            shape('raigo', point.x, point.y, 140, 0.9);
            api.schedule(0.62, () => { api.lightning(point.x, point.y - 400, point.x, point.y, c, s, 13); area(point.x, point.y, 175, w.specDamage * power, 'shock', 95); });
            break;
        case 'anchor':
            shape('anchor', p.x + Math.cos(aim) * 110, p.y + Math.sin(aim) * 110, 100, 0.9);
            for (const e of targets(api, 400, 20)) {
                const d = Math.abs(Math.sin(aim) * (e.x - p.x) - Math.cos(aim) * (e.y - p.y));
                if (d < 75) {
                    api.trait(e, 'pull', p.x, p.y);
                    strike(api, e, w.specDamage * power * 0.7, 'mera', 'pull', -520, 60);
                }
            }
            api.dash(aim, 960, 0.27);
            break;
        case 'scythe':
            shape('scythe', p.x, p.y, 160, 2.1, 0, true);
            for (let i = 0; i < 5; i++)
                api.schedule(i * 0.25, () => { const hits = targets(api, 160, 20); for (const e of hits) {
                    strike(api, e, w.specDamage * power * 0.24, 'mera', 'lifesteal', 100, 28);
                    api.heal(2);
                } shape('scythe', p.x, p.y, 160, 0.45, i, true); });
            break;
        case 'trident':
            fireFan(api, aim, 5, 0.17, w.specRange, w.specDamage * power * 0.3, c, { visual: 'arrow', radius: 23, pierce: true, trait: 'push', splash: 54, guardDamage: 25 });
            shape('pheasant', point.x, point.y, 100, 0.8);
            break;
        case 'katana': {
            const e = api.nearest(w.specRange, aim);
            if (e) {
                api.move(e.x + Math.cos(aim) * 24, e.y + Math.sin(aim) * 24);
                for (let i = 0; i < 5; i++)
                    api.schedule(i * 0.085, () => { shape('heartpetal', e.x, e.y, 75, 0.55, i * 1.1); strike(api, e, w.specDamage * power * 0.26, 'mera', 'break', 75, 29); });
            }
            break;
        }
        case 'shuriken':
            shape('shuriken', p.x, p.y, 125, 1.2, 0, true);
            for (let i = 0; i < 8; i++)
                api.schedule(0.28 + i * 0.08, () => { const a = aim + (i - 3.5) * 0.16; shot(a, w.specDamage * power * 0.2, { visual: 'arrow', radius: 13, pierce: true, guardDamage: 15 }); });
            break;
        case 'musket':
            shot(aim, w.specDamage * power, { visual: 'beam', radius: 14, pierce: true, guardDamage: 70, trait: 'slow' });
            for (const e of targets(api, 700, 2))
                if (e.kind === 'boss')
                    e.slowTimer = 2.4;
            break;
        case 'harpoon': {
            const e = api.nearest(w.specRange, aim);
            if (e) {
                shape('harpoon', (p.x + e.x) / 2, (p.y + e.y) / 2, 100, 0.9, Math.atan2(e.y - p.y, e.x - p.x));
                api.lightning(p.x, p.y, e.x, e.y, c, s, 4);
                strike(api, e, w.specDamage * power * 0.75, 'mera', 'pull', -390, 60);
                api.schedule(0.55, () => area(e.x, e.y, 100, w.specDamage * power * 0.5, 'break', 56));
            }
            break;
        }
    }
    sound.hit(true, 12);
}
