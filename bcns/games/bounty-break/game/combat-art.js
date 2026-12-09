import { RACES, WEAPONS } from './arsenal.js';
import { FRUITS } from './fruits.js';
const TAU = Math.PI * 2;
const INK = '#161d28';
function path(ctx, pts, color) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2)
        ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
}
export function drawCaptainWeapon(ctx, p, angle, time) {
    const w = WEAPONS[p.build.weapon];
    const tint = FRUITS[p.fruit];
    const haki = p.parryTimer > 0;
    const edge = haki ? '#e95070' : '#f4f5ed';
    ctx.save();
    ctx.translate(Math.cos(angle) * 12, -3 + Math.sin(angle) * 8);
    ctx.rotate(angle);
    ctx.scale(w.size, w.size);
    const color = w.color ?? '#d6ab6a';
    if (!p.armed || w.icon === 'gauntlet' || w.icon === 'tonfa') {
        path(ctx, [-7, -5, 11, -6, 18, -2, 17, 7, 5, 10, -5, 5], color);
        ctx.fillStyle = '#f4e2bf';
        ctx.fillRect(3, -3, 9, 2);
        if (w.icon === 'tonfa') {
            ctx.strokeStyle = color;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(6, 5);
            ctx.lineTo(8, 20);
            ctx.stroke();
        }
    }
    else if (w.icon === 'whip') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.bezierCurveTo(17, -20, 35, 22, 63, -8);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.6;
        ctx.stroke();
    }
    else if (w.icon === 'chakram') {
        ctx.beginPath();
        ctx.arc(20, 0, 17, 0, TAU);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.translate(20, 0);
            ctx.rotate(i * Math.PI / 2);
            path(ctx, [12, -3, 28, 0, 12, 3], edge);
            ctx.restore();
        }
    }
    else if (w.icon === 'kanabo') {
        path(ctx, [-13, -3, 38, -4, 42, 5, -13, 4], '#725143');
        for (let i = 0; i < 5; i++)
            path(ctx, [7 + i * 7, -5, 10 + i * 7, -12, 15 + i * 7, -5], color);
    }
    else if (w.icon === 'anchor') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(42, 0);
        ctx.moveTo(30, -13);
        ctx.lineTo(30, 13);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(36, 0, 17, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
    }
    else if (w.icon === 'scythe') {
        path(ctx, [-12, -2, 43, -3, 44, 3, -12, 3], '#6c4c45');
        ctx.beginPath();
        ctx.arc(41, -8, 23, -1.4, 1.0);
        ctx.strokeStyle = color;
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(41, -8, 23, -1.4, 0.8);
        ctx.strokeStyle = edge;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    else if (w.icon === 'trident') {
        path(ctx, [-16, -2, 36, -2, 36, 3, -16, 3], color);
        for (const y of [-10, 0, 10])
            path(ctx, [29, y - 3, 53, y, 29, y + 3], edge);
        ctx.fillStyle = color;
        ctx.fillRect(28, -10, 5, 20);
    }
    else if (w.icon === 'shuriken') {
        ctx.save();
        ctx.translate(19, 0);
        ctx.rotate(time * 3);
        path(ctx, [0, -20, 6, -6, 20, 0, 6, 6, 0, 20, -6, 6, -20, 0, -6, -6], color);
        ctx.restore();
    }
    else if (w.icon === 'harpoon') {
        path(ctx, [-15, -3, 37, -3, 37, 3, -15, 3], '#6e5743');
        path(ctx, [29, -6, 55, 0, 29, 6, 36, 0], color);
        path(ctx, [35, -5, 44, -15, 48, -12, 41, -3], edge);
    }
    else if (w.icon === 'bow') {
        ctx.strokeStyle = '#20242b';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(8, -20);
        ctx.quadraticCurveTo(47, 0, 8, 20);
        ctx.stroke();
        ctx.strokeStyle = '#e9bd74';
        ctx.lineWidth = 3.7;
        ctx.stroke();
        ctx.strokeStyle = '#eff0de';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(8, -20);
        ctx.lineTo(p.attackTimer > 0 ? 16 : 5, 0);
        ctx.lineTo(8, 20);
        ctx.moveTo(4, 0);
        ctx.lineTo(36, 0);
        ctx.stroke();
    }
    else if (w.icon === 'sling') {
        ctx.strokeStyle = '#6b4d35';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(15, 0);
        ctx.lineTo(30, -12);
        ctx.moveTo(15, 0);
        ctx.lineTo(30, 12);
        ctx.stroke();
        ctx.strokeStyle = '#9edbb3';
        ctx.lineWidth = 2.7;
        ctx.beginPath();
        ctx.moveTo(30, -12);
        ctx.lineTo(12, 0);
        ctx.lineTo(30, 12);
        ctx.stroke();
    }
    else if (w.reload) {
        const big = w.class === 'heavy';
        const len = big ? 41 : 32;
        const thick = big ? 7 : 4.6;
        path(ctx, [-10, -4, 14, -4, 17, 5, 7, 6, 0, 13, -5, 12], '#705043');
        path(ctx, [4, -thick, len, -thick, len + 2, thick, 4, thick], haki ? '#512b45' : '#546477');
        ctx.fillStyle = '#afbcbd';
        ctx.fillRect(8, -thick + 1, len - 9, 2);
        ctx.fillStyle = '#f2ba6d';
        ctx.fillRect(len - 5, -thick - 1, 4, thick * 2 + 2);
        if (w.icon === 'gatling') {
            ctx.fillStyle = '#222b39';
            ctx.fillRect(9, -2, len - 12, 1.7);
            ctx.fillRect(9, 2, len - 12, 1.7);
        }
        if (p.attackDuration > 0 && p.attackTimer / p.attackDuration > 0.81 && p.reloadTimer < 0.05) {
            path(ctx, [len, 0, len + 14, -8, len + 11, -2, len + 23, 0, len + 8, 4, len + 13, 7], '#ffe1a0');
        }
    }
    else if (w.icon === 'axe') {
        path(ctx, [-9, -3, 40, -3, 40, 4, -9, 4], '#8d6448');
        path(ctx, [18, -6, 21, -17, 41, -20, 47, -8, 46, 11, 41, 17, 20, 12, 26, 5], edge);
        path(ctx, [38, -16, 43, -15, 46, -6, 44, 9, 41, 13, 39, 8], haki ? '#251928' : '#8297a5');
    }
    else if (w.icon === 'spear') {
        path(ctx, [-18, -2, 30, -2, 30, 3, -18, 3], '#8d6448');
        path(ctx, [23, -6, 45, 0, 23, 7, 27, 0], edge);
    }
    else {
        const blade = (y, length) => {
            ctx.save();
            ctx.translate(0, y);
            path(ctx, [4, -3, length - 5, -4, length, -2, length - 5, 2, 4, 4], edge);
            ctx.fillStyle = p.comboStep === 2 ? tint.primary : '#a5b3c2';
            ctx.fillRect(8, 0, length - 15, p.comboStep === 2 ? 2.1 : 1.1);
            if (p.comboStep === 2) {
                ctx.fillStyle = tint.secondary;
                ctx.beginPath();
                ctx.arc(length - 4, 0, 2.8 + Math.sin(time * 23), 0, TAU);
                ctx.fill();
            }
            ctx.fillStyle = color;
            ctx.fillRect(0, -6, 4, 12);
            ctx.restore();
        };
        blade(0, 42);
        if (w.icon === 'daggers')
            blade(11, 37);
    }
    ctx.restore();
}
export function drawCaptainFeatures(ctx, p, t, behind) {
    const race = p.build.race;
    const form = p.form && FRUITS[p.form.fruit].power?.mode === 'form' ? p.form.fruit : '';
    const color = p.sulong ? '#eae6ff' : form ? FRUITS[form].primary : RACES[race].accent;
    if (behind) {
        const wings = race === 'skypiean' || form === 'falcon' || form === 'phoenix' || form === 'dragon';
        if (wings) {
            const extended = p.flight > 8 ? 1.3 + Math.sin(t * 13) * 0.2 : 0.83;
            for (const side of [-1, 1]) {
                ctx.save();
                ctx.scale(side * extended, 1);
                const feather = form === 'dragon' ? [5, 0, 17, -18, 37, -24, 30, -5, 34, 6, 21, 1, 21, 11, 10, 6] : [5, 0, 17, -17, 31, -19, 27, -5, 29, -9, 25, 3, 20, 1, 18, 9, 9, 6];
                path(ctx, feather, color);
                ctx.restore();
            }
        }
        if (form === 'kitsune')
            for (let i = 0; i < 5; i++) {
                ctx.save();
                ctx.rotate((i - 2) * 0.43 + Math.sin(t * 5.1 + i) * 0.11);
                path(ctx, [0, 2, 1, 16, 3, 29, -4, 35, -10, 24, -7, 9], color);
                ctx.restore();
            }
        if (form === 'buddha' || p.sulong) {
            ctx.beginPath();
            ctx.ellipse(0, -15, 27, 26, 0, 0, TAU);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.8;
            ctx.stroke();
        }
        return;
    }
    if (race === 'mink' || form === 'bison' || form === 'dragon' || form === 'wolf' || form === 'leopard' || form === 'kitsune' || form === 'giraffe') {
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.scale(side, 1);
            if (form === 'wolf' || form === 'leopard' || form === 'kitsune')
                path(ctx, [8, -19, 10, -38, 20, -28, 18, -18], color);
            else if (form === 'giraffe')
                path(ctx, [9, -22, 10, -39, 15, -43, 18, -39, 15, -20], color);
            else if (race === 'mink' && p.build.horns === 1 && form !== 'bison' && form !== 'dragon') {
                ctx.strokeStyle = INK;
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.arc(18, -25, 8, Math.PI * 0.33, Math.PI * 1.82);
                ctx.stroke();
                ctx.strokeStyle = color;
                ctx.lineWidth = 4;
                ctx.stroke();
            }
            else {
                const crescent = p.build.horns === 2 || form === 'dragon';
                path(ctx, [9, -21, 16, -34, crescent ? 21 : 30, -39, 25, -26, 17, -19], color);
            }
            ctx.restore();
        }
    }
    if (form === 'forest' || form === 'allosaurus') {
        const count = form === 'forest' ? 5 : 3;
        for (let i = 0; i < count; i++) {
            const x = -20 + i * (40 / (count - 1));
            path(ctx, [x, -17, x - 2, -29 - Math.sin(i) * 8, x + 7, -32, x + 6, -19], color);
        }
    }
    if (race === 'fishman') {
        path(ctx, [-10, -6, -23, -11, -20, -1, -13, 6], color);
        path(ctx, [10, -6, 23, -11, 20, -1, 13, 6], color);
    }
    else if (race === 'cyborg') {
        path(ctx, [7, -13, 16, -11, 14, 3, 7, 6, 4, 0], '#8294a3');
        ctx.fillStyle = color;
        ctx.fillRect(7, -7, 7, 2.5);
    }
}
export function drawNewProjectile(ctx, p) {
    const size = p.radius;
    if (p.trail.length > 0) {
        ctx.strokeStyle = `${p.color}87`;
        ctx.lineWidth = p.visual === 'orb' ? 5 : p.visual === 'blade' ? 12 : 3.5;
        ctx.lineCap = 'round';
        const from = p.trail[Math.max(0, p.trail.length - (p.charged ? 6 : 4))];
        ctx.beginPath();
        ctx.moveTo(from.x, from.y - 6);
        ctx.lineTo(p.x, p.y - 6);
        ctx.stroke();
    }
    ctx.translate(p.x, p.y - 6);
    ctx.rotate(p.angle);
    if (p.visual === 'blade') {
        const r = size * 0.97;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.58, -r);
        ctx.quadraticCurveTo(r * 0.8, 0, -r * 0.58, r);
        ctx.stroke();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#fff3d9';
        ctx.lineWidth = 1.85;
        ctx.stroke();
    }
    else if (p.visual === 'arrow' || p.visual === 'beam') {
        const length = p.visual === 'beam' ? size * 3 : size * 1.75;
        path(ctx, [-length, -2.8, size * 0.46, -size * 0.36, size * 1.12, 0, size * 0.46, size * 0.36, -length, 2.8], p.color);
        ctx.strokeStyle = '#fffae2';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-length * 0.84, 0);
        ctx.lineTo(size * 0.87, 0);
        ctx.stroke();
    }
    else {
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.94, size * 0.72, 0, 0, TAU);
        ctx.fillStyle = p.visual === 'shell' ? '#303c4e' : p.color;
        ctx.fill();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.1;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(size * 0.25, -size * 0.22, size * 0.31, size * 0.20, 0, 0, TAU);
        ctx.fillStyle = '#fff2b1c4';
        ctx.fill();
    }
}
