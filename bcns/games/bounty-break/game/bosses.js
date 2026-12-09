export const BOSSES = {
    ironjaw: {
        id: 'ironjaw', name: 'CAPT. IRONJAW VANCE', title: 'A muralha de ferro', color: '#ef9c69', secondary: '#ffe1a1', hp: 1.05, speed: 0.9, guard: 1.15,
        moves: [
            { name: 'Mandíbula de Ferro', kind: 'charge', telegraph: 0.62 },
            { name: 'Ruptura do Convés', kind: 'slam', telegraph: 0.78 },
            { name: 'Salva de Canhões', kind: 'fan', telegraph: 0.72 },
        ],
    },
    redwake: {
        id: 'redwake', name: 'COMMODORE REDWAKE', title: 'Mestre da artilharia', color: '#ee6464', secondary: '#ffd0b3', hp: 0.94, speed: 1.12, guard: 0.88,
        moves: [
            { name: 'Tiro em Três Tempos', kind: 'volley', telegraph: 0.66 },
            { name: 'Broadside Rubra', kind: 'fan', telegraph: 0.75 },
            { name: 'Investida do Comodoro', kind: 'charge', telegraph: 0.5 },
        ],
    },
    kraken: {
        id: 'kraken', name: 'WARLORD KRAKEN MORG', title: 'O rei das profundezas', color: '#b777d8', secondary: '#a8f1e1', hp: 1.22, speed: 0.83, guard: 1.25,
        moves: [
            { name: 'Oito Tentáculos', kind: 'tentacles', telegraph: 0.9 },
            { name: 'Redemoinho Abissal', kind: 'slam', telegraph: 0.86 },
            { name: 'Tinta do Kraken', kind: 'fan', telegraph: 0.72 },
        ],
    },
    gale: {
        id: 'gale', name: 'VICE ADMIRAL GALE', title: 'A tempestade que caminha', color: '#7dc7f2', secondary: '#eefaff', hp: 1.04, speed: 1.28, guard: 0.95,
        moves: [
            { name: 'Queda Celeste', kind: 'skyfall', telegraph: 0.72 },
            { name: 'Lâminas do Vendaval', kind: 'volley', telegraph: 0.58 },
            { name: 'Corte do Horizonte', kind: 'charge', telegraph: 0.5 },
        ],
    },
    dargon: {
        id: 'dargon', name: 'BLACKSAIL DARGON', title: 'Capitão das miragens', color: '#b591ee', secondary: '#f0dcff', hp: 1.13, speed: 1.18, guard: 1.0,
        moves: [
            { name: 'Tripulação Fantasma', kind: 'clones', telegraph: 0.78 },
            { name: 'Passos no Vazio', kind: 'skyfall', telegraph: 0.6 },
            { name: 'Lamento da Vela Negra', kind: 'volley', telegraph: 0.65 },
        ],
    },
    sunscar: {
        id: 'sunscar', name: 'ADMIRAL SUNSCAR', title: 'Julgamento solar', color: '#ffb954', secondary: '#fff4b0', hp: 1.35, speed: 1.05, guard: 1.18,
        moves: [
            { name: 'Lança do Meio-Dia', kind: 'solar', telegraph: 0.95 },
            { name: 'Chuva de Coroas', kind: 'tentacles', telegraph: 0.84 },
            { name: 'Supernova Imperial', kind: 'slam', telegraph: 0.82 },
        ],
    },
};
export const BOSS_ORDER = Object.keys(BOSSES);
export const bossForWave = (wave) => BOSSES[BOSS_ORDER[(Math.max(3, Math.floor(wave / 3) * 3) / 3 - 1) % BOSS_ORDER.length]];
