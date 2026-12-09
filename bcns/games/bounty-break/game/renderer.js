import { DECK_RECTS, FRUITS, LANTERNS, PALM_TREES, SEA_MOODS, } from './constants.js';
import { ARENAS } from './arenas.js';
import { drawArenaArt, drawArenaWeather, drawReefs } from './arena-art.js';
import { drawCaptainFeatures, drawCaptainWeapon, drawNewProjectile } from './combat-art.js';
import { RACES, WEAPONS } from './arsenal.js';
import { drawSkillEffect } from './skill-art.js';
import { BOSSES } from './bosses.js';
const CACHE_W = 1600;
const CACHE_H = 840;
const CACHE_OX = CACHE_W / 2;
const CACHE_OY = CACHE_H / 2;
export class ArenaRenderer {
    constructor() {
        this.backdropKey = '';
        this.arena = ARENAS.naval;
        this.arenaCache = document.createElement('canvas');
        this.backdrop = document.createElement('canvas');
        this.arenaCache.width = CACHE_W;
        this.arenaCache.height = CACHE_H;
        this.buildArenaCache();
    }
    setArena(arena) {
        if (this.arena.id === arena.id)
            return;
        this.arena = arena;
        this.buildArenaCache();
    }
    // Deterministic pseudo-random for rich static wood/stone detail
    rand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
    }
    buildArenaCache() {
        const ctx = this.arenaCache.getContext('2d');
        if (!ctx)
            return;
        ctx.clearRect(0, 0, CACHE_W, CACHE_H);
        ctx.save();
        ctx.translate(CACHE_OX, CACHE_OY);
        if (this.arena.id !== 'naval') {
            drawArenaArt(ctx, this.arena);
            ctx.restore();
            return;
        }
        // 1. Deep turquoise submerged reef / drop shadow under all island decks
        for (const r of DECK_RECTS) {
            ctx.fillStyle = 'rgba(4, 38, 60, 0.36)';
            this.roundRect(ctx, r.x - 10, r.y + 18, r.w + 20, r.h + 28, 16);
            ctx.fill();
        }
        // 2. Submerged wooden pilings / rock foundations showing 2.5D height above the waves
        for (const r of DECK_RECTS) {
            const wallH = r.kind === 'bridge' ? 18 : 30;
            if (r.material === 'stone') {
                const grad = ctx.createLinearGradient(0, r.y + r.h, 0, r.y + r.h + wallH);
                grad.addColorStop(0, '#9c8664');
                grad.addColorStop(0.55, '#736249');
                grad.addColorStop(1, '#3d5259');
                ctx.fillStyle = grad;
                this.roundRect(ctx, r.x, r.y + r.h - 6, r.w, wallH + 6, 8);
                ctx.fill();
                ctx.strokeStyle = '#251c16';
                ctx.lineWidth = 3;
                ctx.stroke();
                // Stone block cliff seams
                ctx.strokeStyle = 'rgba(35, 25, 18, 0.35)';
                ctx.lineWidth = 2;
                for (let sx = r.x + 28; sx < r.x + r.w - 12; sx += 34) {
                    ctx.beginPath();
                    ctx.moveTo(sx, r.y + r.h);
                    ctx.lineTo(sx + (this.rand(sx) - 0.5) * 6, r.y + r.h + wallH);
                    ctx.stroke();
                }
            }
            else {
                // Dark timber ship hull / pier skirt
                const grad = ctx.createLinearGradient(0, r.y + r.h, 0, r.y + r.h + wallH);
                grad.addColorStop(0, r.kind === 'forecastle' ? '#573621' : '#6c4327');
                grad.addColorStop(0.7, '#3f2617');
                grad.addColorStop(1, '#231c1a');
                ctx.fillStyle = grad;
                this.roundRect(ctx, r.x + 2, r.y + r.h - 6, r.w - 4, wallH + 6, 6);
                ctx.fill();
                ctx.strokeStyle = '#1b120c';
                ctx.lineWidth = 3;
                ctx.stroke();
                // Vertical timber support pilings
                const step = r.kind === 'bridge' ? 42 : 56;
                for (let px = r.x + 14; px <= r.x + r.w - 14; px += step) {
                    ctx.fillStyle = '#4e301d';
                    ctx.fillRect(px - 6, r.y + r.h - 2, 12, wallH + 8);
                    ctx.strokeStyle = '#1b120c';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(px - 6, r.y + r.h - 2, 12, wallH + 8);
                    // Seaweed tide-mark band near water
                    ctx.fillStyle = 'rgba(34, 96, 78, 0.55)';
                    ctx.fillRect(px - 5, r.y + r.h + wallH - 3, 10, 7);
                }
            }
        }
        // 3. Top walkable surfaces — draw bridges slightly first or layered cleanly
        const ordered = [...DECK_RECTS].sort((a, b) => {
            const p = (k) => (k === 'bridge' ? 1 : k === 'lookout' ? 2 : 3);
            return p(a.kind) - p(b.kind);
        });
        // Solid outer ink silhouette framing entire connected island complex
        ctx.fillStyle = '#1e140e';
        for (const r of ordered) {
            this.roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
            ctx.fill();
        }
        // Draw individual deck surface textures clipped cleanly
        for (const r of ordered) {
            ctx.save();
            this.roundRect(ctx, r.x, r.y, r.w, r.h, 7);
            ctx.clip();
            if (r.material === 'stone') {
                this.drawStonePier(ctx, r.x, r.y, r.w, r.h);
            }
            else if (r.material === 'plank') {
                this.drawBridgePlanks(ctx, r.x, r.y, r.w, r.h);
            }
            else {
                const isDark = r.kind === 'forecastle';
                this.drawWoodDeck(ctx, r.x, r.y, r.w, r.h, isDark);
            }
            // Warm sunlit top-left bevel highlight & subtle bottom edge vignette
            const bevel = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
            bevel.addColorStop(0, 'rgba(255, 245, 212, 0.22)');
            bevel.addColorStop(0.12, 'rgba(255, 245, 212, 0)');
            bevel.addColorStop(0.88, 'rgba(42, 22, 10, 0)');
            bevel.addColorStop(1, 'rgba(42, 22, 10, 0.22)');
            ctx.fillStyle = bevel;
            ctx.fillRect(r.x, r.y, r.w, r.h);
            ctx.restore();
        }
        // 4. Ornate Grand Line Compass Rose painted & inlaid on the central deck!
        this.drawCompassRose(ctx, 0, 0, 128);
        // 5. Timber transition trim beams at bridges & lookouts (blends seams harmoniously)
        const seams = [
            { x: -346, y: -79, w: 12, h: 158 },
            { x: 334, y: -79, w: 12, h: 158 },
            { x: -464, y: -79, w: 12, h: 158 },
            { x: 452, y: -79, w: 12, h: 158 },
            { x: -156, y: -219, w: 312, h: 10 },
            { x: -156, y: 209, w: 312, h: 10 },
        ];
        for (const s of seams) {
            ctx.fillStyle = '#8b5a2e';
            ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.strokeStyle = '#2a1a0f';
            ctx.lineWidth = 2;
            ctx.strokeRect(s.x, s.y, s.w, s.h);
        }
        // 6. Decorative nautical gunwale rail borders & corner bollards (keep open sightlines & visual cues)
        this.drawRailingsAndProps(ctx);
        ctx.restore();
    }
    drawWoodDeck(ctx, x, y, w, h, darker) {
        const basePalette = darker
            ? ['#9d6b3f', '#a77344', '#946339', '#b07b4a']
            : ['#c89358', '#d29e62', '#bd884e', '#d6a468'];
        const plankH = 22;
        let row = 0;
        for (let py = y; py < y + h; py += plankH) {
            row++;
            const offset = (row % 3) * 58 + Math.floor(this.rand(row * 17 + x) * 32);
            const segW = 138;
            for (let px = x - offset; px < x + w; px += segW) {
                const seed = row * 101 + px * 0.13 + (darker ? 77 : 0);
                const color = basePalette[Math.floor(this.rand(seed) * basePalette.length)];
                ctx.fillStyle = color;
                ctx.fillRect(px, py, segW + 1, plankH + 1);
                // Subtle horizontal grain lines
                ctx.strokeStyle = darker ? 'rgba(54, 30, 14, 0.14)' : 'rgba(110, 68, 28, 0.14)';
                ctx.lineWidth = 1;
                for (let g = 0; g < 2; g++) {
                    const gy = py + 5 + g * 9 + this.rand(seed + g) * 3;
                    ctx.beginPath();
                    ctx.moveTo(px + 6, gy);
                    ctx.lineTo(px + segW - 6, gy);
                    ctx.stroke();
                }
                // Plank end joint seam
                ctx.strokeStyle = darker ? 'rgba(34, 18, 9, 0.55)' : 'rgba(78, 46, 20, 0.5)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + plankH);
                ctx.stroke();
                // Twin iron nail rivets at plank ends
                ctx.fillStyle = darker ? 'rgba(28, 18, 12, 0.55)' : 'rgba(64, 40, 22, 0.45)';
                ctx.beginPath();
                ctx.arc(px + 6, py + 6, 1.5, 0, Math.PI * 2);
                ctx.arc(px + 6, py + plankH - 6, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
            // Horizontal seam between plank rows
            ctx.strokeStyle = darker ? 'rgba(32, 18, 9, 0.55)' : 'rgba(84, 50, 22, 0.48)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, py);
            ctx.lineTo(x + w, py);
            ctx.stroke();
        }
        // Warm sun-dappled highlight wash across center of wood deck
        const sun = ctx.createRadialGradient(x + w * 0.44, y + h * 0.4, 20, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.65);
        sun.addColorStop(0, 'rgba(255, 240, 194, 0.18)');
        sun.addColorStop(1, 'rgba(72, 38, 14, 0.14)');
        ctx.fillStyle = sun;
        ctx.fillRect(x, y, w, h);
        // Inner border trim frame
        ctx.strokeStyle = darker ? '#5c391f' : '#8d5b2f';
        ctx.lineWidth = 10;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
        ctx.strokeStyle = 'rgba(38, 22, 11, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);
    }
    drawBridgePlanks(ctx, x, y, w, h) {
        const palette = ['#b68049', '#c18b52', '#aa743e', '#c9935a'];
        const plankW = 16;
        let col = 0;
        for (let px = x; px < x + w; px += plankW) {
            col++;
            ctx.fillStyle = palette[Math.floor(this.rand(col * 31 + x) * palette.length)];
            ctx.fillRect(px, y, plankW + 1, h);
            ctx.strokeStyle = 'rgba(54, 30, 14, 0.58)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(px, y);
            ctx.lineTo(px, y + h);
            ctx.stroke();
            // Rope lashings at bridge plank edges
            ctx.fillStyle = '#472b16';
            ctx.beginPath();
            ctx.arc(px + plankW / 2, y + 10, 1.8, 0, Math.PI * 2);
            ctx.arc(px + plankW / 2, y + h - 10, 1.8, 0, Math.PI * 2);
            ctx.fill();
        }
        // Side guard beams along bridge top and bottom
        ctx.fillStyle = '#734725';
        ctx.fillRect(x, y, w, 10);
        ctx.fillRect(x, y + h - 10, w, 10);
        ctx.strokeStyle = '#25160c';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, 10);
        ctx.strokeRect(x, y + h - 10, w, 10);
    }
    drawStonePier(ctx, x, y, w, h) {
        const palette = ['#dfd0ad', '#d6c49e', '#e6d8b8', '#cbb890'];
        const tile = 44;
        let r = 0;
        for (let py = y; py < y + h; py += tile) {
            r++;
            const off = (r % 2) * 22;
            for (let px = x - off; px < x + w; px += tile) {
                const seed = r * 73 + px * 0.29;
                ctx.fillStyle = palette[Math.floor(this.rand(seed) * palette.length)];
                ctx.fillRect(px, py, tile + 1, tile + 1);
                // Sandstone edge highlight & grout line
                ctx.strokeStyle = 'rgba(98, 82, 56, 0.42)';
                ctx.lineWidth = 2;
                ctx.strokeRect(px, py, tile, tile);
                // Subtle weathering speck / crack
                if (this.rand(seed + 9) > 0.72) {
                    ctx.fillStyle = 'rgba(130, 110, 74, 0.22)';
                    ctx.beginPath();
                    ctx.arc(px + 14 + this.rand(seed) * 16, py + 14 + this.rand(seed + 1) * 16, 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        // Coastal tropical grass / moss tufts hugging outer stone pier corners
        const mossSpots = [
            { mx: x + 16, my: y + 18, mr: 26 },
            { mx: x + 22, my: y + h - 18, mr: 24 },
            { mx: x + w - 24, my: y + 16, mr: 20 },
            { mx: x + 10, my: y + h * 0.48, mr: 16 },
        ];
        for (const m of mossSpots) {
            ctx.fillStyle = 'rgba(72, 148, 76, 0.55)';
            ctx.beginPath();
            ctx.arc(m.mx, m.my, m.mr, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(116, 184, 88, 0.45)';
            ctx.beginPath();
            ctx.arc(m.mx + 4, m.my - 3, m.mr * 0.58, 0, Math.PI * 2);
            ctx.fill();
        }
        // Warm sunlit carved sandstone ring inlay
        ctx.strokeStyle = 'rgba(166, 130, 76, 0.45)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + h * 0.5, 52, 0, Math.PI * 2);
        ctx.stroke();
        // Stone border curbing
        ctx.strokeStyle = '#a8946d';
        ctx.lineWidth = 10;
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    }
    drawCompassRose(ctx, cx, cy, r) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = 0.46;
        // Outer painted brass-gold & crimson nautical rings
        ctx.strokeStyle = '#5c3518';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#f2c864';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(92, 53, 24, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Degree tick marks
        for (let i = 0; i < 32; i++) {
            const a = (i / 32) * Math.PI * 2;
            const inner = i % 4 === 0 ? r - 18 : r - 11;
            ctx.strokeStyle = i % 8 === 0 ? '#a12525' : '#5c3518';
            ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.5;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
            ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
            ctx.stroke();
        }
        // 4 minor diagonal points
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI / 4;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = '#e5b850';
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.68);
            ctx.lineTo(13, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#5c3518';
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.68);
            ctx.lineTo(-13, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        // 4 major cardinal points
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = i === 0 ? '#c9322b' : '#f7d16c';
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.96);
            ctx.lineTo(18, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = i === 0 ? '#6e1915' : '#4a2b13';
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.96);
            ctx.lineTo(-18, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        // Center brass medallion
        ctx.fillStyle = '#f2c864';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4a2b13';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }
    drawRailingsAndProps(ctx) {
        // Low sturdy mooring posts along corners (leaving middle edge sections visually clear for overboard knockouts!)
        const drawPost = (x, y, r = 8) => {
            ctx.fillStyle = 'rgba(20, 10, 4, 0.35)';
            ctx.beginPath();
            ctx.ellipse(x + 2, y + 4, r + 1, r * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#633c20';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#1b110a';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = '#d7a855';
            ctx.beginPath();
            ctx.arc(x - 1, y - 1, r * 0.36, 0, Math.PI * 2);
            ctx.fill();
        };
        const drawRope = (x1, y1, x2, y2) => {
            ctx.strokeStyle = '#1f140c';
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.strokeStyle = '#c9a66b';
            ctx.lineWidth = 3.6;
            ctx.setLineDash([7, 4]);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
        };
        // Bridge guide ropes
        drawRope(-460, -73, -335, -73);
        drawRope(-460, 73, -335, 73);
        drawRope(335, -73, 460, -73);
        drawRope(335, 73, 460, 73);
        // Subtle open-water corner posts around central deck (with rope flanks)
        const ropeRuns = [
            [-332, -206, -162, -206],
            [162, -206, 332, -206],
            [-332, 206, -162, 206],
            [162, 206, 332, 206],
            [-332, -206, -332, -82],
            [-332, 82, -332, 206],
            [332, -206, 332, -82],
            [332, 82, 332, 206],
        ];
        for (const [x1, y1, x2, y2] of ropeRuns) {
            drawRope(x1, y1, x2, y2);
            drawPost(x1, y1, 7.5);
            drawPost(x2, y2, 7.5);
        }
        // Subtle coiled ropes on deck corners (flat cosmetic)
        const drawCoil = (cx, cy, scale = 1) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(scale, scale);
            ctx.strokeStyle = '#5c4124';
            ctx.lineWidth = 4.2;
            for (let rad = 5; rad <= 14; rad += 4.5) {
                ctx.beginPath();
                ctx.arc(0, 0, rad, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.strokeStyle = '#d4b276';
            ctx.lineWidth = 2.4;
            for (let rad = 5; rad <= 14; rad += 4.5) {
                ctx.beginPath();
                ctx.arc(0, 0, rad, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        };
        drawCoil(-298, -168, 0.9);
        drawCoil(298, 168, 0.95);
        drawCoil(-120, 265, 0.85);
        drawCoil(492, -130, 0.9);
        // Mounted decorative brass cannons along the outer edge of East Rival Galleon Forecastle!
        const drawCannon = (x, y, angle) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            // Wooden carriage
            ctx.fillStyle = '#5e371c';
            ctx.fillRect(-14, -10, 22, 20);
            ctx.strokeStyle = '#1b110a';
            ctx.lineWidth = 2;
            ctx.strokeRect(-14, -10, 22, 20);
            // Iron barrel
            const bg = ctx.createLinearGradient(0, -8, 0, 8);
            bg.addColorStop(0, '#5a6169');
            bg.addColorStop(0.4, '#363b42');
            bg.addColorStop(1, '#1d2024');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.roundRect(-10, -7, 30, 14, 4);
            ctx.fill();
            ctx.stroke();
            // Gold muzzle ring
            ctx.fillStyle = '#d9ab50';
            ctx.fillRect(14, -7.5, 4, 15);
            ctx.restore();
        };
        drawCannon(656, -78, 0);
        drawCannon(656, 78, 0);
        drawCannon(565, -148, -Math.PI / 2);
        drawCannon(565, 148, Math.PI / 2);
        // Subtle slatted cargo grate on East Forecastle
        ctx.save();
        ctx.translate(565, 0);
        ctx.fillStyle = '#291a10';
        ctx.fillRect(-34, -44, 68, 88);
        ctx.strokeStyle = '#7c4f2a';
        ctx.lineWidth = 5;
        ctx.strokeRect(-34, -44, 68, 88);
        ctx.strokeStyle = '#6c4424';
        ctx.lineWidth = 3;
        for (let gx = -24; gx <= 24; gx += 12) {
            ctx.beginPath();
            ctx.moveTo(gx, -42);
            ctx.lineTo(gx, 42);
            ctx.stroke();
        }
        for (let gy = -32; gy <= 32; gy += 12) {
            ctx.beginPath();
            ctx.moveTo(-32, gy);
            ctx.lineTo(32, gy);
            ctx.stroke();
        }
        ctx.restore();
        // Lookout step arrow paint & corner posts
        for (const l of LANTERNS) {
            drawPost(l.x, l.y, 6.5);
        }
    }
    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
    }
    paintBackdrop(ctx, width, height, mood) {
        const key = `${width}:${height}:${mood.deep}:${mood.mid}:${mood.shallow}`;
        if (key !== this.backdropKey) {
            // Low-resolution gradients hold up cleanly when scaled and cost a single blit each frame.
            const w = this.backdrop.width = Math.max(2, Math.ceil(width / 4));
            const h = this.backdrop.height = Math.max(2, Math.ceil(height / 4));
            const c = this.backdrop.getContext('2d');
            if (c) {
                const sea = c.createRadialGradient(w * 0.45, h * 0.36, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
                sea.addColorStop(0, mood.shallow);
                sea.addColorStop(0.55, mood.mid);
                sea.addColorStop(1, mood.deep);
                c.fillStyle = sea;
                c.fillRect(0, 0, w, h);
                const vignette = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.77);
                vignette.addColorStop(0, '#06162600');
                vignette.addColorStop(1, '#06162665');
                c.fillStyle = vignette;
                c.fillRect(0, 0, w, h);
            }
            this.backdropKey = key;
        }
        ctx.drawImage(this.backdrop, 0, 0, width, height);
    }
    render(ctx, width, height, state) {
        const moodIndex = Math.floor((Math.max(1, state.wave) - 1) / 3) % SEA_MOODS.length;
        const naval = this.arena.id === 'naval';
        const mood = naval ? SEA_MOODS[moodIndex] : { ...this.arena.palette, caustic: '#f7e8c342', wash: '' };
        ctx.save();
        this.paintBackdrop(ctx, width, height, mood);
        // Apply camera transform
        ctx.save();
        ctx.translate(width / 2 + state.shakeX, height / 2 + state.shakeY);
        ctx.scale(state.cameraZoom, state.cameraZoom);
        ctx.translate(-state.cameraX, -state.cameraY);
        // 2. Animated ocean wave crests, drifting foam ribbons, and caustic sparkles
        if (naval) {
            this.drawOceanWaves(ctx, state.time, mood.caustic);
            this.drawShorelineFoam(ctx, state.time);
            this.drawDockedRowboat(ctx, state.time);
            this.drawBowsprit(ctx);
        }
        else {
            drawArenaWeather(ctx, this.arena, state.time, true);
        }
        if (this.arena.aquatic)
            drawReefs(ctx, this.arena, state.time, state.player.build.race === 'fishman');
        // 4. Water shockwaves (drawn under overboard entities / near waves)
        for (const sw of state.shockwaves) {
            if (sw.isWater)
                this.drawShockwave(ctx, sw);
        }
        // 5. Crisp cached timber & sandstone island decks (single fast blit!)
        ctx.drawImage(this.arenaCache, -CACHE_OX, -CACHE_OY);
        // 6. Surface decals (scorch marks, floor cracks, slash marks, splash rings)
        this.drawDecals(ctx, state.decals);
        // 7. Burning Mera-Mera fire zones on the deck
        this.drawFireZones(ctx, state.fireZones, state.time);
        // 8. Enemy telegraph indicators (drawn flat on the deck so players read attacks instantly!)
        for (const e of state.enemies) {
            if (e.state === 'windup' && !e.overboard) {
                this.drawEnemyTelegraph(ctx, e, state.time);
            }
            if (e.state === 'spawn') {
                this.drawSpawnShadow(ctx, e);
            }
        }
        // 9. Non-water shockwaves on deck
        for (const sw of state.shockwaves) {
            if (!sw.isWater)
                this.drawShockwave(ctx, sw);
        }
        // 10. Subtle player aim direction chevron on deck (when using mouse on desktop)
        if (state.phase === 'playing' && state.showAimReticle) {
            this.drawAimChevron(ctx, state.player, state.aimWorldX, state.aimWorldY);
        }
        // 11. Dash afterimages
        for (const img of state.afterimages) {
            this.drawAfterimage(ctx, img);
        }
        const items = [];
        for (const p of state.pickups) {
            items.push({ y: p.y, draw: () => this.drawPickup(ctx, p, state.time) });
        }
        for (const b of state.barrels) {
            if (!b.exploded) {
                items.push({ y: b.y, draw: () => this.drawBarrel(ctx, b, state.time) });
            }
        }
        for (const e of state.enemies) {
            items.push({
                y: e.y,
                draw: () => this.drawEnemy(ctx, e, state.time, state.showParryHint),
            });
        }
        items.push({
            y: state.player.y,
            draw: () => this.drawPlayer(ctx, state.player, state.time, state.phase === 'title'),
        });
        items.sort((a, b) => a.y - b.y);
        for (let i = 0; i < items.length; i++) {
            items[i].draw();
        }
        // 12b. Bespoke Devil Fruit, weapon and boss signatures
        for (const skill of state.skills) {
            drawSkillEffect(ctx, skill, state.time);
        }
        // 13. Crisp anime sword slash arcs
        for (const arc of state.slashArcs) {
            this.drawSlashArc(ctx, arc);
        }
        // 14. Projectiles (flintlock bullets, deflected shots, Fire Fist, Seaquake waves)
        for (const proj of state.projectiles) {
            this.drawProjectile(ctx, proj, state.time);
        }
        // 15. Sky beams (Goro-Goro El Thor heavenly thunder pillar!)
        for (const beam of state.skyBeams) {
            this.drawSkyBeam(ctx, beam);
        }
        // 16. Jagged chain lightning & Conqueror's Haki black-crimson bolts
        for (const bolt of state.lightning) {
            this.drawLightning(ctx, bolt);
        }
        // 17. Gura-Gura floating stained-glass atmospheric cracks!
        for (const crack of state.glassCracks) {
            this.drawGlassCrack(ctx, crack);
        }
        // 18. Juicy particles
        this.drawParticles(ctx, state.particles);
        // 19. Overhead swaying tropical palm fronds on West Sandstone Pier + deck lantern glows
        if (naval) {
            this.drawLanternGlows(ctx, state.time, moodIndex);
            this.drawPalmTrees(ctx, state.time);
            this.drawPiratePennant(ctx, state.time);
            this.drawSeagulls(ctx, state.seagulls);
        }
        else {
            drawArenaWeather(ctx, this.arena, state.time, false);
        }
        // 21. Floating combat callout text (PARRY!, SPLASH KO!, bounty popups)
        this.drawFloatingTexts(ctx, state.floatingTexts);
        ctx.restore(); // end camera transform
        // 21b. Crisp off-screen directional indicators for distant enemies & Devil Fruit orbs
        if (state.phase === 'playing') {
            this.drawOffscreenIndicators(ctx, width, height, state);
        }
        // 22. Subtle wave mood time-of-day wash
        if (mood.wash) {
            ctx.fillStyle = mood.wash;
            ctx.fillRect(0, 0, width, height);
        }
        if (state.player.submerged) {
            ctx.fillStyle = '#1f889c31';
            ctx.fillRect(0, 0, width, height);
        }
        // 24. Dramatic Haki Perfect Parry brief crimson-ink speedline flash!
        if (state.hakiFlash > 0.01) {
            const a = state.hakiFlash;
            ctx.save();
            ctx.fillStyle = `rgba(255, 240, 210, ${a * 0.24})`;
            ctx.fillRect(0, 0, width, height);
            // Crimson edge pulse
            const hg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.25, width / 2, height / 2, Math.max(width, height) * 0.72);
            hg.addColorStop(0, 'rgba(0,0,0,0)');
            hg.addColorStop(1, `rgba(180, 12, 34, ${a * 0.52})`);
            ctx.fillStyle = hg;
            ctx.fillRect(0, 0, width, height);
            // Anime radial impact speedlines
            ctx.strokeStyle = `rgba(20, 8, 14, ${a * 0.55})`;
            ctx.lineWidth = 3;
            const maxR = Math.hypot(width, height) * 0.6;
            for (let i = 0; i < 20; i++) {
                const ang = (i / 20) * Math.PI * 2 + 0.14;
                const inner = maxR * (0.58 + (i % 3) * 0.08);
                ctx.beginPath();
                ctx.moveTo(width / 2 + Math.cos(ang) * inner, height / 2 + Math.sin(ang) * inner);
                ctx.lineTo(width / 2 + Math.cos(ang) * maxR, height / 2 + Math.sin(ang) * maxR);
                ctx.stroke();
            }
            ctx.restore();
        }
        // 25. Devil Fruit cast tint flash
        if (state.awakenedFlash > 0.01) {
            ctx.fillStyle = state.awakenedColor;
            ctx.globalAlpha = state.awakenedFlash * 0.22;
            ctx.fillRect(0, 0, width, height);
            ctx.globalAlpha = 1;
        }
        // 26. Hurt red vignette feedback
        if (state.hurtVignette > 0.01) {
            const rg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.3, width / 2, height / 2, Math.max(width, height) * 0.72);
            rg.addColorStop(0, 'rgba(220, 20, 30, 0)');
            rg.addColorStop(1, `rgba(215, 22, 38, ${state.hurtVignette * 0.55})`);
            ctx.fillStyle = rg;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }
    drawOceanWaves(ctx, time, causticColor) {
        ctx.save();
        // Stylized sunlit sea wave ribbons scrolling diagonally
        ctx.strokeStyle = causticColor;
        ctx.lineCap = 'round';
        ctx.lineWidth = 4;
        const driftX = (time * 26) % 240;
        const driftY = Math.sin(time * 0.7) * 10;
        ctx.beginPath();
        for (let row = -580; row <= 580; row += 105) {
            const rowOffset = (Math.abs(row) % 210 === 0 ? 0 : 120) + Math.sin(time * 0.8 + row * 0.02) * 18;
            for (let col = -1250; col <= 1250; col += 240) {
                const x = col + driftX + rowOffset;
                const y = row + driftY + Math.sin(col * 0.01 + time * 1.4) * 6;
                // Skip interior of central main deck to save stroke work
                if (x > -310 && x < 310 && y > -190 && y < 190)
                    continue;
                ctx.moveTo(x - 36, y);
                ctx.quadraticCurveTo(x - 12, y - 7, x + 10, y);
                ctx.quadraticCurveTo(x + 28, y + 6, x + 46, y - 2);
            }
        }
        ctx.stroke();
        // Crisp sunlit specular water glints
        ctx.fillStyle = 'rgba(255, 252, 232, 0.36)';
        for (let i = 0; i < 24; i++) {
            const gx = -980 + ((i * 197 + time * 14) % 1960);
            const gy = -470 + ((i * 131) % 940);
            if (gx > -330 && gx < 330 && gy > -210 && gy < 210)
                continue;
            const pulse = Math.max(0, Math.sin(time * 2.4 + i * 1.7));
            if (pulse < 0.25)
                continue;
            const s = 2.5 + pulse * 5;
            ctx.beginPath();
            ctx.ellipse(gx, gy, s * 2.1, s * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        // Distant rocky sea stack silhouettes for world richness
        this.drawSeaStack(ctx, -840, -340, 1.1, time);
        this.drawSeaStack(ctx, 830, -310, 0.95, time + 1.5);
        this.drawSeaStack(ctx, 790, 350, 0.82, time + 3.1);
        this.drawSeaStack(ctx, -810, 340, 0.88, time + 4.4);
        ctx.restore();
    }
    drawSeaStack(ctx, x, y, scale, time) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        // Foam ring
        const fp = 1 + Math.sin(time * 2.1) * 0.08;
        ctx.strokeStyle = 'rgba(225, 250, 255, 0.42)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 8, 52 * fp, 24 * fp, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Rock body
        ctx.fillStyle = '#3b5d70';
        ctx.beginPath();
        ctx.ellipse(0, 2, 40, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c7e8f';
        ctx.beginPath();
        ctx.ellipse(-6, -4, 24, 11, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawShorelineFoam(ctx, time) {
        ctx.save();
        const swell1 = 10 + Math.sin(time * 2.2) * 5;
        const swell2 = 22 + Math.sin(time * 2.2 - 1.4) * 6;
        // Outer gentle translucent whitecap ripple
        ctx.strokeStyle = 'rgba(218, 252, 255, 0.24)';
        ctx.lineWidth = 6;
        for (const r of DECK_RECTS) {
            const bottomExt = r.kind === 'bridge' ? 18 : 30;
            this.roundRect(ctx, r.x - swell2, r.y - swell2 * 0.7, r.w + swell2 * 2, r.h + bottomExt + swell2 * 1.4, 24);
            ctx.stroke();
        }
        // Inner bright foam hug
        ctx.fillStyle = 'rgba(232, 253, 255, 0.34)';
        for (const r of DECK_RECTS) {
            const bottomExt = r.kind === 'bridge' ? 18 : 30;
            this.roundRect(ctx, r.x - swell1, r.y - swell1 * 0.65, r.w + swell1 * 2, r.h + bottomExt + swell1 * 1.2, 18);
            ctx.fill();
        }
        ctx.restore();
    }
    drawDecals(ctx, decals) {
        for (const d of decals) {
            const t = Math.max(0, d.life / d.maxLife);
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.rotate(d.angle);
            ctx.globalAlpha = Math.min(1, t * 1.6) * (d.kind === 'scorch' ? 0.52 : 0.45);
            if (d.kind === 'scorch') {
                const g = ctx.createRadialGradient(0, 0, 2, 0, 0, d.radius);
                g.addColorStop(0, 'rgba(20, 11, 8, 0.92)');
                g.addColorStop(0.55, 'rgba(54, 22, 10, 0.6)');
                g.addColorStop(1, 'rgba(54, 22, 10, 0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            else if (d.kind === 'crack') {
                ctx.strokeStyle = '#26170d';
                ctx.lineWidth = 2.6;
                for (let i = 0; i < 6; i++) {
                    const a = (i / 6) * Math.PI * 2 + (i % 2) * 0.28;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(Math.cos(a) * d.radius * 0.5, Math.sin(a) * d.radius * 0.5);
                    ctx.lineTo(Math.cos(a + 0.18) * d.radius, Math.sin(a + 0.18) * d.radius);
                    ctx.stroke();
                }
            }
            else if (d.kind === 'slash') {
                ctx.strokeStyle = '#331d0e';
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-d.radius, 0);
                ctx.lineTo(d.radius, 0);
                ctx.stroke();
            }
            ctx.restore();
        }
    }
    drawFireZones(ctx, zones, time) {
        for (const z of zones) {
            const fade = Math.min(1, z.life / Math.min(0.6, z.maxLife));
            ctx.save();
            ctx.translate(z.x, z.y);
            ctx.globalAlpha = fade * 0.82;
            if (z.color && z.trait !== 'burn') {
                const glow = ctx.createRadialGradient(0, 0, z.radius * 0.12, 0, 0, z.radius);
                glow.addColorStop(0, `${z.color}91`);
                glow.addColorStop(1, `${z.color}12`);
                ctx.beginPath();
                ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();
                ctx.strokeStyle = `${z.color}aa`;
                ctx.lineWidth = 2.75;
                ctx.setLineDash([6, 8]);
                ctx.lineDashOffset = time * 12 * (z.trait === 'pull' ? -1 : 1);
                ctx.stroke();
                ctx.setLineDash([]);
                for (let i = 0; i < 9; i++) {
                    const a = i * 2.399 + time * (z.trait === 'pull' ? 1.5 : 0.52);
                    const d = z.radius * (0.24 + 0.52 * ((time * 0.5 + i * 0.31) % 1));
                    this.drawGlintStar(ctx, Math.cos(a) * d, Math.sin(a) * d, i % 2 === 0 ? 4 : 3, '#fff9de', z.color);
                }
                ctx.restore();
                continue;
            }
            const g = ctx.createRadialGradient(0, 0, 4, 0, 0, z.radius);
            g.addColorStop(0, 'rgba(255, 220, 90, 0.72)');
            g.addColorStop(0.45, 'rgba(255, 86, 20, 0.58)');
            g.addColorStop(1, 'rgba(200, 30, 0, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
            ctx.fill();
            // Flickering flame tongues
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2 + time * 1.4;
                const dist = z.radius * (0.28 + Math.sin(time * 9 + i * 2) * 0.16);
                const fx = Math.cos(a) * dist;
                const fy = Math.sin(a) * dist * 0.72;
                const fh = 12 + Math.sin(time * 16 + i * 3.1) * 5;
                ctx.fillStyle = i % 2 === 0 ? '#ff621a' : '#ffd24c';
                ctx.beginPath();
                ctx.moveTo(fx - 6, fy + 2);
                ctx.quadraticCurveTo(fx, fy - fh, fx + 6, fy + 2);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }
    }
    drawSpawnShadow(ctx, e) {
        const progress = 1 - Math.min(1, e.z / 260);
        const rad = e.radius * (0.45 + progress * 0.7);
        ctx.save();
        ctx.fillStyle = `rgba(18, 10, 6, ${0.15 + progress * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 6, rad, rad * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        // Subtle boarding drop target ring
        ctx.strokeStyle = e.kind === 'boss' ? 'rgba(255, 68, 68, 0.7)' : 'rgba(255, 224, 150, 0.45)';
        ctx.lineWidth = e.kind === 'boss' ? 3 : 2;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 6, rad * 1.25, rad * 0.7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    drawEnemyTelegraph(ctx, e, time) {
        const prog = 1 - Math.max(0, e.stateTimer / Math.max(0.01, e.stateDuration));
        const isParryHot = e.parryWindowOpen;
        ctx.save();
        ctx.translate(e.x, e.y);
        if (e.kind === 'marksman' || (e.kind === 'boss' && e.attackPattern === 2)) {
            // Crisp crimson flintlock laser sightline
            const len = 460;
            ctx.strokeStyle = isParryHot
                ? `rgba(255, 232, 95, ${0.75 + Math.sin(time * 40) * 0.25})`
                : `rgba(255, 58, 58, ${0.28 + prog * 0.5})`;
            ctx.lineWidth = isParryHot ? 3.2 : 1.8;
            ctx.setLineDash(isParryHot ? [] : [8, 6]);
            ctx.beginPath();
            ctx.moveTo(Math.cos(e.attackAngle) * 18, Math.sin(e.attackAngle) * 18);
            ctx.lineTo(Math.cos(e.attackAngle) * len, Math.sin(e.attackAngle) * len);
            ctx.stroke();
            ctx.setLineDash([]);
            if (e.kind === 'boss') {
                ctx.strokeStyle = isParryHot ? '#fbe385b0' : '#ff62615c';
                ctx.beginPath();
                for (const side of [-1, 1]) {
                    ctx.moveTo(0, 0);
                    ctx.lineTo(Math.cos(e.attackAngle + side * 0.4) * len, Math.sin(e.attackAngle + side * 0.4) * len);
                }
                ctx.stroke();
            }
        }
        else if (e.kind === 'assassin' || (e.kind === 'boss' && e.attackPattern === 3)) {
            // Fast dashed shadow-step line
            const dist = e.kind === 'boss' ? 209 : 150;
            ctx.strokeStyle = isParryHot ? 'rgba(255, 225, 92, 0.9)' : 'rgba(182, 86, 255, 0.58)';
            ctx.lineWidth = isParryHot ? 21 : 13;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(e.attackAngle) * dist, Math.sin(e.attackAngle) * dist);
            ctx.stroke();
        }
        else if (e.kind === 'brute' || (e.kind === 'boss' && e.attackPattern === 1)) {
            // Heavy circular or wide overhead slam shock cone
            const maxR = e.kind === 'boss' ? 151 : 98;
            const spread = e.kind === 'boss' && e.attackPattern === 1 ? Math.PI * 2 : 1.8;
            ctx.fillStyle = isParryHot ? 'rgba(255, 210, 66, 0.28)' : 'rgba(235, 42, 42, 0.16)';
            ctx.strokeStyle = isParryHot ? '#ffe566' : 'rgba(255, 62, 62, 0.8)';
            ctx.lineWidth = isParryHot ? 3.2 : 2;
            ctx.beginPath();
            if (spread >= Math.PI * 2) {
                ctx.arc(0, 0, maxR, 0, Math.PI * 2);
            }
            else {
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, maxR, e.attackAngle - spread / 2, e.attackAngle + spread / 2);
                ctx.closePath();
            }
            ctx.fill();
            ctx.stroke();
            // Inner filling sweep showing exact impact moment!
            ctx.fillStyle = isParryHot ? 'rgba(255, 235, 110, 0.34)' : 'rgba(255, 58, 58, 0.26)';
            ctx.beginPath();
            if (spread >= Math.PI * 2) {
                ctx.arc(0, 0, maxR * prog, 0, Math.PI * 2);
            }
            else {
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, maxR * prog, e.attackAngle - spread / 2, e.attackAngle + spread / 2);
                ctx.closePath();
            }
            ctx.fill();
        }
        else {
            // Cutlass cleave cone (ensign & boss slash)
            const maxR = e.kind === 'boss' ? 132 : 84;
            const spread = e.kind === 'boss' ? 2.1 : 1.5;
            ctx.fillStyle = isParryHot ? 'rgba(255, 224, 72, 0.26)' : 'rgba(255, 76, 48, 0.14)';
            ctx.strokeStyle = isParryHot ? '#ffe875' : 'rgba(255, 86, 52, 0.72)';
            ctx.lineWidth = isParryHot ? 2.8 : 1.8;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, maxR, e.attackAngle - spread / 2, e.attackAngle + spread / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = isParryHot ? 'rgba(255, 232, 102, 0.32)' : 'rgba(255, 82, 48, 0.22)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, maxR * prog, e.attackAngle - spread / 2, e.attackAngle + spread / 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
    drawAimChevron(ctx, p, ax, ay) {
        const ang = Math.atan2(ay - p.y, ax - p.x);
        const dist = 42;
        ctx.save();
        ctx.translate(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(255, 245, 200, 0.55)';
        ctx.strokeStyle = 'rgba(28, 18, 12, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-4, -5.5);
        ctx.lineTo(-1.5, 0);
        ctx.lineTo(-4, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    drawAfterimage(ctx, img) {
        const alpha = Math.max(0, img.life / img.maxLife) * 0.45;
        ctx.save();
        ctx.translate(img.x, img.y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = img.color;
        ctx.beginPath();
        ctx.arc(0, -6, img.radius * 0.95, 0, Math.PI * 2);
        ctx.fill();
        // Hat brim ghost
        ctx.beginPath();
        ctx.ellipse(0, -14, 18, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawCape(ctx, nodes, fill, trim, baseW, endW) {
        if (nodes.length < 2)
            return;
        const left = [];
        const right = [];
        for (let i = 0; i < nodes.length; i++) {
            const t = i / (nodes.length - 1);
            const curr = nodes[i];
            const next = nodes[Math.min(nodes.length - 1, i + 1)];
            const prev = nodes[Math.max(0, i - 1)];
            let dx = next.x - prev.x;
            let dy = next.y - prev.y;
            const len = Math.hypot(dx, dy) || 1;
            dx /= len;
            dy /= len;
            const nx = -dy;
            const ny = dx;
            const w = baseW + (endW - baseW) * t;
            left.push({ x: curr.x + nx * w, y: curr.y + ny * w });
            right.push({ x: curr.x - nx * w, y: curr.y - ny * w });
        }
        ctx.beginPath();
        ctx.moveTo(left[0].x, left[0].y);
        for (let i = 1; i < left.length; i++)
            ctx.lineTo(left[i].x, left[i].y);
        for (let i = right.length - 1; i >= 0; i--)
            ctx.lineTo(right[i].x, right[i].y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        // Bright trim edge at the fluttering hem of the pirate coat!
        ctx.strokeStyle = trim;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(left[left.length - 1].x, left[left.length - 1].y);
        ctx.lineTo(right[right.length - 1].x, right[right.length - 1].y);
        ctx.stroke();
    }
    drawPlayer(ctx, p, time, isTitle) {
        const fruit = FRUITS[p.fruit];
        const isParrying = p.parryTimer > 0;
        const formFruit = p.form ? FRUITS[p.form.fruit] : null;
        const animal = formFruit?.power?.mode === 'form';
        const lift = p.flight + (p.swimming ? -4.5 : 0);
        const aura = formFruit?.primary ?? (p.racialTimer > 0 ? RACES[p.build.race].accent : undefined);
        const isPerfectWindow = p.parryTimer > p.parryDuration - 0.24;
        const isInvulnBlink = p.invulnTimer > 0 && p.dashTimer <= 0 && Math.floor(time * 24) % 2 === 0;
        // Grounded soft shadow
        ctx.fillStyle = 'rgba(18, 10, 6, 0.36)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 11, 19, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Elemental ready aura ring beneath captain (always shown softly on title screen so switching fruits feels magical!)
        if (p.fruitCharge >= 50 || isTitle) {
            const full = p.fruitCharge >= 100 || isTitle;
            ctx.save();
            ctx.translate(p.x, p.y + 6);
            const pulse = 1 + Math.sin(time * (full ? 7 : 4)) * 0.08;
            ctx.strokeStyle = full ? fruit.primary : fruit.secondary;
            ctx.globalAlpha = full ? (isTitle ? 0.65 : 0.55) : 0.28;
            ctx.lineWidth = full ? 3.5 : 2;
            ctx.setLineDash(full ? [12, 6] : [6, 8]);
            ctx.rotate(time * (full ? 1.8 : 0.9));
            ctx.beginPath();
            ctx.ellipse(0, 0, 27 * pulse, 18 * pulse, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        }
        if (p.swimming || aura || p.traitTimer > 0) {
            const r = p.form?.awakened ? 35 : p.swimming ? 28 : 30;
            ctx.save();
            ctx.strokeStyle = aura ?? (p.swimming ? '#b0ffee' : fruit.secondary);
            ctx.lineWidth = 2.8;
            ctx.globalAlpha = p.swimming ? 0.64 : 0.78;
            ctx.setLineDash([9, 4, 3, 4]);
            ctx.lineDashOffset = -time * 24;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 6, r, r * 0.65, 0, 0, Math.PI * 2);
            ctx.stroke();
            if (p.swimming) {
                ctx.globalAlpha = 0.47;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y + 8, r + 6, r * 0.72, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.save();
        ctx.translate(0, -lift);
        this.drawCape(ctx, p.cape, p.hurtFlash > 0 ? '#ffffff' : p.sulong ? '#665982' : '#1f2433', aura ?? fruit.coatTrim, 11, 18);
        ctx.restore();
        ctx.save();
        ctx.translate(p.x, p.y - lift);
        if (p.traitTimer > 0)
            ctx.globalAlpha = 0.76;
        else if (isInvulnBlink)
            ctx.globalAlpha = 0.66;
        const bob = Math.abs(Math.sin(p.walkCycle)) * -3.5;
        ctx.translate(0, bob);
        const formScale = p.form?.fruit === 'buddha' ? 1.55 : animal ? (p.form?.awakened ? 1.24 : 1.13) : 1;
        ctx.scale(p.scaleX * formScale, p.scaleY * formScale);
        drawCaptainFeatures(ctx, p, time, true);
        // Katana / Cutlass held in dynamic stance
        let bladeAngle = p.facing + 0.55;
        if (p.attackTimer > 0) {
            const t = 1 - p.attackTimer / p.attackDuration;
            const eased = 1 - Math.pow(1 - t, 3);
            bladeAngle = p.attackAngle + (-1.35 + eased * 2.7) * p.attackSwingDir;
        }
        else if (isParrying) {
            bladeAngle = p.facing - 0.85;
        }
        if (WEAPONS[p.build.weapon].reload && !isParrying)
            bladeAngle = p.attackTimer > 0 ? p.attackAngle : p.facing;
        drawCaptainWeapon(ctx, p, bladeAngle, time);
        // Boots / stride legs
        const stride = Math.sin(p.walkCycle) * 5;
        ctx.fillStyle = '#2d1c14';
        ctx.beginPath();
        ctx.arc(-5 + stride * 0.4, 8, 4.5, 0, Math.PI * 2);
        ctx.arc(5 - stride * 0.4, 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Torso — crisp maritime vest + colorful captain sash
        ctx.fillStyle = p.hurtFlash > 0 ? '#ffffff' : animal && formFruit ? formFruit.primary : '#f5ebd6';
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(0, -2, 13.5, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Open crimson/fruit-trimmed vest shoulders
        ctx.fillStyle = p.hurtFlash > 0 ? '#ffe5e5' : '#252c3e';
        ctx.beginPath();
        ctx.arc(0, -3, 13.2, Math.PI * 0.15, Math.PI * 0.85, true);
        ctx.strokeStyle = fruit.coatTrim;
        ctx.lineWidth = 3;
        ctx.stroke();
        // Gold waist sash
        ctx.fillStyle = fruit.primary;
        ctx.fillRect(-10, 3, 20, 4.5);
        // Gold epaulettes on shoulders
        const shX = -Math.sin(p.facing) * 11;
        const shY = Math.cos(p.facing) * 5 - 4;
        ctx.fillStyle = '#f5c542';
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(shX, shY, 4.4, 0, Math.PI * 2);
        ctx.arc(-shX, -shY - 8, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Head peeking beneath hat
        const lookX = Math.cos(p.facing) * 4;
        const lookY = Math.sin(p.facing) * 2.5;
        ctx.fillStyle = p.hurtFlash > 0 ? '#ffffff' : '#f4c79c';
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(lookX * 0.6, -9 + lookY * 0.4, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Fierce anime eyes (glow crimson during Haki parry!)
        if (Math.sin(p.facing) > -0.65) {
            const eyeColor = isParrying ? '#ff2442' : '#1a1114';
            ctx.fillStyle = eyeColor;
            const ex = Math.cos(p.facing) * 5;
            const ey = -7 + Math.sin(p.facing) * 2.5;
            const px = -Math.sin(p.facing) * 3.2;
            ctx.beginPath();
            ctx.arc(ex + px, ey, isParrying ? 2.1 : 1.6, 0, Math.PI * 2);
            ctx.arc(ex - px, ey, isParrying ? 2.1 : 1.6, 0, Math.PI * 2);
            ctx.fill();
        }
        // The captain's hat becomes an elemental crest while transformed.
        ctx.save();
        ctx.translate(0, -14);
        // Hat brim
        ctx.fillStyle = p.hurtFlash > 0 || p.sulong ? '#f8f0ff' : animal && formFruit ? formFruit.primary : '#f2c75c';
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19.5, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Subtle woven straw shadow crease
        ctx.strokeStyle = 'rgba(154, 102, 26, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15.2, 10.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Colored ribbon band (matches selected Devil Fruit!)
        ctx.fillStyle = fruit.hatBand;
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, -2, 11.8, 8.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Hat dome crown
        ctx.fillStyle = p.hurtFlash > 0 || p.sulong ? '#ffffff' : animal && formFruit ? formFruit.secondary : '#f7d574';
        ctx.beginPath();
        ctx.ellipse(0, -4.5, 9.8, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Sunny highlight glint on crown
        ctx.fillStyle = 'rgba(255, 252, 224, 0.72)';
        ctx.beginPath();
        ctx.ellipse(-3, -6.5, 4, 2.2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawCaptainFeatures(ctx, p, time, false);
        ctx.restore(); // end player body transform
        // Active Armament Haki Parry Shield Ring!
        if (isParrying) {
            ctx.save();
            ctx.translate(p.x, p.y - 4 - lift);
            const r = isPerfectWindow ? 34 + Math.sin(time * 48) * 2.5 : 30;
            ctx.fillStyle = isPerfectWindow ? 'rgba(255, 32, 68, 0.16)' : 'rgba(24, 14, 28, 0.18)';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            // Double ink-black & glowing crimson Haki ring
            ctx.strokeStyle = '#15060b';
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = isPerfectWindow ? '#ff2a52' : '#c94f68';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
            // Tiny crisp shimmer spark on perfect window
            if (isPerfectWindow) {
                this.drawGlintStar(ctx, Math.cos(p.facing) * r, Math.sin(p.facing) * r, 11, '#fff3b8', '#ff2a52');
            }
            ctx.restore();
        }
    }
    drawEnemy(ctx, e, time, showParryHint = false) {
        const isStunned = e.state === 'stunned';
        const isBoss = e.kind === 'boss';
        // Shadow on deck (fades if flying overboard)
        if (!e.overboard && e.state !== 'spawn') {
            const sScale = Math.max(0.4, 1 - e.z / 200);
            ctx.fillStyle = 'rgba(18, 10, 6, 0.34)';
            ctx.beginPath();
            ctx.ellipse(e.x, e.y + e.radius * 0.55, e.radius * 0.95 * sScale, e.radius * 0.52 * sScale, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        // Boss majestic coat cape
        if (isBoss && e.cape && !e.overboard) {
            this.drawCape(ctx, e.cape, e.hitFlash > 0 ? '#ffffff' : '#f4f6f9', '#d4a02c', 16, 28);
        }
        ctx.save();
        ctx.translate(e.x, e.y - e.z);
        if (e.state === 'knockout' && !e.overboard)
            ctx.globalAlpha = Math.max(0, e.stateTimer / 0.16);
        if (isBoss && e.hp > 0 && e.hp / e.maxHp <= 0.5 && e.state !== 'spawn') {
            ctx.beginPath();
            ctx.ellipse(0, 4, 37 + Math.sin(time * 8) * 3, 22, 0, 0, Math.PI * 2);
            ctx.strokeStyle = BOSSES[e.bossId ?? 'ironjaw'].color;
            ctx.lineWidth = 3.5;
            ctx.stroke();
        }
        if (e.overboard) {
            ctx.rotate(e.spinAngle);
        }
        const bob = e.state === 'chase' ? Math.abs(Math.sin(e.walkCycle)) * -3 : 0;
        ctx.translate(0, bob);
        ctx.scale(e.scaleX, e.scaleY);
        const flash = e.hitFlash > 0;
        // Color identity per archetype
        let bodyColor = '#f4f6f9'; // Marine crisp white
        let accent = '#1e73be'; // Marine cobalt blue
        let hatColor = '#ffffff';
        let weaponLen = 26;
        if (e.kind === 'marksman') {
            bodyColor = '#2563a6';
            accent = '#e8c468';
            hatColor = '#1c3b63';
            weaponLen = 30;
        }
        else if (e.kind === 'brute') {
            bodyColor = '#78222a';
            accent = '#f0c451';
            hatColor = '#4a1218';
            weaponLen = 36;
        }
        else if (e.kind === 'assassin') {
            bodyColor = '#322652';
            accent = '#b75cff';
            hatColor = '#1d1533';
            weaponLen = 25;
        }
        else if (e.kind === 'boss') {
            const boss = BOSSES[e.bossId ?? 'ironjaw'];
            bodyColor = boss.id === 'kraken' ? '#443052' : boss.id === 'gale' ? '#d7edf5' : boss.id === 'sunscar' ? '#f0e4cf' : boss.id === 'dargon' ? '#231c37' : '#1c2536';
            accent = boss.color;
            hatColor = boss.id === 'sunscar' ? '#e5bd63' : boss.id === 'gale' ? '#5d93b7' : boss.id === 'kraken' ? '#623e72' : '#8b263a';
            weaponLen = boss.id === 'kraken' || boss.id === 'sunscar' ? 57 : 48;
        }
        // Weapon draw
        const wAngle = e.state === 'windup'
            ? e.attackAngle - 1.35
            : e.state === 'attack'
                ? e.attackAngle + 1.15
                : e.facing + 0.45;
        ctx.save();
        ctx.translate(Math.cos(wAngle) * (e.radius * 0.65), -3 + Math.sin(wAngle) * (e.radius * 0.45));
        ctx.rotate(wAngle);
        if (e.kind === 'marksman') {
            // Flintlock rifle
            ctx.fillStyle = '#5c361a';
            ctx.strokeStyle = '#1a1114';
            ctx.lineWidth = 2;
            ctx.fillRect(-4, -3, 18, 6);
            ctx.strokeRect(-4, -3, 18, 6);
            ctx.fillStyle = '#9aa8b5';
            ctx.fillRect(10, -2.5, weaponLen - 8, 5);
            ctx.strokeRect(10, -2.5, weaponLen - 8, 5);
        }
        else if (e.kind === 'brute') {
            // Massive heavy pirate anchor-cleaver!
            ctx.fillStyle = '#8b99a6';
            ctx.strokeStyle = '#1a1114';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(0, -4);
            ctx.lineTo(weaponLen, -10);
            ctx.lineTo(weaponLen + 6, 6);
            ctx.lineTo(2, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        else {
            // Curved cutlass / heavy boss saber
            ctx.fillStyle = e.kind === 'assassin' ? '#d4b8ff' : isBoss ? BOSSES[e.bossId ?? 'ironjaw'].secondary : '#dfe7ee';
            ctx.strokeStyle = '#1a1114';
            ctx.lineWidth = isBoss ? 2.6 : 1.9;
            ctx.beginPath();
            ctx.moveTo(0, -3);
            ctx.quadraticCurveTo(weaponLen * 0.7, -5.5, weaponLen, -1);
            ctx.lineTo(weaponLen - 5, 4);
            ctx.lineTo(0, 2.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
        // Torso circle/oval
        ctx.fillStyle = flash ? '#ffffff' : bodyColor;
        ctx.strokeStyle = '#1b1216';
        ctx.lineWidth = isBoss ? 3.5 : 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -2, e.radius * 0.85, e.radius * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Uniform sash / neckerchief detail
        ctx.fillStyle = flash ? '#fff' : accent;
        if (e.kind === 'brute') {
            ctx.fillRect(-e.radius * 0.7, 2, e.radius * 1.4, 6);
        }
        else if (isBoss) {
            // Big golden Admiral epaulettes
            ctx.beginPath();
            ctx.arc(-e.radius * 0.78, -6, 7.5, 0, Math.PI * 2);
            ctx.arc(e.radius * 0.78, -6, 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        else {
            ctx.beginPath();
            ctx.moveTo(-6, -2);
            ctx.lineTo(6, -2);
            ctx.lineTo(0, 8);
            ctx.closePath();
            ctx.fill();
        }
        // Head
        ctx.fillStyle = flash ? '#ffffff' : e.kind === 'brute' ? '#dfa97c' : '#f1c79d';
        ctx.beginPath();
        ctx.arc(Math.cos(e.facing) * 2.5, -e.radius * 0.55, e.radius * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Signature Headgear
        const headY = -e.radius * 0.82;
        ctx.fillStyle = flash ? '#ffffff' : hatColor;
        if (e.kind === 'ensign') {
            // Crisp Marine peaked cap with blue visor & stripe
            ctx.beginPath();
            ctx.ellipse(0, headY, 11.5, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#1d6ec2';
            ctx.fillRect(-9, headY + 1, 18, 3.5);
        }
        else if (e.kind === 'marksman') {
            // Naval Tricorn hat
            ctx.beginPath();
            ctx.moveTo(0, headY - 11);
            ctx.lineTo(15, headY + 4);
            ctx.lineTo(-15, headY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#e8c468';
            ctx.lineWidth = 1.6;
            ctx.stroke();
        }
        else if (e.kind === 'brute') {
            // Crimson Pirate Bandana with fluttering tails
            ctx.beginPath();
            ctx.arc(0, headY + 4, e.radius * 0.56, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Bandana tie tails
            ctx.fillStyle = '#c42736';
            ctx.beginPath();
            ctx.moveTo(-12, headY + 2);
            ctx.lineTo(-22, headY - 3);
            ctx.lineTo(-20, headY + 7);
            ctx.closePath();
            ctx.fill();
        }
        else if (e.kind === 'assassin') {
            // Sleek hooded cowl with glowing eyes
            ctx.beginPath();
            ctx.arc(0, headY + 3, e.radius * 0.58, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#e0a8ff';
            ctx.fillRect(Math.cos(e.facing) * 3 - 4, headY + 5, 3, 2.2);
            ctx.fillRect(Math.cos(e.facing) * 3 + 1, headY + 5, 3, 2.2);
        }
        else if (isBoss) {
            // Imposing Grand Captain Bicorne Hat with golden skull emblem!
            ctx.beginPath();
            ctx.ellipse(0, headY, 26, 13, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#f2be42';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(0, headY - 2, 16, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            // Mini gold crest dot
            ctx.fillStyle = '#ffe17d';
            ctx.beginPath();
            ctx.arc(0, headY + 1, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        // Status effects: Burning (Mera) / Shocked (Goro) / Stunned (Haki Break!)
        if (e.burnTimer > 0 && !e.overboard) {
            ctx.fillStyle = 'rgba(255, 110, 26, 0.82)';
            const fh = 9 + Math.sin(time * 22 + e.id) * 4;
            ctx.beginPath();
            ctx.moveTo(-7, -e.radius);
            ctx.quadraticCurveTo(0, -e.radius - fh, 7, -e.radius);
            ctx.fill();
        }
        if (e.shockTimer > 0 && !e.overboard) {
            ctx.strokeStyle = '#6cf2ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, -8);
            ctx.lineTo(-2, -16 + Math.sin(time * 45) * 4);
            ctx.lineTo(5, -6);
            ctx.lineTo(12, -15);
            ctx.stroke();
        }
        if (isStunned && !e.overboard) {
            // Orbiting dizzy golden stars (clear sign of armor break & bonus crit window!)
            for (let i = 0; i < 3; i++) {
                const a = time * 6.5 + (i * Math.PI * 2) / 3;
                const sx = Math.cos(a) * (e.radius * 0.72);
                const sy = -e.radius - 11 + Math.sin(a) * 5;
                ctx.fillStyle = '#ffe566';
                ctx.strokeStyle = '#1b1216';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
        }
        if (e.rootTimer > 0 || e.slowTimer > 0 || e.poisonTimer > 0 || e.charmTimer > 0) {
            const stain = e.poisonTimer > 0 ? '#cf8bf7' : e.charmTimer > 0 ? '#ff92cc' : e.rootTimer > 0 ? '#b1de84' : '#afedfc';
            ctx.strokeStyle = stain;
            ctx.setLineDash([4, 3]);
            ctx.lineWidth = 2.25;
            ctx.beginPath();
            ctx.ellipse(0, 9, e.radius * 1.1, e.radius * 0.51, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        // Crisp ANIME PARRY GLINT STAR on enemy weapon when parry window is open!
        if (e.parryWindowOpen && !e.overboard) {
            const gx = Math.cos(e.attackAngle - 0.5) * (e.radius + 10);
            const gy = -8 + Math.sin(e.attackAngle - 0.5) * (e.radius * 0.7);
            const pulse = 1 + Math.sin(time * 42) * 0.22;
            this.drawGlintStar(ctx, gx, gy, (isBoss ? 22 : 16) * pulse, '#fffbe0', '#ff2d43');
            if (showParryHint && e.kind !== 'marksman') {
                ctx.font = '900 10px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.strokeStyle = '#18050a';
                ctx.lineWidth = 3.2;
                ctx.strokeText('DEFENDA!', 0, -e.radius - 28);
                ctx.fillStyle = '#ffe566';
                ctx.fillText('DEFENDA!', 0, -e.radius - 28);
            }
        }
        ctx.restore();
        // Compact world-space HP / Guard bar (only when damaged or armored, skipped for boss who has top HUD bar)
        if (!isBoss && e.hp > 0 && !e.overboard && e.state !== 'spawn' && (e.hp < e.maxHp || e.maxGuard > 0)) {
            const bw = e.radius * 1.9;
            const bh = 5.5;
            const bx = e.x - bw / 2;
            const by = e.y - e.radius - 23;
            ctx.fillStyle = '#1a1110';
            ctx.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
            ctx.fillStyle = '#e63946';
            ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
            if (e.maxGuard > 0 && e.guard > 0) {
                ctx.fillStyle = '#1a1110';
                ctx.fillRect(bx - 1.5, by + bh + 1, bw + 3, 4);
                ctx.fillStyle = '#ffd147';
                ctx.fillRect(bx, by + bh + 1.5, bw * (e.guard / e.maxGuard), 2.8);
            }
        }
    }
    drawGlintStar(ctx, x, y, size, core, glow) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = glow;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = core;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            ctx.lineTo(Math.cos(a) * size * 1.25, Math.sin(a) * size * 1.25);
            ctx.lineTo(Math.cos(a + Math.PI / 4) * size * 0.22, Math.sin(a + Math.PI / 4) * size * 0.22);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    drawBarrel(ctx, b, time) {
        ctx.save();
        ctx.translate(b.x, b.y);
        const pulsing = b.fuseTimer > 0;
        const scale = pulsing ? 1 + Math.sin(time * 38) * 0.1 : 1;
        ctx.scale(scale, scale);
        // Shadow
        ctx.fillStyle = 'rgba(18, 10, 6, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 10, 17, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Barrel body (iconic red-painted explosive powder keg!)
        ctx.fillStyle = b.hitFlash > 0 || (pulsing && Math.floor(time * 18) % 2 === 0) ? '#ffe8a3' : '#b82824';
        ctx.strokeStyle = '#1b110c';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-14, -14, 28, 26, 8);
        ctx.fill();
        ctx.stroke();
        // Top oval lid
        ctx.fillStyle = '#cf3730';
        ctx.beginPath();
        ctx.ellipse(0, -11, 13, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Iron hoops
        ctx.strokeStyle = '#2c2f36';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-13, -3);
        ctx.quadraticCurveTo(0, 1, 13, -3);
        ctx.moveTo(-13, 6);
        ctx.quadraticCurveTo(0, 10, 13, 6);
        ctx.stroke();
        // Crisp flame hazard emblem dot
        ctx.fillStyle = '#ffd147';
        ctx.beginPath();
        ctx.arc(0, 1, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Fuse spark if lit!
        if (pulsing) {
            this.drawGlintStar(ctx, 2, -20, 11, '#ffffff', '#ff6d1f');
            // Blast radius preview ring!
            ctx.strokeStyle = 'rgba(255, 110, 32, 0.55)';
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.arc(0, 0, 118, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }
    drawPickup(ctx, p, time) {
        const bob = Math.sin(time * 5 + p.bobPhase) * 3.5;
        const blink = p.life < 2.2 && Math.floor(time * 12) % 2 === 0;
        if (blink)
            return;
        ctx.save();
        ctx.translate(p.x, p.y);
        // Shadow
        ctx.fillStyle = 'rgba(18, 10, 6, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 8, p.kind === 'berry' ? 7 : 13, p.kind === 'berry' ? 4 : 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(0, bob);
        if (p.kind === 'berry') {
            // Gleaming gold Berry coin!
            ctx.fillStyle = '#ffd54a';
            ctx.strokeStyle = '#291a0a';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff9d6';
            ctx.beginPath();
            ctx.arc(-1.8, -1.8, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        else if (p.kind === 'meat') {
            // Iconic anime Pirate Meat on the Bone! (+HP)
            ctx.save();
            ctx.rotate(-0.35);
            // Warm healing glow
            ctx.fillStyle = 'rgba(134, 255, 152, 0.32)';
            ctx.beginPath();
            ctx.arc(0, 0, 18, 0, Math.PI * 2);
            ctx.fill();
            // White bone ends
            ctx.fillStyle = '#fff7e6';
            ctx.strokeStyle = '#1b110c';
            ctx.lineWidth = 2;
            ctx.fillRect(-16, -3, 32, 6);
            ctx.strokeRect(-16, -3, 32, 6);
            ctx.beginPath();
            ctx.arc(-16, -3, 3.6, 0, Math.PI * 2);
            ctx.arc(-16, 3, 3.6, 0, Math.PI * 2);
            ctx.arc(16, -3, 3.6, 0, Math.PI * 2);
            ctx.arc(16, 3, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Roast shank meat
            ctx.fillStyle = '#b54524';
            ctx.beginPath();
            ctx.ellipse(0, 0, 11.5, 8.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#e07a47';
            ctx.beginPath();
            ctx.ellipse(-2.5, -2.5, 5, 2.6, -0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        else if (p.kind === 'fruit' && p.fruitId) {
            // Glowing rare Devil Fruit pickup orb!
            const fc = FRUITS[p.fruitId];
            const glowR = 24 + Math.sin(time * 7) * 3;
            const g = ctx.createRadialGradient(0, -2, 2, 0, -2, glowR);
            g.addColorStop(0, fc.glow);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, -2, glowR, 0, Math.PI * 2);
            ctx.fill();
            // Swirled fruit sphere
            ctx.fillStyle = fc.primary;
            ctx.strokeStyle = '#1b1116';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, -2, 12.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Classic Devil Fruit swirl glyph
            ctx.strokeStyle = fc.secondary;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -2, 6.5, 0.2, Math.PI * 1.75);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(-1, -2, 3, 0, Math.PI * 1.5);
            ctx.stroke();
            // Curly stem
            ctx.strokeStyle = '#3b8c47';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(0, -14);
            ctx.quadraticCurveTo(6, -21, 10, -17);
            ctx.stroke();
            // Crisp floating fruit label pill
            ctx.font = '800 10px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#1b120d';
            ctx.fillText(fc.name.toUpperCase(), 0, -24.5);
            ctx.strokeStyle = '#1b120d';
            ctx.lineWidth = 3;
            ctx.strokeText(fc.name.toUpperCase(), 0, -25);
            ctx.fillStyle = fc.secondary;
            ctx.fillText(fc.name.toUpperCase(), 0, -25);
        }
        ctx.restore();
    }
    drawSlashArc(ctx, arc) {
        const t = 1 - arc.life / arc.maxLife;
        const alpha = Math.pow(1 - t, 0.7);
        const start = arc.angle - (arc.spread / 2) * arc.swingDir;
        const end = arc.angle + (arc.spread / 2) * arc.swingDir;
        const ccw = arc.swingDir < 0;
        ctx.save();
        ctx.translate(arc.x, arc.y - 4);
        ctx.globalAlpha = alpha;
        // Outer dynamic dark anime ink edge
        ctx.strokeStyle = arc.isEnemy ? 'rgba(80, 8, 16, 0.85)' : 'rgba(20, 12, 18, 0.72)';
        ctx.lineWidth = (arc.heavy ? 24 : 15) * (1 - t * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * (0.94 + t * 0.14), start, end, ccw);
        ctx.stroke();
        // Mid colored trail
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = (arc.heavy ? 18 : 11) * (1 - t * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * (0.96 + t * 0.14), start, end, ccw);
        ctx.stroke();
        // Bright gleaming razor edge
        ctx.strokeStyle = arc.coreColor;
        ctx.lineWidth = (arc.heavy ? 8 : 4.5) * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(0, 0, arc.radius * (1.01 + t * 0.14), start, end, ccw);
        ctx.stroke();
        ctx.restore();
    }
    drawProjectile(ctx, proj, time) {
        ctx.save();
        if (proj.kind === 'weapon' || proj.kind === 'element') {
            drawNewProjectile(ctx, proj);
            ctx.restore();
            return;
        }
        if (proj.kind === 'fireball') {
            // MERA-MERA: Roaring Fire Fist (Hiken) spiraling pillar head!
            ctx.translate(proj.x, proj.y - 6);
            ctx.rotate(proj.angle);
            const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, proj.radius * 1.9);
            glow.addColorStop(0, 'rgba(255, 240, 138, 0.92)');
            glow.addColorStop(0.45, 'rgba(255, 86, 20, 0.78)');
            glow.addColorStop(1, 'rgba(255, 42, 0, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, proj.radius * 1.9, 0, Math.PI * 2);
            ctx.fill();
            // Trailing blazing comet tail
            ctx.fillStyle = '#ff4810';
            ctx.beginPath();
            ctx.moveTo(proj.radius * 1.15, 0);
            ctx.quadraticCurveTo(0, -proj.radius * 1.15, -proj.radius * 2.5, Math.sin(time * 28) * 8);
            ctx.quadraticCurveTo(0, proj.radius * 1.15, proj.radius * 1.15, 0);
            ctx.fill();
            // White-hot core fist
            ctx.fillStyle = '#fff1a6';
            ctx.beginPath();
            ctx.ellipse(4, 0, proj.radius * 0.85, proj.radius * 0.65, 0, 0, Math.PI * 2);
            ctx.fill();
            // Swirling flame rings
            ctx.strokeStyle = '#ffcb3d';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(-proj.radius * 0.6, 0, proj.radius * 0.72, -1.2, 1.2);
            ctx.stroke();
            ctx.restore();
            return;
        }
        if (proj.kind === 'quakewave') {
            // GURA-GURA: Expanding crystalline seismic air-wall shockwave!
            ctx.translate(proj.x, proj.y - 6);
            ctx.rotate(proj.angle);
            const w = proj.width || 95;
            ctx.strokeStyle = 'rgba(24, 46, 78, 0.55)';
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(-40, 0, w * 0.75, -0.78, 0.78);
            ctx.stroke();
            ctx.strokeStyle = '#8ad1ff';
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.arc(-38, 0, w * 0.75, -0.78, 0.78);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(-34, 0, w * 0.75, -0.72, 0.72);
            ctx.stroke();
            ctx.restore();
            return;
        }
        // Flintlock bullet / cannonball trail
        if (proj.trail.length > 1) {
            ctx.strokeStyle = proj.deflected ? 'rgba(255, 224, 82, 0.75)' : 'rgba(255, 92, 66, 0.52)';
            ctx.lineWidth = proj.radius * 1.3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(proj.trail[0].x, proj.trail[0].y - 6);
            for (let i = 1; i < proj.trail.length; i++) {
                ctx.lineTo(proj.trail[i].x, proj.trail[i].y - 6);
            }
            ctx.lineTo(proj.x, proj.y - 6);
            ctx.stroke();
        }
        ctx.fillStyle = proj.deflected ? '#fff394' : proj.color;
        ctx.strokeStyle = '#1b1114';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y - 6, proj.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bright glint
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(proj.x - 1.5, proj.y - 7.5, proj.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawShockwave(ctx, sw) {
        const t = 1 - sw.life / sw.maxLife;
        const alpha = Math.pow(1 - t, 0.85);
        const r = sw.radius + (sw.maxRadius - sw.radius) * (1 - Math.pow(1 - t, 2.4));
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.globalAlpha = alpha;
        if (sw.fillAlpha) {
            ctx.fillStyle = sw.color;
            ctx.globalAlpha = alpha * sw.fillAlpha;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = alpha;
        }
        if (sw.isHaki) {
            // Iconic Conqueror's Haki double black-and-crimson ring
            ctx.strokeStyle = '#12050a';
            ctx.lineWidth = sw.strokeWidth * 1.9 * (1 - t * 0.55);
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.strokeWidth * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    drawSkyBeam(ctx, beam) {
        const t = 1 - beam.life / beam.maxLife;
        const alpha = Math.pow(1 - t, 0.7);
        const w = beam.width * (1 - t * 0.55);
        ctx.save();
        ctx.globalAlpha = alpha;
        // Outer electric aura column from the heavens!
        const g = ctx.createLinearGradient(beam.x - w, 0, beam.x + w, 0);
        g.addColorStop(0, 'rgba(0, 216, 255, 0)');
        g.addColorStop(0.3, beam.color);
        g.addColorStop(0.5, '#ffffff');
        g.addColorStop(0.7, beam.color);
        g.addColorStop(1, 'rgba(0, 216, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(beam.x - w, beam.y - 720, w * 2, 725);
        // Impact crown disc on the deck
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(beam.x, beam.y, w * 0.9, w * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawLightning(ctx, bolt) {
        const alpha = Math.max(0, bolt.life / bolt.maxLife);
        if (bolt.points.length < 2)
            return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const strokePoly = (pts) => {
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++)
                ctx.lineTo(pts[i].x, pts[i].y);
            ctx.stroke();
        };
        // Thick outer glow/ink bolt
        ctx.strokeStyle = bolt.color;
        ctx.lineWidth = bolt.width * 2.1;
        strokePoly(bolt.points);
        // Inner bright core
        ctx.strokeStyle = bolt.coreColor;
        ctx.lineWidth = bolt.width * 0.85;
        strokePoly(bolt.points);
        // Secondary branching forks
        for (const br of bolt.branches) {
            if (br.length < 2)
                continue;
            ctx.strokeStyle = bolt.color;
            ctx.lineWidth = bolt.width * 1.1;
            strokePoly(br);
            ctx.strokeStyle = bolt.coreColor;
            ctx.lineWidth = bolt.width * 0.45;
            strokePoly(br);
        }
        ctx.restore();
    }
    drawGlassCrack(ctx, crack) {
        const t = 1 - crack.life / crack.maxLife;
        const appear = Math.min(1, t * 7);
        const fade = Math.min(1, (crack.life / crack.maxLife) * 2.2);
        ctx.save();
        ctx.translate(crack.x, crack.y - 10);
        ctx.scale(crack.scale * (0.92 + appear * 0.12), crack.scale * (0.92 + appear * 0.12));
        ctx.globalAlpha = fade;
        // Subtle frosted opal air-bubble dome at punch core
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 95);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
        g.addColorStop(0.35, 'rgba(170, 224, 255, 0.28)');
        g.addColorStop(1, 'rgba(170, 224, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 95, 0, Math.PI * 2);
        ctx.fill();
        // Jagged fracture rays with crisp dark-blue/white bevel (iconic Gura-Gura air shatter!)
        const drawAllRays = (color, width, offset) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.lineJoin = 'miter';
            for (const ray of crack.rays) {
                ctx.beginPath();
                ctx.moveTo(offset, offset);
                for (const k of ray.kinks) {
                    ctx.lineTo(k.x * appear + offset, k.y * appear + offset);
                }
                ctx.stroke();
            }
            // Concentric web fracture rings
            for (const rr of crack.rings) {
                const rad = rr * appear;
                ctx.beginPath();
                for (let i = 0; i <= crack.rays.length; i++) {
                    const ray = crack.rays[i % crack.rays.length];
                    const px = Math.cos(ray.angle) * rad + offset;
                    const py = Math.sin(ray.angle) * rad + offset;
                    if (i === 0)
                        ctx.moveTo(px, py);
                    else
                        ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
        };
        drawAllRays('rgba(16, 36, 62, 0.85)', 5.5, 1.5);
        drawAllRays('rgba(130, 212, 255, 0.95)', 3.6, 0);
        drawAllRays('#ffffff', 1.8, -0.5);
        ctx.restore();
    }
    drawParticles(ctx, particles) {
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const t = 1 - p.life / p.maxLife;
            const size = p.size + (p.endSize - p.size) * t;
            if (size <= 0.2)
                continue;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha * (1 - t * 0.9));
            ctx.translate(p.x, p.y - (p.z || 0));
            if (p.shape === 'circle' || p.shape === 'smoke') {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(0, 0, size, 0, Math.PI * 2);
                ctx.fill();
                if (p.outline) {
                    ctx.strokeStyle = 'rgba(20, 12, 10, 0.55)';
                    ctx.lineWidth = 1.4;
                    ctx.stroke();
                }
            }
            else if (p.shape === 'spark') {
                ctx.rotate(p.angle);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.moveTo(size * 2.2, 0);
                ctx.lineTo(0, -size * 0.45);
                ctx.lineTo(-size * 1.8, 0);
                ctx.lineTo(0, size * 0.45);
                ctx.closePath();
                ctx.fill();
            }
            else if (p.shape === 'splinter' || p.shape === 'shard') {
                ctx.rotate(p.angle);
                ctx.fillStyle = p.color;
                ctx.strokeStyle = 'rgba(22, 14, 10, 0.65)';
                ctx.lineWidth = 1.2;
                ctx.fillRect(-size, -size * 0.45, size * 2, size * 0.9);
                if (p.outline)
                    ctx.strokeRect(-size, -size * 0.45, size * 2, size * 0.9);
            }
            else if (p.shape === 'ring') {
                ctx.strokeStyle = p.color;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(0, 0, size, 0, Math.PI * 2);
                ctx.stroke();
            }
            else if (p.shape === 'star') {
                ctx.rotate(p.angle);
                this.drawGlintStar(ctx, 0, 0, size, '#ffffff', p.color);
            }
            ctx.restore();
        }
    }
    drawLanternGlows(ctx, time, moodIndex) {
        const intensity = moodIndex === 0 ? 0.24 : 0.48;
        for (let i = 0; i < LANTERNS.length; i++) {
            const l = LANTERNS[i];
            const flick = 1 + Math.sin(time * 5.2 + i * 2.1) * 0.08;
            // Glowing amber orb
            const g = ctx.createRadialGradient(l.x, l.y - 2, 1, l.x, l.y - 2, 26 * flick);
            g.addColorStop(0, `rgba(255, 224, 128, ${intensity * 1.4})`);
            g.addColorStop(1, 'rgba(255, 162, 48, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(l.x, l.y - 2, 26 * flick, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffe58f';
            ctx.beginPath();
            ctx.arc(l.x, l.y - 2, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    drawPalmTrees(ctx, time) {
        for (const palm of PALM_TREES) {
            const sway = Math.sin(time * 1.55 + palm.seed) * 0.08;
            ctx.save();
            ctx.translate(palm.x, palm.y);
            ctx.scale(palm.scale, palm.scale);
            // Soft cast shadow on sandstone
            ctx.fillStyle = 'rgba(18, 28, 22, 0.2)';
            ctx.beginPath();
            ctx.arc(12, 14, 42, 0, Math.PI * 2);
            ctx.fill();
            // Trunk stump dot
            ctx.fillStyle = '#735030';
            ctx.strokeStyle = '#1f150c';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // 6 lush cel-shaded swaying emerald palm fronds
            ctx.rotate(sway + palm.seed * 0.3);
            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.rotate((i / 6) * Math.PI * 2 + Math.sin(time * 2 + i) * 0.04);
                ctx.fillStyle = i % 2 === 0 ? '#2f9e44' : '#3fb553';
                ctx.strokeStyle = '#153b1e';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(22, -13, 46, -2);
                ctx.quadraticCurveTo(22, 13, 0, 0);
                ctx.fill();
                ctx.stroke();
                // Sunlit center frond vein
                ctx.strokeStyle = '#7be06c';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(4, 0);
                ctx.lineTo(38, -1);
                ctx.stroke();
                ctx.restore();
            }
            // Cluster of 3 coconuts
            ctx.fillStyle = '#5c381c';
            ctx.beginPath();
            ctx.arc(-4, 2, 4, 0, Math.PI * 2);
            ctx.arc(4, 3, 4, 0, Math.PI * 2);
            ctx.arc(0, -4, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    drawPiratePennant(ctx, time) {
        // Fluttering crimson captain flag on the East Forecastle corner post
        const fx = 648;
        const fy = -140;
        const wave1 = Math.sin(time * 5.2) * 7;
        const wave2 = Math.sin(time * 5.2 - 1.4) * 11;
        ctx.save();
        ctx.translate(fx, fy - 4);
        ctx.fillStyle = '#c92a2a';
        ctx.strokeStyle = '#1d1010';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(24, -12 + wave1, 48, -6 + wave2);
        ctx.lineTo(38, 0 + wave2 * 0.85);
        ctx.lineTo(48, 8 + wave2);
        ctx.quadraticCurveTo(24, 10 + wave1, 0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Mini gold stripe
        ctx.fillStyle = '#ffd147';
        ctx.beginPath();
        ctx.arc(14, -1 + wave1 * 0.4, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    drawDockedRowboat(ctx, time) {
        const bx = -245;
        const by = 290 + Math.sin(time * 2.1) * 4;
        const tilt = Math.sin(time * 1.65) * 0.06;
        ctx.save();
        // Mooring rope tied to South Boarding Jetty
        ctx.strokeStyle = 'rgba(214, 182, 122, 0.75)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-152, 266);
        ctx.quadraticCurveTo(-195, 286 + Math.sin(time * 2) * 3, bx + 32, by - 4);
        ctx.stroke();
        ctx.translate(bx, by);
        ctx.rotate(tilt - 0.14);
        // Water ripple halo
        ctx.strokeStyle = 'rgba(224, 252, 255, 0.36)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 4, 48 + Math.sin(time * 2.2) * 3, 21, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Shadow
        ctx.fillStyle = 'rgba(6, 36, 54, 0.35)';
        ctx.beginPath();
        ctx.ellipse(2, 8, 40, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wooden rowboat hull
        ctx.fillStyle = '#8d552b';
        ctx.strokeStyle = '#1d120b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(40, 0);
        ctx.quadraticCurveTo(18, -18, -32, -12);
        ctx.lineTo(-36, 0);
        ctx.lineTo(-32, 12);
        ctx.quadraticCurveTo(18, 18, 40, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Interior darker planking & wooden bench seats
        ctx.fillStyle = '#5c361a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ba824c';
        ctx.fillRect(-16, -9, 6, 18);
        ctx.fillRect(6, -10, 6, 20);
        ctx.restore();
    }
    drawBowsprit(ctx) {
        // Classic pirate galleon bowsprit projecting boldly off the East Forecastle into the sunlit sea
        ctx.save();
        ctx.translate(672, 0);
        ctx.fillStyle = 'rgba(5, 36, 56, 0.3)';
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(105, 19);
        ctx.lineTo(105, 25);
        ctx.lineTo(0, 30);
        ctx.closePath();
        ctx.fill();
        // Rigging cables
        ctx.strokeStyle = 'rgba(52, 34, 18, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -56);
        ctx.lineTo(94, 0);
        ctx.moveTo(0, 56);
        ctx.lineTo(94, 0);
        ctx.stroke();
        // Tapered timber spar
        ctx.fillStyle = '#7c4c27';
        ctx.strokeStyle = '#1b110b';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-4, -10);
        ctx.lineTo(108, -3.5);
        ctx.lineTo(108, 3.5);
        ctx.lineTo(-4, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold collar bands
        ctx.fillStyle = '#e5b84b';
        ctx.fillRect(36, -7.5, 5, 15);
        ctx.fillRect(76, -5.2, 4, 10.4);
        ctx.restore();
    }
    drawOffscreenIndicators(ctx, width, height, state) {
        const padX = 34;
        const padY = 66;
        const drawArrow = (wx, wy, color, size, label) => {
            const sx = (wx - state.cameraX) * state.cameraZoom + width / 2;
            const sy = (wy - state.cameraY) * state.cameraZoom + height / 2;
            if (sx >= 12 && sx <= width - 12 && sy >= 12 && sy <= height - 12)
                return;
            const cx = width / 2;
            const cy = height / 2;
            const dx = sx - cx;
            const dy = sy - cy;
            const ang = Math.atan2(dy, dx);
            const maxX = cx - padX;
            const maxY = cy - padY;
            const t = Math.min(Math.abs(dx) > 0.001 ? maxX / Math.abs(dx) : Infinity, Math.abs(dy) > 0.001 ? maxY / Math.abs(dy) : Infinity);
            const px = cx + dx * t;
            const py = cy + dy * t;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang);
            ctx.fillStyle = color;
            ctx.strokeStyle = '#180d09';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(size, 0);
            ctx.lineTo(-size * 0.75, -size * 0.68);
            ctx.lineTo(-size * 0.35, 0);
            ctx.lineTo(-size * 0.75, size * 0.68);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            if (label) {
                ctx.save();
                ctx.font = '900 9px Outfit, sans-serif';
                ctx.textAlign = 'center';
                ctx.strokeStyle = '#180d09';
                ctx.lineWidth = 3;
                ctx.strokeText(label, px, py + size + 9);
                ctx.fillStyle = color;
                ctx.fillText(label, px, py + size + 9);
                ctx.restore();
            }
        };
        for (const e of state.enemies) {
            if (e.hp <= 0 || e.overboard)
                continue;
            if (e.kind === 'boss') {
                drawArrow(e.x, e.y, '#ffbe3d', 12, 'BOSS');
            }
            else {
                drawArrow(e.x, e.y, '#ff4757', 8.5);
            }
        }
        for (const pk of state.pickups) {
            if (pk.kind === 'fruit' && pk.fruitId) {
                drawArrow(pk.x, pk.y, FRUITS[pk.fruitId].secondary, 9.5, 'FRUIT');
            }
        }
    }
    drawSeagulls(ctx, gulls) {
        for (const g of gulls) {
            const flap = Math.sin(g.wingPhase) * 6;
            const ang = Math.atan2(g.vy, g.vx);
            // Soft far-below shadow
            ctx.save();
            ctx.translate(g.x + 28, g.y + 42);
            ctx.rotate(ang);
            ctx.scale(g.scale, g.scale);
            ctx.strokeStyle = 'rgba(10, 28, 42, 0.14)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-4, -12);
            ctx.quadraticCurveTo(4, -4 + flap * 0.3, 2, 0);
            ctx.quadraticCurveTo(4, 4 - flap * 0.3, -4, 12);
            ctx.stroke();
            ctx.restore();
            // Bright sunlit white gull soaring overhead
            ctx.save();
            ctx.translate(g.x, g.y);
            ctx.rotate(ang);
            ctx.scale(g.scale, g.scale);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
            ctx.lineWidth = 2.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-3 - flap * 0.25, -13);
            ctx.quadraticCurveTo(4, -5, 2, 0);
            ctx.quadraticCurveTo(4, 5, -3 - flap * 0.25, 13);
            ctx.stroke();
            ctx.restore();
        }
    }
    drawFloatingTexts(ctx, texts) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const ft of texts) {
            const t = 1 - ft.life / ft.maxLife;
            const pop = t < 0.14 ? 0.7 + (t / 0.14) * 0.48 : t < 0.26 ? 1.18 - ((t - 0.14) / 0.12) * 0.18 : 1;
            const alpha = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
            ctx.save();
            ctx.translate(ft.x, ft.y);
            ctx.scale(ft.scale * pop, ft.scale * pop);
            ctx.globalAlpha = alpha;
            ctx.font = ft.bold ? '900 20px Outfit, sans-serif' : '800 15px Outfit, sans-serif';
            ctx.lineWidth = ft.bold ? 5 : 4;
            ctx.strokeStyle = '#180e0a';
            ctx.lineJoin = 'round';
            ctx.strokeText(ft.text, 0, 0);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, 0, 0);
            if (ft.subText) {
                ctx.font = '800 11px JetBrains Mono, monospace';
                ctx.lineWidth = 3.2;
                ctx.strokeText(ft.subText, 0, 16);
                ctx.fillStyle = '#ffe994';
                ctx.fillText(ft.subText, 0, 16);
            }
            ctx.restore();
        }
        ctx.restore();
    }
}
