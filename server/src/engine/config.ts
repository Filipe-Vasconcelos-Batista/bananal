/** Todas as constantes que definem as "leis da física" do Bananal. */
export const W = 2400;
export const H = 1500;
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

export const MAX_CREATURES = 900;
export const MAX_FOOD = 5000;
export const MAX_TREES = 190;
export const MIN_TREES = 50;
export const START_TREES = 140;

export const BANANA = 1;
export const ALGA = 2;
export const MEAT = 3;

/** Idades (em ticks) em que a banana amadurece e apodrece. */
export const RIPE_AT = 900;
export const ROT_AT = 2700;
export const ALGA_LIFE = 3000;
export const MEAT_LIFE = 1600;

export const BANANA_RATE = 0.0085;
export const ALGA_RATE = 0.5;

export const MATURITY = 600;
export const BIRTH_COOLDOWN = 350;

/** Distância genética a partir da qual um recém-nascido funda uma espécie. */
export const SPECIES_THRESHOLD = 1;
/** Membros vivos necessários para o cronista reconhecer a espécie. */
export const RECOGNISED_AT = 12;
