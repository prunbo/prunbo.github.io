const TAU = Math.PI * 2;
const random = (seed) => { const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
}
function polygon(ctx, points, color, stroke) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
        ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }
}
export function drawArenaArt(ctx, arena) {
    const c = arena.palette;
    const curved = ['forest', 'desert', 'snow', 'volcano', 'sky', 'coliseum'].includes(arena.id);
    const paved = ['loguetown', 'marine', 'prison', 'fountain'].includes(arena.id);
    const radius = curved ? (arena.id === 'coliseum' ? 64 : 32) : 12;
    const decks = [...arena.rects].reverse();
    for (const r of decks) {
        ctx.beginPath();
        ctx.roundRect(r.x - 13, r.y + 10, r.w + 30, r.h + 41, radius + 14);
        ctx.fillStyle = '#11182255';
        ctx.fill();
        const height = r.kind === 'bridge' ? 15 : arena.id === 'sky' ? 46 : 31;
        const face = ctx.createLinearGradient(0, r.y + r.h - 15, 0, r.y + r.h + height);
        face.addColorStop(0, c.trim);
        face.addColorStop(1, c.wall);
        ctx.beginPath();
        ctx.roundRect(r.x - 2, r.y + 4, r.w + 4, r.h + height, radius);
        ctx.fillStyle = face;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#151b217c';
        ctx.stroke();
        for (let x = r.x + 23; x < r.x + r.w - 20; x += 31) {
            const d = random(x + r.y) * 14;
            polygon(ctx, [x - 12, r.y + r.h - 8, x + 9, r.y + r.h - 8, x + 12 - d, r.y + r.h + height - 7, x - 7, r.y + r.h + height - 1], '#1d1b2529');
        }
    }
    for (const r of decks) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, radius);
        ctx.clip();
        const grad = ctx.createLinearGradient(r.x, r.y, r.x + r.w * 0.33, r.y + r.h);
        grad.addColorStop(0, c.shade);
        grad.addColorStop(0.47, c.floor);
        grad.addColorStop(1, c.shade);
        ctx.fillStyle = grad;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        if (paved || r.kind === 'bridge') {
            const tileW = r.kind === 'bridge' ? 27 : 49;
            const tileH = r.kind === 'bridge' ? 34 : 37;
            let row = 0;
            for (let y = r.y; y < r.y + r.h; y += tileH, row++) {
                for (let x = r.x - (row % 2) * tileW * 0.5; x < r.x + r.w; x += tileW) {
                    const g = random(x + row * 470);
                    ctx.fillStyle = g > 0.64 ? '#ffffff18' : '#1d212515';
                    ctx.fillRect(x + 1.3, y + 1.2, tileW - 2.6, tileH - 2.5);
                    ctx.fillStyle = '#ffffff24';
                    ctx.fillRect(x + 3.5, y + 2, tileW - 6.5, 1);
                }
            }
        }
        else {
            for (let i = 0; i < Math.ceil(r.w * r.h / 1230); i++) {
                const x = r.x + random(i * 2.3 + r.x) * r.w;
                const y = r.y + random(i * 3.7 + r.y) * r.h;
                const size = random(i * 5.6) * 20 + 4;
                const lava = arena.id === 'volcano';
                const color = i % 3 === 0 ? (lava ? '#f2a45d65' : '#fff4c34a') : '#242a3a22';
                if (arena.id === 'forest' || lava) {
                    polygon(ctx, [x - size, y, x + size * 0.1, y - size * 0.18, x + size * 0.55, y + size * 0.12, x + size, y - size * 0.09, x + size * 0.32, y + size * 0.34], color);
                }
                else
                    ellipse(ctx, x, y, size, 2 + size * 0.12, color, -0.12);
            }
        }
        ctx.beginPath();
        ctx.roundRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, radius);
        ctx.lineWidth = 11;
        ctx.strokeStyle = c.trim;
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(r.x + 8, r.y + 8, r.w - 16, r.h - 16, Math.max(5, radius - 6));
        ctx.lineWidth = 2;
        ctx.strokeStyle = `${c.accent}64`;
        ctx.stroke();
        ctx.restore();
    }
    drawArenaInlay(ctx, arena);
    const scenery = [...arena.scenery].sort((a, b) => a[2] - b[2]);
    for (const [prop, x, y, size = 1] of scenery) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);
        ellipse(ctx, 10, 12, prop === 'fountain' ? 66 : 34, prop === 'fountain' ? 43 : 20, '#17202440');
        if (prop === 'tree' || prop === 'pine' || prop === 'palm') {
            ctx.fillStyle = '#554234';
            ctx.fillRect(-7, -13, 14, 27);
            if (prop === 'pine') {
                for (let i = 0; i < 3; i++) {
                    const height = -22 - i * 16, w = 34 - i * 7;
                    polygon(ctx, [-w, height + 12, 0, height - 30, w, height + 12, 0, height + 19], '#365b64', '#2f4754');
                    polygon(ctx, [-w + 5, height + 8, 0, height - 28, w - 5, height + 8, 10, height + 2, 0, height + 9, -11, height + 3], '#e1f2f4');
                }
            }
            else if (prop === 'tree') {
                for (let i = 0; i < 8; i++) {
                    const a = i * 2.399;
                    const d = 12 + i * 2.4;
                    ellipse(ctx, Math.cos(a) * d, -24 + Math.sin(a) * d * 0.82, 27 - i, 21 - i * 0.7, i % 2 ? '#416444' : '#30564b');
                    ellipse(ctx, Math.cos(a) * d - 5, -29 + Math.sin(a) * d * 0.82, 21 - i, 16 - i * 0.6, i % 2 ? '#77975a' : '#5f8958');
                }
                ellipse(ctx, -9, -37, 15, 9, '#9ab66bcd');
            }
            else {
                ctx.strokeStyle = '#775938';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(0, 7);
                ctx.quadraticCurveTo(-13, -22, 3, -47);
                ctx.stroke();
                ctx.translate(3, -47);
                for (let i = 0; i < 7; i++) {
                    ctx.rotate(TAU / 7);
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.quadraticCurveTo(21, -19, 42, 2);
                    ctx.quadraticCurveTo(22, -5, 0, 0);
                    ctx.fillStyle = i % 2 ? '#607544' : '#91a557';
                    ctx.fill();
                }
            }
        }
        else if (prop === 'ice' || prop === 'crystal' || prop === 'stone' || prop === 'vent') {
            const ice = prop === 'ice' || prop === 'crystal';
            const lava = prop === 'vent';
            const dark = ice ? '#567e99' : c.wall;
            for (let i = 0; i < 3; i++) {
                const x = -24 + i * 24;
                const h = i === 1 ? (ice ? 60 : 28) : (ice ? 27 : 17);
                polygon(ctx, [x - 14, 8, x - 12, -h * 0.63, x + 2, -h, x + 15, -h * 0.67, x + 17, 4, x + 3, 12], ice ? '#a6d5dd' : c.trim, dark);
                polygon(ctx, [x + 2, -h, x + 15, -h * 0.67, x + 17, 4, x + 3, 12], ice ? '#749fb9' : c.shade);
                polygon(ctx, [x - 12, -h * 0.63, x + 2, -h, x, -h * 0.46], ice ? '#f4fcff' : c.floor);
            }
            if (lava) {
                ellipse(ctx, 0, -12, 18, 7, '#fa7b45');
                ellipse(ctx, -5, -12, 7, 2.5, '#ffcb6e');
            }
        }
        else if (prop === 'fountain') {
            ellipse(ctx, 0, 1, 64, 44, c.trim);
            ellipse(ctx, 0, -4, 59, 39, '#dbd2b0');
            ellipse(ctx, 0, -4, 51, 31, '#478d90');
            ellipse(ctx, 0, -7, 44, 26, '#81b5aa');
            ellipse(ctx, 0, -8, 37, 23, '#66a9ad');
            ellipse(ctx, 0, -12, 15, 11, '#b9b495');
            ctx.fillStyle = '#bcb49a';
            ctx.fillRect(-6, -37, 12, 30);
            ellipse(ctx, 0, -37, 18, 7, '#e3d9b8');
            ellipse(ctx, 0, -37, 13, 5, '#89d2ce');
            ellipse(ctx, 0, -40, 4, 5, '#ddffec');
        }
        else if (prop === 'pillar') {
            ctx.fillStyle = c.trim;
            ctx.fillRect(-15, 0, 30, 10);
            ctx.fillStyle = c.floor;
            ctx.fillRect(-10, -48, 20, 53);
            ctx.fillStyle = '#192c352e';
            ctx.fillRect(4, -48, 6, 53);
            ctx.fillStyle = c.accent;
            ctx.fillRect(-13, -51, 26, 6);
            ctx.fillStyle = c.shade;
            ctx.fillRect(-11, -55, 22, 4);
        }
        else {
            const width = prop === 'gate' ? 84 : prop === 'villa' ? 78 : 66;
            const left = -width / 2;
            const h = prop === 'tower' || prop === 'gate' ? 56 : 35;
            ctx.fillStyle = c.shade;
            ctx.fillRect(left, -h, width, h + 15);
            ctx.strokeStyle = c.wall;
            ctx.lineWidth = 3;
            ctx.strokeRect(left, -h, width, h + 15);
            ctx.fillStyle = '#f8efca24';
            ctx.fillRect(left + 4, -h + 6, width - 8, h + 5);
            const gaps = prop === 'cell' ? 5 : 3;
            for (let i = 0; i < gaps; i++) {
                const pos = left + 8 + (width - 16) * (i + 0.5) / gaps;
                ctx.fillStyle = c.deep;
                if (prop === 'gate' && i === 1) {
                    ctx.beginPath();
                    ctx.roundRect(pos - 14, -h * 0.57, 28, h * 0.66, [14, 14, 0, 0]);
                    ctx.fill();
                }
                else
                    ctx.fillRect(pos - 4, -h * 0.45, prop === 'cell' ? 3 : 8, prop === 'cell' ? 24 : 14);
            }
            if (prop === 'villa') {
                polygon(ctx, [left - 7, -h + 7, -12, -h - 29, width * 0.38, -h - 25, -7, -h + 7], '#b17455', c.wall);
                polygon(ctx, [-7, -h + 7, width * 0.38, -h - 25, -left + 7, -h + 7], '#7c4850', c.wall);
            }
            else {
                ctx.fillStyle = c.trim;
                ctx.fillRect(left - 4, -h - 4, width + 8, 8);
                if (prop !== 'cell')
                    for (let x = left - 2; x < -left; x += 16) {
                        ctx.fillStyle = c.shade;
                        ctx.fillRect(x, -h - 15, 9, 14);
                        ctx.fillStyle = c.accent;
                        ctx.fillRect(x, -h - 15, 9, 2);
                    }
            }
            if (prop === 'tower' || prop === 'gate') {
                ctx.fillStyle = c.wall;
                ctx.fillRect(-3, -h - 39, 3, 32);
                polygon(ctx, [0, -h - 38, 29, -h - 34, 24, -h - 27, 0, -h - 24], arena.faction === 'marine' ? '#4f82b4' : '#ab594e');
                ctx.fillStyle = c.accent;
                ctx.fillRect(7, -h - 33, 10, 2);
            }
        }
        ctx.restore();
    }
}
function drawArenaInlay(ctx, arena) {
    const c = arena.palette;
    const r = arena.id === 'coliseum' ? 186 : arena.id === 'fountain' ? 120 : 106;
    ctx.save();
    ctx.globalAlpha = 0.43;
    ctx.strokeStyle = c.trim;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.76, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r - 7, (r - 7) * 0.76, 0, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24;
        const x = Math.cos(a), y = Math.sin(a) * 0.76;
        const h = i % 3 === 0 ? 16 : 7;
        ctx.beginPath();
        ctx.moveTo(x * r, y * r);
        ctx.lineTo(x * (r - h), y * (r - h));
        ctx.stroke();
    }
    if (arena.id !== 'fountain') {
        const arms = arena.id === 'volcano' || arena.id === 'coliseum' ? 8 : 4;
        for (let i = 0; i < arms; i++) {
            ctx.rotate(TAU / arms);
            polygon(ctx, [0, -59, 10, -11, 0, 0, -10, -11], i % 2 ? c.trim : c.accent);
        }
        ellipse(ctx, 0, 0, 9, 9, c.trim);
    }
    ctx.restore();
}
export function drawArenaWeather(ctx, arena, t, wide) {
    ctx.save();
    if (wide && arena.weather === 'cloud') {
        for (let i = 0; i < 13; i++) {
            const x = -1000 + (i * 165 + t * 17) % 2000;
            const y = -365 + random(i * 3) * 750;
            for (let j = 0; j < 4; j++)
                ellipse(ctx, x + j * 30, y + Math.sin(j * 1.7) * 16, 67 - j * 4, 23, j % 2 ? '#effaff3f' : '#f8fdff5a');
        }
    }
    else if (wide && (arena.weather === 'mist' || arena.weather === 'water' || arena.weather === 'dust' || arena.weather === 'leaves')) {
        ctx.strokeStyle = arena.palette.accent + '43';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 52; i++) {
            const x = -970 + (i * 149 + t * 23) % 1940, y = -490 + (i * 97) % 980;
            const l = 25 + random(i) * 61;
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + l * 0.5, y - 5, x + l, y - 2);
        }
        ctx.stroke();
    }
    if (!wide) {
        const color = arena.weather === 'snow' ? '#f7ffffb8' : arena.weather === 'embers' ? '#ff9e62d2' : arena.palette.accent + '7a';
        const drift = arena.weather === 'snow' ? 26 : arena.weather === 'embers' ? -36 : 11;
        for (let i = 0; i < 26; i++) {
            const x = (i * 231 + t * 16) % 1380 - 690;
            const y = ((i * 197 + t * drift) % 630 + 630) % 630 - 315;
            const size = 1.5 + random(i) * 3.2;
            if (arena.weather === 'leaves')
                ellipse(ctx, x, y, size * 1.8, size * 0.68, color, Math.sin(t * 1.8 + i));
            else if (arena.weather === 'snow' || arena.weather === 'embers')
                ellipse(ctx, x, y, size, size, color);
        }
    }
    ctx.restore();
}
export function drawReefs(ctx, arena, t, fishman) {
    for (const reef of arena.reefs) {
        const { x, y, radius } = reef;
        ellipse(ctx, x, y, radius + 16, (radius + 9) * 0.76, '#113f5680');
        ellipse(ctx, x, y - 4, radius + 6, radius * 0.69, '#398f918b');
        ellipse(ctx, x, y, radius * 0.66, radius * 0.52, '#6ea6996b');
        ctx.save();
        for (let i = 0; i < 9; i++) {
            const a = i * 2.399;
            const d = 20 + random(i) * radius * 0.56;
            const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.78;
            const s = 6 + random(i + 21) * 9;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + 3, py - s);
            ctx.moveTo(px + 1, py - s * 0.6);
            ctx.lineTo(px - 5, py - s * 0.84);
            ctx.moveTo(px + 2, py - s * 0.7);
            ctx.lineTo(px + 8, py - s * 0.9);
            ctx.strokeStyle = i % 3 === 0 ? '#c38c8eb0' : '#507e72b8';
            ctx.lineWidth = 3.4;
            ctx.lineCap = 'round';
            ctx.stroke();
            const bub = (i * 3 + t * 12) % 27;
            ellipse(ctx, px + Math.sin(t * 2 + i) * 3, py - bub, 1.6, 1.6, '#d8fff782');
        }
        if (fishman) {
            ctx.strokeStyle = '#a2ead9ad';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 7]);
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, TAU);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.textAlign = 'center';
            ctx.font = '800 11px Outfit, sans-serif';
            ctx.strokeStyle = '#123743';
            ctx.lineWidth = 3;
            ctx.strokeText(reef.name.toUpperCase(), x, y + 4);
            ctx.fillStyle = '#c2fff0';
            ctx.fillText(reef.name.toUpperCase(), x, y + 4);
        }
        ctx.restore();
    }
}
