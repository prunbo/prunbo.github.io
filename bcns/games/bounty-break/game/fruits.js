const make = (id, name, family, skillName, awakenedName, primary, secondary, tag, rarity = 1, power) => ({
    id, name, family, skillName, awakenedName, primary, secondary, tag, rarity, power,
    title: FRUIT_FAMILIES[family], glow: `${primary}a8`, coatTrim: primary, hatBand: primary,
});
export const FRUIT_FAMILIES = {
    logia: 'Logia', paramecia: 'Paramecia', zoan: 'Zoan', mythical: 'Zoan Mítica',
};
const power = (mode, damage, range, radius, trait, extras = {}) => ({ mode, damage, range, radius, trait, ...extras });
export const FRUITS = {
    mera: make('mera', 'Flame', 'logia', 'Hiken', 'Dai Enkai: Entei', '#ff652c', '#ffd475', 'Um punho de fogo perfurante; o Despertar forma um sol de chamas.'),
    sand: make('sand', 'Sand', 'logia', 'Sables', 'Desert Spada', '#db9f50', '#ffdfa5', 'Uma serpente de areia persegue e drena alvos; termina em dunas movediças.', 1.2, power('zone', 31, 260, 105, 'slow', { duration: 4 })),
    light: make('light', 'Light', 'logia', 'Yata no Kagami', 'Yasakani no Magatama', '#ffcb4c', '#fff5c4', 'Reflete-se em zigue-zague entre alvos e dispara uma chuva de luz.', 1.5, power('lunge', 52, 350, 48, 'shock')),
    magma: make('magma', 'Magma', 'logia', 'Inugami Guren', 'Ryusei Kazan', '#df462f', '#ffb179', 'Cabeças de cão de magma saltam do chão antes de meteoros vulcânicos.', 1.5, power('zone', 45, 280, 88, 'burn', { duration: 4, guard: 27 })),
    ice: make('ice', 'Ice', 'logia', 'Partisan: Pheasant Beak', 'Ice Age', '#73d5f6', '#e6fbff', 'Um faisão de gelo perfura em linha e deixa um rastro congelante.', 1.2, power('shot', 43, 450, 29, 'freeze', { shots: 1 })),
    smoke: make('smoke', 'Smoke', 'logia', 'White Out', 'White Launcher', '#9ea6bc', '#e0edf5', 'Aprisiona o alvo mais próximo num tornado de fumaça e arremessa o grupo.', 1, power('ward', 27, 180, 100, 'slow', { duration: 3.3, speed: 1.24, shield: 0.25 })),
    darkness: make('darkness', 'Darkness', 'logia', 'Kurouzu', 'Black Hole: Liberation', '#9a74f0', '#dbc6ff', 'Um buraco negro gira e devora inimigos antes da implosão Liberation.', 1.55, power('burst', 46, 0, 170, 'pull', { guard: 42 })),
    goro: make('goro', 'Goro / Lightning', 'logia', 'El Thor', 'Raigo', '#00c9ea', '#c9f7ff', 'Colunas celestes e correntes de raios saltam entre alvos.', 1.45),
    snow: make('snow', 'Snow', 'logia', 'Kamakura', 'Yuki Rabi', '#9ba3ef', '#f0f4ff', 'Bonecos de neve orbitam, bloqueiam golpes e soltam nevascas.', 1.1, power('zone', 26, 0, 145, 'slow', { duration: 5.2 })),
    revive: make('revive', 'Revive', 'paramecia', 'Soul Parade', 'Soul Carnival', '#71b7a0', '#ddffbd', 'Almas saltitantes assombram inimigos; uma alma impede o primeiro nocaute.', 1.15, power('burst', 30, 300, 90, 'charm', { heal: 18 })),
    paw: make('paw', 'Paw', 'paramecia', 'Ursus Shock', 'Paw Repel', '#ee8eb1', '#ffe3f0', 'Comprime o ar numa pata lenta que implode com força devastadora.', 1.35, power('shot', 55, 310, 70, 'push', { splash: 130, guard: 20 })),
    dough: make('dough', 'Dough', 'paramecia', 'Buzz Cut Mochi', 'Mochi Tsuki', '#dfaa8e', '#fff2d3', 'Punhos gigantes de mochi esmagam alvos em sequência e grudam no chão.', 1.45, power('shot', 42, 340, 70, 'root', { shots: 3 })),
    chop: make('chop', 'Chop', 'paramecia', 'Chop Chop Festival', 'Chop Chop Cannon', '#df8053', '#ffdd9b', 'Partes do corpo viram lâminas orbitais enquanto o núcleo fica intangível.', 1.2, power('ward', 40, 0, 130, 'break', { duration: 3.8, shield: 0.62, guard: 24 })),
    bomb: make('bomb', 'Bomb', 'paramecia', 'Bomb Bomb Festival', 'Full Bomb', '#fa7945', '#ffc97b', 'Marca alvos com bombas cronometradas que detonam em cadeia.', 1.15, power('shot', 46, 310, 30, 'push', { splash: 105, guard: 32 })),
    barrier: make('barrier', 'Barrier', 'paramecia', 'Barrier Crash', 'Barrier Ball', '#43bb91', '#c5ffdf', 'Uma parede verde avança, rebate projéteis e esmaga quem estiver no caminho.', 1.15, power('ward', 34, 280, 130, 'push', { duration: 5.5, shield: 0.7 })),
    venom: make('venom', 'Venom', 'paramecia', 'Venom Demon: Jigoku', 'Hydra', '#b369dc', '#eec1ff', 'Uma hidra de veneno cospe em três direções e deixa um lago tóxico.', 1.35, power('zone', 31, 320, 115, 'poison', { duration: 4.7 })),
    string: make('string', 'String', 'paramecia', 'Overheat', 'Birdcage', '#d6a2ca', '#fff0f8', 'Um chicote de fio corta em espiral; a Birdcage fecha sobre todos.', 1.45, power('chain', 36, 350, 150, 'pull', { shots: 6 })),
    soul: make('soul', 'Soul', 'paramecia', 'Soul Pocus', 'Maser Cannon', '#e87db6', '#ffd8ee', 'Rouba o tempo de vida dos alvos e cria um Homie que ataca ao seu lado.', 1.55, power('burst', 38, 0, 250, 'lifesteal')),
    gravity: make('gravity', 'Gravity', 'paramecia', 'Gravito', 'Raging Tiger', '#9a89dc', '#ddd4ff', 'Chama um meteoro e abre um poço gravitacional que comprime sobreviventes.', 1.5, power('zone', 38, 360, 135, 'pull', { duration: 4.2, guard: 20 })),
    operation: make('operation', 'Operation', 'paramecia', 'ROOM: Shambles', 'Takt', '#6bd3c9', '#d7fff7', 'Abre uma ROOM, troca inimigos de posição e corta tudo dentro dela.', 1.4, power('lunge', 49, 300, 180, 'break', { blink: true, guard: 50 })),
    rubber: make('rubber', 'Gomu / Rubber', 'paramecia', 'Gomu Gomu no Bazooka', 'Gigant Pistol', '#f68a5b', '#ffe6af', 'Palmas elásticas lançam multidões; o Despertar ergue um punho gigante.', 1.1, power('form', 43, 170, 82, 'push', { duration: 7, reach: 1.5, speed: 1.13 })),
    gura: make('gura', 'Gura / Quake', 'paramecia', 'Kabutowari', 'Gekishin', '#71b8fb', '#e8f7ff', 'Racha o ar e o mar com ondas capazes de arremessar inimigos.', 1.55),
    flower: make('flower', 'Flower', 'paramecia', 'Veinte Fleur: Calendula', 'Cien Fleur: Big Tree', '#e890ac', '#ffe2cc', 'Mãos brotam dos alvos, aplaudem em sequência e formam uma árvore de braços.', 1.15, power('chain', 33, 320, 80, 'root', { shots: 5 })),
    love: make('love', 'Love', 'paramecia', 'Mero Mero Mellow', 'Slave Arrow', '#eb77a9', '#ffe2f2', 'Corações ondulam em cone e petrificam; o Despertar chove flechas do amor.', 1.15, power('shot', 32, 390, 45, 'charm', { shots: 3 })),
    wolf: make('wolf', 'Wolf', 'zoan', 'Geko: Senpuki', 'Roga: Pack Hunt', '#a78d7c', '#ead6c3', 'Transforma-se e gira como uma broca através de três alvos.', 1.05, power('form', 40, 210, 70, 'push', { duration: 7, speed: 1.24, force: 1.19 })),
    falcon: make('falcon', 'Falcon', 'zoan', 'Porzione', 'Falcon Dive', '#c9aa65', '#ffebb1', 'Voa em arco, corta no rasante e lança bombas de vento ao subir.', 1.15, power('form', 39, 280, 95, 'push', { duration: 6.2, speed: 1.2, flight: true })),
    bison: make('bison', 'Bison', 'zoan', 'Kokutei Cross', 'Fiddle Banff', '#b9825f', '#f5ce9c', 'Uma investida com chifres empurra inimigos e termina numa cabeçada.', 1.05, power('form', 48, 220, 92, 'break', { duration: 7, shield: 0.35, force: 1.19, guard: 51 })),
    giraffe: make('giraffe', 'Giraffe', 'zoan', 'Rankyaku: Ketsurai', 'Neck Rifle', '#e0a752', '#ffe0ae', 'O pescoço longo varre a arena como uma lâmina rotatória.', 1.1, power('form', 40, 250, 160, 'push', { duration: 8, reach: 1.39, force: 1.12 })),
    leopard: make('leopard', 'Leopard', 'zoan', 'Shigan: Madara', 'Rokuogan', '#f1ae53', '#ffe9ac', 'Seis golpes Shigan avançam em linha e terminam numa onda Rokuogan.', 1.3, power('form', 44, 260, 75, 'shock', { duration: 7, speed: 1.18, haste: 0.74, force: 1.16 })),
    human: make('human', 'Human', 'zoan', 'Rejuvenate', 'Brain Point', '#d3b588', '#fff1d4', 'Purifica o capitão e cria uma aura de cura que afasta a escuridão.', 1, power('form', 24, 0, 145, 'push', { duration: 8.4, heal: 20, force: 1.16, shield: 0.2 })),
    allosaurus: make('allosaurus', 'Allosaurus', 'zoan', 'Ancient Bite', 'Tail Rampage', '#81a06b', '#ddedac', 'Uma mandíbula ancestral agarra o maior alvo antes da cauda giratória.', 1.4, power('form', 53, 220, 150, 'charm', { duration: 7.8, speed: 0.89, force: 1.32, shield: 0.29 })),
    buddha: make('buddha', 'Buddha', 'mythical', 'Impact: Golden Palm', 'Sengoku Shockwave', '#f1be4f', '#fff1a0', 'Uma palma dourada colossal desce do céu e espalha ondas sagradas.', 1.65, power('form', 55, 290, 180, 'push', { duration: 8.5, speed: 0.81, reach: 1.48, shield: 0.42 })),
    phoenix: make('phoenix', 'Phoenix', 'mythical', 'Blue Bird', 'Tensei no Soen', '#54cfe8', '#e8ffb9', 'Voa como uma fênix de fogo azul, cura e deixa penas que renascem em explosões.', 1.65, power('form', 43, 330, 120, 'burn', { duration: 7.4, speed: 1.16, flight: true, heal: 18, regen: 1.5 })),
    kitsune: make('kitsune', 'Yamato Kitsune', 'mythical', 'Kagura: Fox Mirage', 'Nine-Tail Storm', '#94a3f5', '#eeeaff', 'Três raposas-espectro saltam entre alvos e congelam em nove caudas.', 1.6, power('form', 40, 340, 100, 'freeze', { duration: 8.2, speed: 1.29, haste: 0.84, shield: 0.12 })),
    dragon: make('dragon', 'Dragon', 'mythical', 'Blast Breath', 'Tatsumaki Kaifu', '#e36759', '#ffca78', 'Um dragão serpenteia e sopra fogo contínuo antes de cortar com tornados.', 1.75, power('form', 56, 360, 150, 'burn', { duration: 7.3, flight: true, force: 1.22, reach: 1.16 })),
    forest: make('forest', 'Forest', 'mythical', 'Woods Monster', 'Forest Guardian', '#6ca967', '#d7ee96', 'Raízes perseguem em linha e florescem numa árvore que prende e cura.', 1.6, power('form', 34, 340, 145, 'root', { duration: 8.2, shield: 0.24, regen: 2.1, field: true })),
};
export const FRUIT_ORDER = Object.keys(FRUITS);
export function isFruitId(value) {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FRUITS, value);
}
