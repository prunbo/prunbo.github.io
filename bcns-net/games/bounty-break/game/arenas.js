import { DECK_RECTS, getWalkableBounds } from './constants.js';
const rect = (x, y, w, h, kind = 'main') => ({ x, y, w, h, kind, material: 'stone' });
const palette = (deep, mid, shallow, floor, shade, trim, accent, wall) => ({ deep, mid, shallow, floor, shade, trim, accent, wall });
function arena(id, name, subtitle, faction, weather, colors, rects, scenery, reefs = []) {
    return {
        id, name, subtitle, faction, rects, scenery, palette: colors, weather, reefs, aquatic: weather === 'water', routes: new Map(),
        bounds: {
            minX: Math.min(...rects.map((r) => r.x)), minY: Math.min(...rects.map((r) => r.y)),
            maxX: Math.max(...rects.map((r) => r.x + r.w)), maxY: Math.max(...rects.map((r) => r.y + r.h)),
        },
    };
}
export const ARENAS = {
    forest: arena('forest', 'Floresta', 'Clareira dos Cors\u00e1rios', 'pirate', 'leaves', palette('#102623', '#30534a', '#609060', '#839964', '#536b4c', '#39513d', '#d4cf82', '#293937'), [rect(-330, -205, 660, 410), rect(-550, -270, 350, 255), rect(199, 12, 347, 258), rect(-120, 110, 252, 198)], [['tree', -286, -136, 1.25], ['tree', 283, -161, 1.2], ['tree', 258, 148, 1.15], ['tree', -196, 170], ['tree', -478, -200, 1.22], ['tree', -398, -236], ['tree', 440, 190, 1.1], ['stone', 118, -168], ['tree', -135, -187]]),
    sky: arena('sky', 'Ilha Voadora', 'Arquip\u00e9lago das Nuvens', 'pirate', 'cloud', palette('#2a5580', '#83acc8', '#dcecf3', '#c4d5c7', '#8caaa3', '#709596', '#ffd885', '#6f8395'), [rect(-290, -188, 580, 376), rect(-495, -74, 286, 148, 'bridge'), rect(209, -74, 286, 148, 'bridge'), rect(-630, -150, 218, 300), rect(412, -150, 218, 300), rect(-106, -270, 212, 166, 'lookout')], [['crystal', -248, -123], ['pillar', 224, -145], ['pillar', -92, -216], ['crystal', 246, 124, 1.2], ['crystal', -564, 71, 1.2], ['pillar', 550, -100], ['pillar', 550, 100]]),
    loguetown: arena('loguetown', 'Cidade Loguetown', 'Distrito do Velho Porto', 'marine', 'mist', palette('#172736', '#3e5666', '#708487', '#b2a58d', '#817f78', '#665e59', '#f2ad6e', '#4a4750'), [rect(-375, -207, 750, 414), rect(-555, -120, 270, 250), rect(291, -120, 255, 250), rect(-140, -292, 280, 158)], [['villa', -298, -164, 1.25], ['villa', 269, -164, 1.15], ['villa', -308, 163], ['villa', 292, 166], ['gate', 0, -215, 1.15], ['villa', -469, -75, 1.1], ['villa', 462, -66, 1.16]]),
    desert: arena('desert', 'Deserto', 'Ru\u00ednas do Sol', 'pirate', 'dust', palette('#775046', '#bf8359', '#dfb17c', '#d9b576', '#ae8b5b', '#997447', '#ffe2a5', '#72513e'), [rect(-316, -214, 632, 428), rect(-542, 28, 330, 218), rect(216, -224, 342, 240), rect(-180, -295, 345, 155)], [['palm', -268, 139, 1.23], ['stone', -275, -144, 1.4], ['gate', 0, -194], ['pillar', 242, 128], ['pillar', -231, 58], ['palm', 478, -145, 1.26], ['palm', -455, 123], ['stone', 190, -170, 1.2]]),
    snow: arena('snow', 'Neve', 'Passagem do Norte', 'pirate', 'snow', palette('#254059', '#5b8096', '#99c6d5', '#c5dbe1', '#92b2c0', '#7396a8', '#f1fcff', '#516579'), [rect(-313, -182, 626, 364), rect(-534, -152, 303, 304), rect(230, -152, 303, 304), rect(-132, 104, 272, 185)], [['pine', -264, -101, 1.25], ['pine', 260, -105, 1.1], ['ice', 145, 130], ['ice', -178, 102, 1.2], ['pine', -459, 79], ['pine', 456, 69, 1.18], ['ice', 64, 235]]),
    coliseum: arena('coliseum', 'Coliseu', 'Arena dos Gladiadores', 'pirate', 'dust', palette('#39283a', '#835748', '#c39964', '#c8aa83', '#a38169', '#785847', '#ffd17c', '#55404a'), [rect(-350, -220, 700, 440), rect(-506, -105, 255, 210), rect(251, -105, 255, 210), rect(-138, -291, 276, 155), rect(-138, 136, 276, 155)], [['pillar', -288, -135, 1.35], ['pillar', -156, -168, 1.15], ['pillar', 158, -168, 1.15], ['pillar', 295, -135, 1.35], ['pillar', -286, 147, 1.3], ['pillar', 285, 147, 1.3], ['gate', 0, -219, 1.3], ['gate', 422, 21, 0.9]]),
    volcano: arena('volcano', 'Vulc\u00e3o', 'Cratera do Fogo Eterno', 'pirate', 'embers', palette('#351925', '#783624', '#dc6332', '#73524c', '#46363f', '#3b2d3a', '#ffbd6e', '#392531'), [rect(-329, -192, 658, 384), rect(-550, -80, 296, 178, 'bridge'), rect(238, -98, 322, 175, 'bridge'), rect(-135, -299, 270, 190), rect(-112, 105, 236, 184)], [['vent', -284, -129, 1.36], ['vent', 261, 140, 1.2], ['stone', 248, -124, 1.28], ['vent', -467, 28], ['stone', 497, 16], ['vent', -60, -232], ['vent', 60, 232]]),
    fountain: arena('fountain', 'Pra\u00e7a com Fonte', 'Jardins da Mar\u00e9', 'mixed', 'water', palette('#144b5b', '#307c82', '#69a99a', '#c4b791', '#9c9e8b', '#778578', '#a9ead5', '#4c6264'), [rect(-354, -208, 708, 416), rect(-523, -123, 255, 246), rect(268, -123, 255, 246), rect(-188, -280, 376, 157)], [['fountain', 0, 0, 1.22], ['tree', -280, -125, 0.82], ['tree', 278, -126, 0.82], ['tree', -275, 147, 0.76], ['tree', 274, 147, 0.76], ['pillar', -137, -204], ['pillar', 137, -204]], [{ name: 'Jardim Submerso', x: 0, y: 302, radius: 62 }]),
    marine: arena('marine', 'Base da Marinha', 'Fortaleza da Bandeira Azul', 'marine', 'mist', palette('#122c45', '#2c506c', '#658f9e', '#9eafbc', '#718697', '#455e73', '#e5eef4', '#34495b'), [rect(-352, -211, 704, 422), rect(-599, -113, 324, 226), rect(275, -113, 324, 226), rect(-169, -289, 338, 148)], [['tower', -278, -133, 1.26], ['tower', 278, -133, 1.26], ['gate', 0, -189, 1.2], ['tower', -476, 13, 1.1], ['tower', 476, 13, 1.1], ['pillar', -287, 150, 0.8], ['pillar', 287, 150, 0.8]]),
    prison: arena('prison', 'Pris\u00e3o', 'Calabou\u00e7o do Abismo', 'marine', 'mist', palette('#1a222d', '#353b51', '#797281', '#777481', '#545363', '#414356', '#e5a673', '#322f42'), [rect(-303, -192, 606, 384), rect(-553, -155, 338, 310), rect(216, -155, 337, 310), rect(-142, 117, 284, 168)], [['cell', -232, -117], ['cell', 230, -118], ['cell', -223, 134], ['cell', 226, 134], ['cell', -453, -91, 1.25], ['cell', 447, 85, 1.2], ['gate', 0, 204, 1.1]]),
    naval: arena('naval', 'Batalha Naval', 'Arquip\u00e9lago do Conv\u00e9s Partido', 'mixed', 'water', palette('#0a5e8c', '#1484b5', '#2ab3cf', '#c89358', '#805436', '#5d3c2e', '#ffd875', '#493a37'), DECK_RECTS, [], [{ name: 'Recife Esmeralda', x: -464, y: 255, radius: 63 }, { name: 'Atol Submerso', x: 464, y: 255, radius: 63 }]),
};
const MAP_ORDER = Object.keys(ARENAS);
export function shuffleArenas(previous, random = Math.random) {
    const deck = [...MAP_ORDER];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck[0] === previous)
        [deck[0], deck[1]] = [deck[1], deck[0]];
    return deck;
}
export const waveStartsArena = (wave) => (wave - 1) % 10 === 0;
const contains = (b, x, y) => x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY;
function getRoute(map, margin) {
    let route = map.routes.get(margin);
    if (!route) {
        const bounds = map.rects.map((r) => map.id === 'naval' && margin > 0 ? getWalkableBounds(r, margin) : ({
            minX: r.x + margin, maxX: r.x + r.w - margin, minY: r.y + margin, maxY: r.y + r.h - margin,
        }));
        const exits = bounds.map((a, i) => bounds.map((b, j) => {
            if (i === j)
                return null;
            const x1 = Math.max(a.minX, b.minX), y1 = Math.max(a.minY, b.minY);
            const x2 = Math.min(a.maxX, b.maxX), y2 = Math.min(a.maxY, b.maxY);
            return x2 >= x1 && y2 >= y1 ? { x: (x1 + x2) / 2, y: (y1 + y2) / 2 } : null;
        }));
        route = { bounds, exits };
        map.routes.set(margin, route);
    }
    return route;
}
export function onArena(map, x, y, margin = 0) {
    return getRoute(map, margin).bounds.some((b) => contains(b, x, y));
}
export function clampArena(map, x, y, margin) {
    const { bounds } = getRoute(map, margin);
    let distance = Infinity;
    let bestX = x, bestY = y;
    for (const b of bounds) {
        if (contains(b, x, y))
            return { x, y };
        const nx = Math.max(b.minX, Math.min(b.maxX, x));
        const ny = Math.max(b.minY, Math.min(b.maxY, y));
        const d = (nx - x) ** 2 + (ny - y) ** 2;
        if (d < distance) {
            distance = d;
            bestX = nx;
            bestY = ny;
        }
    }
    return { x: bestX, y: bestY };
}
export function nextArenaGoal(map, x, y, tx, ty, margin) {
    const { bounds, exits } = getRoute(map, margin);
    const target = clampArena(map, tx, ty, margin);
    const ends = bounds.map((b) => contains(b, target.x, target.y));
    const starts = bounds.map((b) => contains(b, x, y));
    if (starts.some((start, i) => start && ends[i]))
        return target;
    // Search overlapping platforms, returning the first portal instead of steering into a shoreline.
    const queue = [];
    const visited = [...starts];
    starts.forEach((start, index) => { if (start)
        queue.push({ index, portal: null }); });
    for (let i = 0; i < queue.length; i++) {
        const { index, portal } = queue[i];
        for (let j = 0; j < bounds.length; j++) {
            const exit = exits[index][j];
            if (!exit || visited[j])
                continue;
            if (ends[j])
                return portal ?? exit;
            visited[j] = true;
            queue.push({ index: j, portal: portal ?? exit });
        }
    }
    return target;
}
