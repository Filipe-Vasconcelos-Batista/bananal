/** Todas as constantes que definem as "leis da física" do Bananal. */
/**
 * Quantas vezes o mundo é mais largo e mais alto do que a ilha de sempre: 1, 2 ou 3. Vale para o processo inteiro, porque decide o
 * tamanho de tudo o que se reserva ao arrancar. O que é teto ou ritmo da ilha toda cresce com a área, e perto de cada bicho nada muda.
 */
export const SIZE = [1, 2, 3].includes(Number(process.env.MUNDO)) ? Number(process.env.MUNDO) : 1, AREA = SIZE * SIZE;
/** Num mundo maior: uma ilha do tamanho de sempre em cada quadrado, com mar entre elas, ou um só continente. */
export const ISLES = process.env.TERRA !== 'continente' && process.env.TERRA !== 'mar';
/** Um mundo que começa só com mar: o fundo tem altos e baixos, e nenhum chega à superfície. A terra que houver há de fazer-se depois. */
export const OPEN = process.env.TERRA === 'mar';
export const W = 2400 * SIZE;
export const H = 1500 * SIZE;
export const TILE = 20;
export const TW = W / TILE;
export const TH = H / TILE;
/** Células da grelha espacial usada para procurar vizinhos. */
export const CELL = 60;
export const GW = W / CELL;
export const GH = H / CELL;

export const DAY = 1200;
export const SEASON = DAY * 3;
export const YEAR = SEASON * 4;
export const SEASONS = ['primavera', 'verão', 'outono', 'inverno'] as const;

/** Abaixo desta elevação é água; abaixo de DEEP é mar fundo, sem algas. */
export const SEA = 0.36;
export const DEEP = 0.22;

export const MAX_CREATURES = 900 * AREA;
export const MAX_FOOD = 5000 * AREA;
export const MAX_TREES = 190 * AREA;
export const MIN_TREES = 50 * AREA;
export const START_TREES = 140 * AREA;

export const BANANA = 1;
export const ALGA = 2;
export const MEAT = 3;

/** Idades (em ticks) em que a banana amadurece e apodrece. */
export const RIPE_AT = 900;
export const ROT_AT = 2700;
export const ALGA_LIFE = 3000;
export const MEAT_LIFE = 1600;

export const BANANA_RATE = 0.013;
export const ALGA_RATE = 0.5;

export const MATURITY = 600;
export const BIRTH_COOLDOWN = 350;

/** Distância genética a partir da qual um recém-nascido funda uma espécie. */
export const SPECIES_THRESHOLD = 1;
/** Membros vivos necessários para o cronista reconhecer a espécie. */
export const RECOGNISED_AT = 12;
