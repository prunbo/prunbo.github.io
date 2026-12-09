const TAU = Math.PI * 2;
const INK = '#151b29';
function line(ctx, pts, color, width = 4) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2)
        ctx.lineTo(pts[i], pts[i + 1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
}
function poly(ctx, pts, fill, stroke = INK, width = 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2)
        ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
}
function disc(ctx, x, y, r, color, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.4;
        ctx.stroke();
    }
}
function oval(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
}
function star(ctx, x, y, r, points, color) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
        const a = i * Math.PI / points - Math.PI / 2, d = i % 2 ? r * 0.4 : r;
        pts.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    poly(ctx, pts, color, INK, 1.8);
}
function paw(ctx, color, s = 1) {
    disc(ctx, 0, 7 * s, 12 * s, color, INK);
    for (let i = 0; i < 4; i++)
        disc(ctx, (-12 + i * 8) * s, (-8 - Math.sin(i * 0.7) * 5) * s, 5 * s, color, INK);
}
function bird(ctx, color, secondary, t, flames = false) {
    const flap = Math.sin(t * 11) * 12;
    poly(ctx, [-8, 2, -35, -19 - flap, -19, 0, -44, 8, -11, 12], color);
    poly(ctx, [8, 2, 35, -19 - flap, 19, 0, 44, 8, 11, 12], secondary);
    oval(ctx, 0, 0, 19, 11, color);
    poly(ctx, [14, -7, 34, -17, 28, 0, 41, 3, 20, 7], secondary);
    if (flames) {
        poly(ctx, [-17, 0, -43, -16, -33, 0, -56, 6, -22, 11], color, secondary);
        poly(ctx, [-9, 7, -24, 31, -4, 19, 4, 40, 10, 10], secondary, color);
    }
}
function skull(ctx, color) {
    disc(ctx, 0, -3, 13, color, INK);
    oval(ctx, 0, 7, 9, 8, color);
    disc(ctx, -5, -4, 3.2, INK);
    disc(ctx, 5, -4, 3.2, INK);
    poly(ctx, [-2, 3, 2, 3, 0, 6], INK, INK, 0);
    line(ctx, [-5, 10, -5, 15, 0, 15, 0, 10, 5, 10, 5, 15], INK, 1.8);
}
function fist(ctx, color, secondary) {
    oval(ctx, 0, 3, 20, 18, color);
    for (let i = 0; i < 4; i++) {
        disc(ctx, -14 + i * 9, -9 - (i % 2) * 2, 7, secondary, INK);
    }
    line(ctx, [-20, 12, -31, 18], color, 11);
}
function bladeOrbit(ctx, color, t, count = 3) {
    for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.rotate(i * TAU / count + t * 3.1);
        ctx.translate(34, 0);
        ctx.rotate(1.2);
        poly(ctx, [-17, -4, 15, -7, 24, 0, 15, 5, -17, 4], color);
        ctx.restore();
    }
}
export function drawSkillEffect(ctx, effect, time) {
    const t = time + (effect.index ?? 0) * 0.37;
    const age = 1 - effect.life / effect.maxLife;
    const fade = Math.min(1, effect.life * 5, age * 10 + 0.12);
    const scale = effect.radius / 80;
    ctx.save();
    ctx.translate(effect.x, effect.y);
    ctx.rotate(effect.angle + (effect.spin ?? 0) * age);
    ctx.scale(scale, scale);
    ctx.globalAlpha = fade;
    ctx.shadowColor = effect.color;
    ctx.shadowBlur = 9;
    const c = effect.color, s = effect.secondary;
    switch (effect.shape) {
        case 'fist':
        case 'gauntlet':
            fist(ctx, c, s);
            line(ctx, [-24, 17, -64, 29, -96, 30], `${c}99`, 9);
            break;
        case 'sandserpent': {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const x = -62 + i * 15, y = Math.sin(t * 7 + i * 0.8) * 17;
                if (!i)
                    ctx.moveTo(x, y);
                else
                    ctx.lineTo(x, y);
            }
            ctx.strokeStyle = INK;
            ctx.lineWidth = 19;
            ctx.stroke();
            ctx.strokeStyle = c;
            ctx.lineWidth = 14;
            ctx.stroke();
            poly(ctx, [35, -19, 66, -14, 81, 0, 65, 15, 37, 17, 48, 0], c);
            poly(ctx, [64, -9, 84, 0, 64, 8, 71, 0], s);
            for (let i = 0; i < 6; i++)
                disc(ctx, -65 + i * 23, 20 + Math.sin(i + t) * 7, 2.5, s);
            break;
        }
        case 'yata':
            line(ctx, [-72, 35, -28, -24, 7, 22, 41, -30, 75, -1], s, 12);
            line(ctx, [-72, 35, -28, -24, 7, 22, 41, -30, 75, -1], c, 5);
            for (const [x, y] of [[-72, 35], [-28, -24], [7, 22], [41, -30], [75, -1]])
                star(ctx, x, y, 8, 4, s);
            break;
        case 'dogfang':
            poly(ctx, [-27, 22, -32, -10, -18, -31, -8, -20, 0, -39, 10, -20, 26, -29, 33, -8, 27, 22, 9, 34, -8, 34], c);
            poly(ctx, [-21, 4, -8, 9, 0, 22, 9, 9, 23, 4, 17, 24, -16, 24], '#2d2028', s);
            for (let i = 0; i < 5; i++)
                poly(ctx, [-17 + i * 8, 9, -14 + i * 8, 24, -9 + i * 8, 9], s, s, 0);
            disc(ctx, -14, -8, 3.5, s);
            disc(ctx, 14, -8, 3.5, s);
            break;
        case 'pheasant':
            bird(ctx, c, s, t);
            poly(ctx, [-24, 4, -74, 10, -37, -3], `${c}88`, s);
            break;
        case 'whiteout':
            for (let i = 0; i < 4; i++) {
                ctx.save();
                ctx.rotate(t * (i % 2 ? -1.5 : 1.7) + i);
                ctx.scale(1, 0.38 + i * 0.1);
                ctx.beginPath();
                ctx.arc(0, 0, 23 + i * 13, 0.2, Math.PI * 1.7);
                ctx.strokeStyle = i % 2 ? c : s;
                ctx.lineWidth = 8 - i;
                ctx.stroke();
                ctx.restore();
            }
            disc(ctx, 0, 0, 9, '#edf3f5');
            break;
        case 'blackhole':
            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.rotate(t * 2.3 + i * 0.8);
                ctx.scale(1, 0.6);
                ctx.beginPath();
                ctx.arc(0, 0, 16 + i * 8, i * 0.6, Math.PI * 1.5);
                ctx.strokeStyle = i % 2 ? c : '#17121f';
                ctx.lineWidth = 8;
                ctx.stroke();
                ctx.restore();
            }
            disc(ctx, 0, 0, 23 + Math.sin(t * 8) * 3, '#080910');
            break;
        case 'raigo':
            for (let i = 0; i < 8; i++) {
                const a = i * TAU / 8 + t;
                line(ctx, [Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a + 0.2) * 43, Math.sin(a + 0.2) * 43, Math.cos(a - 0.1) * 68, Math.sin(a - 0.1) * 68], c, 5);
            }
            disc(ctx, 0, 0, 22, s, c);
            break;
        case 'snowman':
            disc(ctx, 0, 17, 23, '#f2fbff', c);
            disc(ctx, 0, -14, 16, '#f7ffff', c);
            line(ctx, [-18, 4, -37, -7], '#7c7568', 4);
            line(ctx, [18, 4, 37, -7], '#7c7568', 4);
            disc(ctx, -5, -17, 2.5, INK);
            disc(ctx, 5, -17, 2.5, INK);
            poly(ctx, [0, -12, 16, -8, 0, -6], '#e5a055', s, 1);
            break;
        case 'soulcage':
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.translate(Math.cos(t * 1.7 + i * TAU / 3) * 39, Math.sin(t * 1.7 + i * TAU / 3) * 17);
                skull(ctx, c);
                ctx.restore();
            }
            ctx.beginPath();
            ctx.ellipse(0, 5, 47, 23, 0, 0, TAU);
            ctx.strokeStyle = s;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            break;
        case 'pawbubble':
            ctx.save();
            ctx.scale(0.75 + age * 0.25, 0.75 + age * 0.25);
            disc(ctx, 0, 0, 39, `${c}45`, s);
            paw(ctx, c, 1.35);
            ctx.restore();
            break;
        case 'mochifist':
            fist(ctx, s, c);
            for (let i = 0; i < 5; i++)
                disc(ctx, -32 + i * 14, 29 + Math.sin(t * 4 + i) * 6, 6, c);
            line(ctx, [-26, 13, -50, 24, -73, 21], c, 15);
            break;
        case 'atom':
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.rotate(i * Math.PI / 3 + t * 1.3);
                ctx.beginPath();
                ctx.ellipse(0, 0, 55, 17, 0, 0, TAU);
                ctx.strokeStyle = i === 0 ? s : c;
                ctx.lineWidth = 3;
                ctx.stroke();
                disc(ctx, 49, 0, 5, c);
                ctx.restore();
            }
            disc(ctx, 0, 0, 9, s);
            break;
        case 'bombmark':
            disc(ctx, 0, 0, 24, '#2b303d', c);
            line(ctx, [8, -21, 19, -35, 27, -32], '#bc9e67', 4);
            star(ctx, 28, -33, 10 + Math.sin(t * 15) * 2, 4, s);
            disc(ctx, -8, -7, 4, c);
            break;
        case 'barrier':
            poly(ctx, [-48, -38, 46, -38, 58, 0, 46, 38, -48, 38, -58, 0], `${c}44`, c, 5);
            line(ctx, [-48, -38, 46, 38], s, 2);
            line(ctx, [46, -38, -48, 38], s, 2);
            line(ctx, [-57, 0, 57, 0], s, 2);
            break;
        case 'hydra':
            for (let i = -1; i <= 1; i++) {
                ctx.save();
                ctx.rotate(i * 0.5 + Math.sin(t * 3 + i) * 0.12);
                line(ctx, [0, 36, i * 9, 12, i * 17, -13], c, 15);
                poly(ctx, [i * 17 - 13, -14, i * 17 - 7, -30, i * 17 + 12, -27, i * 17 + 21, -11, i * 17 + 9, 2, i * 17 - 6, -2], c);
                disc(ctx, i * 17 + 6, -19, 2.5, s);
                ctx.restore();
            }
            oval(ctx, 0, 37, 33, 12, c);
            break;
        case 'birdcage':
            for (let i = 0; i < 14; i++) {
                const a = i * TAU / 14, d = 67 - age * 30;
                line(ctx, [Math.cos(a) * d, Math.sin(a) * d, Math.cos(a + 0.8) * 8, Math.sin(a + 0.8) * 8], i % 2 ? c : s, 2);
            }
            star(ctx, 0, 0, 13, 5, c);
            break;
        case 'homie':
            disc(ctx, 0, 0, 24, c, INK);
            for (let i = 0; i < 12; i++) {
                const a = i * TAU / 12;
                line(ctx, [Math.cos(a) * 29, Math.sin(a) * 29, Math.cos(a) * 42, Math.sin(a) * 42], s, 5);
            }
            disc(ctx, -8, -3, 3, INK);
            disc(ctx, 8, -3, 3, INK);
            ctx.beginPath();
            ctx.arc(0, 5, 8, 0, Math.PI);
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            break;
        case 'meteor':
            for (let i = 0; i < 7; i++) {
                const a = i * 2.399, d = 17 + (i % 3) * 7;
                disc(ctx, Math.cos(a) * d, Math.sin(a) * d, 12 + (i % 2) * 6, i % 2 ? c : '#4b4456', INK);
            }
            poly(ctx, [-24, 15, -66, 36, -35, 6, -74, 9, -23, -8], `${c}77`, s);
            star(ctx, 0, 0, 9, 6, s);
            break;
        case 'room':
            ctx.beginPath();
            ctx.ellipse(0, 0, 66, 48, 0, 0, TAU);
            ctx.fillStyle = `${c}25`;
            ctx.fill();
            ctx.strokeStyle = c;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.stroke();
            ctx.setLineDash([]);
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.rotate(t * 0.9 + i * 1.9);
                line(ctx, [-52, 25, 48, -28], s, 4);
                ctx.restore();
            }
            star(ctx, 0, 0, 9, 4, s);
            break;
        case 'giantpistol':
            ctx.save();
            ctx.scale(1.45, 1.45);
            fist(ctx, c, s);
            ctx.restore();
            line(ctx, [-34, 17, -90, 35, -137, 39], c, 17);
            break;
        case 'shatter':
            for (let i = 0; i < 10; i++) {
                const a = i * TAU / 10;
                line(ctx, [0, 0, Math.cos(a + 0.2) * 30, Math.sin(a + 0.2) * 30, Math.cos(a) * 65, Math.sin(a) * 65], i % 2 ? c : s, 4);
            }
            star(ctx, 0, 0, 17, 6, s);
            break;
        case 'flowerarms':
            for (let i = 0; i < 7; i++) {
                ctx.save();
                ctx.rotate(i * TAU / 7 + Math.sin(t * 3) * 0.18);
                line(ctx, [0, 0, 0, -31, 10, -51], c, 8);
                disc(ctx, 10, -52, 7, s, INK);
                for (let j = 0; j < 4; j++)
                    line(ctx, [7 + j * 2, -55, 5 + j * 3, -65], s, 2.2);
                ctx.restore();
            }
            disc(ctx, 0, 0, 11, c);
            break;
        case 'heartpetal':
            for (let i = 0; i < 4; i++) {
                ctx.save();
                ctx.translate((i - 1.5) * 29, Math.sin(t * 5 + i) * 13);
                ctx.rotate(-0.2 + i * 0.14);
                ctx.beginPath();
                ctx.moveTo(0, 14);
                ctx.bezierCurveTo(-34, -5, -17, -28, 0, -13);
                ctx.bezierCurveTo(17, -28, 34, -5, 0, 14);
                ctx.fillStyle = c;
                ctx.fill();
                ctx.strokeStyle = INK;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
            }
            break;
        case 'wolfclaw':
            for (let i = -1; i <= 1; i++) {
                ctx.save();
                ctx.rotate(i * 0.23);
                poly(ctx, [-49, 25, -7, -5, 30, -43, 6, -17, 42, -35, 16, -1, 53, -18, 15, 10], c, s);
                ctx.restore();
            }
            break;
        case 'falconwing':
            bird(ctx, c, s, t);
            for (let i = 0; i < 4; i++)
                line(ctx, [-40 - i * 11, 17 + i * 3, -62 - i * 10, 24 + i * 3], s, 3);
            break;
        case 'bisonhorns':
            poly(ctx, [-4, 15, -14, -1, -44, -10, -61, -34, -39, -31, -15, -22, 0, -5], c);
            poly(ctx, [4, 15, 14, -1, 44, -10, 61, -34, 39, -31, 15, -22, 0, -5], s);
            disc(ctx, 0, 10, 17, '#72524a', INK);
            break;
        case 'giraffeneck':
            line(ctx, [-44, 42, -8, 6, 28, -29, 53, -45], c, 19);
            line(ctx, [-44, 42, -8, 6, 28, -29, 53, -45], s, 4);
            poly(ctx, [41, -50, 64, -62, 79, -47, 61, -35, 46, -36], c);
            for (let i = 0; i < 7; i++)
                disc(ctx, -30 + i * 13, 25 - i * 11, 3, '#976c48');
            break;
        case 'leopardkick':
            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.translate(-48 + i * 18, Math.sin(t * 12 + i) * 14);
                poly(ctx, [-8, 15, -3, -12, 5, -25, 12, -13, 8, 4, 15, 17], i % 2 ? c : s);
                ctx.restore();
            }
            break;
        case 'humanheart':
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.ellipse(0, 0, 26 + i * 16 + Math.sin(t * 5) * 4, (26 + i * 16) * 0.6, 0, 0, TAU);
                ctx.strokeStyle = i % 2 ? c : s;
                ctx.lineWidth = 3;
                ctx.stroke();
            }
            star(ctx, 0, 0, 19, 4, s);
            break;
        case 'dinojaw':
            poly(ctx, [-56, -13, -20, -36, 35, -31, 60, -15, 20, -7, -30, -2], c);
            poly(ctx, [-52, 24, -21, 36, 35, 29, 59, 12, 18, 9, -30, 6], c);
            for (let i = 0; i < 7; i++) {
                poly(ctx, [-31 + i * 12, -4, -26 + i * 12, 10, -20 + i * 12, -4], s, s, 0);
                poly(ctx, [-31 + i * 12, 7, -26 + i * 12, -5, -20 + i * 12, 7], s, s, 0);
            }
            disc(ctx, 27, -22, 4, '#f9dd65');
            break;
        case 'buddhapalm':
            oval(ctx, 0, 13, 30, 35, c);
            for (let i = 0; i < 5; i++) {
                disc(ctx, -25 + i * 12, -22 - Math.sin(i * 0.7) * 11, 9, s, INK);
            }
            for (let i = 0; i < 12; i++) {
                const a = i * TAU / 12;
                line(ctx, [Math.cos(a) * 44, Math.sin(a) * 44, Math.cos(a) * 62, Math.sin(a) * 62], c, 5);
            }
            break;
        case 'phoenixbird':
            bird(ctx, c, s, t, true);
            break;
        case 'foxclone':
            poly(ctx, [-18, 17, -26, -9, -14, -33, -3, -23, 10, -36, 17, -10, 24, 7, 11, 24], c);
            poly(ctx, [-10, -2, -4, 5, 2, -2, 11, -4, 4, 11, -3, 11], s);
            for (let i = 0; i < 5; i++) {
                ctx.save();
                ctx.rotate(-0.9 + i * 0.4 + Math.sin(t * 5 + i) * 0.1);
                line(ctx, [-10, 18, -30, 40, -16, 62], i % 2 ? c : s, 9);
                ctx.restore();
            }
            break;
        case 'dragoncoil':
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.rotate(t * 1.2 + i * 1.6);
                ctx.beginPath();
                ctx.ellipse(0, 0, 52 - i * 11, 27 - i * 5, 0, 0, Math.PI * 1.75);
                ctx.strokeStyle = i % 2 ? c : s;
                ctx.lineWidth = 12 - i * 2;
                ctx.stroke();
                poly(ctx, [43, -19, 64, -32, 74, -15, 59, 0, 42, -4], c);
                ctx.restore();
            }
            break;
        case 'rootgiant':
            for (let i = 0; i < 7; i++) {
                const a = -Math.PI + i * Math.PI / 6;
                line(ctx, [0, 32, Math.cos(a) * 25, Math.sin(a) * 20, Math.cos(a) * 56, Math.sin(a) * 42], c, 7);
            }
            line(ctx, [0, 32, -4, -9, 1, -41], '#756148', 14);
            for (let i = 0; i < 7; i++) {
                const a = i * 2.399;
                disc(ctx, Math.cos(a) * 23, -38 + Math.sin(a) * 18, 15, i % 2 ? c : s, INK);
            }
            break;
        case 'tentacle':
            for (let i = 0; i < 4; i++) {
                const x = -36 + i * 24;
                ctx.beginPath();
                ctx.moveTo(x, 45);
                ctx.bezierCurveTo(x - 18, 8, x + 25, -12, x + Math.sin(t * 5 + i) * 15, -48);
                ctx.strokeStyle = INK;
                ctx.lineWidth = 13;
                ctx.stroke();
                ctx.strokeStyle = c;
                ctx.lineWidth = 9;
                ctx.stroke();
                for (let j = 0; j < 3; j++)
                    disc(ctx, x + j * 3 - 3, 20 - j * 16, 2.5, s);
            }
            break;
        case 'chakram':
            for (let i = 0; i < 2; i++) {
                ctx.save();
                ctx.rotate(t * 7 + i * Math.PI);
                ctx.translate(39, 0);
                ctx.beginPath();
                ctx.arc(0, 0, 17, 0, TAU);
                ctx.strokeStyle = c;
                ctx.lineWidth = 6;
                ctx.stroke();
                for (let j = 0; j < 4; j++) {
                    ctx.rotate(Math.PI / 2);
                    poly(ctx, [12, -4, 29, 0, 12, 4], s);
                }
                ctx.restore();
            }
            break;
        case 'whip':
            ctx.beginPath();
            ctx.moveTo(-60, 18);
            ctx.bezierCurveTo(-11, -55, 16, 61, 63, -18);
            ctx.strokeStyle = INK;
            ctx.lineWidth = 9;
            ctx.stroke();
            ctx.strokeStyle = c;
            ctx.lineWidth = 5;
            ctx.stroke();
            star(ctx, 63, -18, 10, 4, s);
            break;
        case 'anchor':
            line(ctx, [0, -42, 0, 28], c, 9);
            line(ctx, [-24, -27, 24, -27], s, 7);
            ctx.beginPath();
            ctx.arc(0, 15, 35, 0.05, Math.PI - 0.05);
            ctx.strokeStyle = c;
            ctx.lineWidth = 9;
            ctx.stroke();
            poly(ctx, [-37, 9, -48, 29, -27, 24], c);
            poly(ctx, [37, 9, 48, 29, 27, 24], c);
            break;
        case 'scythe':
            bladeOrbit(ctx, c, t, 4);
            ctx.beginPath();
            ctx.arc(0, 0, 54, 0.3, 2.8);
            ctx.strokeStyle = s;
            ctx.lineWidth = 6;
            ctx.stroke();
            break;
        case 'kanabo':
            line(ctx, [-49, 27, 27, -28], '#755545', 11);
            for (let i = 0; i < 5; i++)
                disc(ctx, -2 + i * 8, -11 - i * 6, 6, c, INK);
            star(ctx, 31, -33, 18, 5, s);
            break;
        case 'shuriken':
            bladeOrbit(ctx, c, t, 6);
            star(ctx, 0, 0, 14, 6, s);
            break;
        case 'harpoon':
            poly(ctx, [-58, -5, 35, -5, 59, 0, 35, 5, -58, 5], c);
            poly(ctx, [25, -5, 44, -22, 51, -19, 39, -3], s);
            line(ctx, [-55, 0, -76, 16, -82, -8, -95, 0], c, 3);
            break;
    }
    ctx.restore();
}
