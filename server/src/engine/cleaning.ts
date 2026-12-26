/**
 * As carraças, e quem as come. Toda a gente as vai juntando, mais no mato e no meio de muitos corpos, e cada uma vive do sangue de quem a leva. Um
 * bicho bem mais pequeno, encostado e de boca entreaberta, come-as: ganha comida, e o outro livra-se delas. Com a boca toda aberta morde, como sempre.
 * Ninguém é obrigado a nada: o pequeno pode morder em vez de limpar, e o grande pode morder quem o limpa. Ninguém se limpa a si próprio.
 *
 * A energia nunca se cria: o que há nas carraças saiu todo do corpo que as leva, à medida que engordam, e o que elas gastam a viver perde-se.
 */

/** O que uma carga completa tem de energia num corpo médio (raio 9). Cresce com a pele, o quadrado do tamanho: um corpo grande é uma mesa maior. */
export const BLOOD = 12;
/** O que uma carga completa gasta a viver, em vezes o que o corpo gasta parado: menos do que uma doença, e sozinha não mata. Não cresce com a pele: numa primeira versão crescia, e os corpos encolhiam até ao mínimo. */
export const ITCH = 0.5;
/** Ao ritmo normal, um corpo limpo demora uns dois dias a encher-se a meio, e elas caem sozinhas ainda mais devagar. */
export const GATHER = 1 / 2000, DROP = 1 / 4000;
/** O que conta o sítio, em vezes o ritmo normal: em terra isto e mais a fertilidade, que é onde há mato; na água, sempre o mesmo. */
export const BARE = 0.5, SEA_LICE = 0.75;
/** Quanto soma cada corpo encostado, e os que contam. */
export const CROWD = 0.5, MOST = 4;
/** A boca entreaberta: acima disto e até onde se começa a morder (0,3). Uma boca que o cérebro não manda abrir nem fechar está no meio, e só a que se fecha com força fica de fora. */
export const AJAR = -0.5;
/** Só limpa quem tiver no máximo esta parte do raio do outro. */
export const SMALLER = 0.75;
/** Energia que um corpo médio apanha por instante num corpo cheio, e a carga com que já só apanha metade. */
export const PICK = 0.5, SPARSE = 0.3;
/** Notícia: uma espécie com pelo menos tantos bichos que tira das carraças esta parte do que come, vista durante estes dias. */
export const CLEANERS = 12, LIVING = 1 / 3, CLEANER_DAYS = 12;

/** Energia das carraças comidas neste ano e no último completo: entre bichos de cores diferentes, toda, e a de tudo o que se comeu. */
export type Year = [across: number, picked: number, all: number];
export interface Cleaning { year: Year; last: Year | null; /** há quantos dias se vê uma espécie que vive disto, e se já foi notícia */ days: number; told: boolean }
export const noCleaning = (): Cleaning => ({ year: [0, 0, 0], last: null, days: 0, told: false });
export const copyCleaning = (k: Cleaning): Cleaning => ({ ...k, year: [...k.year], last: k.last && [...k.last] });
export const skin = (r: number): number => (r / 9) ** 2;
/** Quantas se juntam num instante a quem tem `m`, com este sítio e estes corpos encostados. */
export const gathers = (m: number, place: number, touching: number): number => GATHER * (place + CROWD * Math.min(MOST, touching)) * (1 - m);
/** O que se paga por instante: o que as carraças engordam e o que gastam a viver. */
export const toll = (r: number, upkeep: number, m: number, more: number): number => BLOOD * skin(r) * more + ITCH * upkeep * m;
/** A energia que um corpo de raio `r` apanha num instante a quem tem o raio `host` e a carga `m`. */
export const picks = (r: number, host: number, m: number): number => Math.min(m * BLOOD * skin(host), PICK * r / 9 * m / (m + SPARSE));
/** Em cada cem partes do que se limpou no último ano completo, as que foram entre cores diferentes, e a parte do que todos comeram que veio das carraças. Vazias se quase não se limpou. */
export function cleaningStats(k: Cleaning | null): { entreCores: number | null; limpeza: number | null } {
  const v = k?.last; return { entreCores: v && v[1] >= 50 ? Math.round(v[0] / v[1] * 100) : null, limpeza: v && v[2] > 0 ? Math.round(v[1] / v[2] * 1000) / 10 : null };
}
