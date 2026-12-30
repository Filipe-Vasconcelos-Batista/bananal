import { gutOf } from './giants.ts';
import { SEA, TILE, TW } from './config.ts';
import { heatAt } from './eras.ts';
import { catches } from './light.ts';
import { drought } from './rain.ts';
import { beside as nextTo } from './round.ts';

/**
 * A erva. Não são bichos nem alimentos soltos: é uma quantidade por casa do mapa, de 0 a 1, que cresce sozinha. Há muita, por todo o lado, e
 * alimenta pouco. Pasta quem anda devagar de boca fechada: a saída `andar` diz a parte do tempo que se passa de cabeça baixa, e quem morde tem
 * a boca ocupada. Por isso não foi preciso mais nenhuma saída.
 *
 * O que se arranca cresce com a boca, que é uma superfície (o tamanho ao quadrado), e o que se aproveita cresce com o tempo que a erva fica na
 * barriga (mais uma vez o tamanho). Juntos dão o peso do corpo, enquanto o que um corpo gasta cresce menos do que ele: é a regra de Jarman e Bell,
 * que explica porque é que um elefante vive de palha e um rato não. É uma curva só, sem degraus: um corpo médio tira uma parte média.
 */
/** Erva que um corpo do meio (raio 9) arranca por instante parado num prado cheio, e energia que tira de uma casa inteira. */
export const PLUCK = 0.0033, RICH = 18;
/** O mais que alguém tira de uma casa inteira: só o maior dos corpos, que não come carne nenhuma. É esta a energia que a erva tem. */
export const WHOLE = RICH * 14 / 9;
/** Erva com que já só se arranca metade: rapada, dá trabalho. */
export const SHORT = 0.15;
/** Quanto cresce por volta, e o que as raízes valem numa casa rapada. De nada até quase cheia demora mais de meio ano. */
export const GROW = 0.035, ROOTS = 0.04;
/** De quantos em quantos instantes cresce cada casa. Em cada instante cresce uma parte delas. */
export const SWEEP = 60;
/** Altura abaixo da qual é areia, e a parte do prado que uma bananeira tira à casa onde está e às do lado. */
export const SAND = 0.385, SHADE = 0.35;
/** Fruta que dão as árvores onde há erva, em vezes a de sempre: a erva não vem a mais. */
export const FRUIT = 0.58;
/** Nas pontas de uma ilha com clima, geladas ou ressequidas, a parte da força do clima que se perde a crescer. */
const HARSH = 0.6;
/** Notícia: uma espécie com pelo menos tantos bichos, a maior parte a viver sobretudo de erva, vista durante estes dias. */
export const HERD = 12, HERD_DAYS = 12;
/** Energia que é preciso ter comido para se dizer de que vive. */
export const TASTED = 20;

export interface Grass { lawn: Float32Array; /** energia que veio da erva e de tudo o que se comeu, neste ano e no último completo */ year: Menu; last: Menu | null; /** há quantos dias se vê uma manada, e se já foi notícia */ days: number; told: boolean }
/** Energia que veio da erva, e a que veio de tudo. */
export type Menu = [grass: number, all: number];
export const shareOf = (m: Menu | null): number | null => m && m[1] > 0 ? m[0] / m[1] : null;
/** Se vive sobretudo de erva. */
export const grazer = (m: Menu): boolean => m[1] >= TASTED && m[0] * 2 > m[1];

/** O mais que cada casa pode ter: nada na água, na areia ou num rio, e menos à sombra. Sem fertilidade nenhuma é rocha nova. */
export function caps(elevation: Float32Array, fertility: Float32Array, sea: number, fresh: Uint8Array | undefined, trees: readonly { x: number; y: number; /** só onde se disputa a luz */ crown?: number }[]): Float32Array {
  const cap = new Float32Array(elevation.length); for (let i = 0; i < cap.length; i++) if (elevation[i]! > sea + SAND - SEA && !fresh?.[i] && fertility[i]) cap[i] = Math.min(1, 0.15 + fertility[i]!);
  for (const t of trees) { const thick = t.crown === undefined ? 1 : catches(t.crown), i = Math.floor(t.y / TILE) * TW + Math.floor(t.x / TILE); for (const [k, by] of [[i, 1], [nextTo(i, -1, 0), 0.5], [nextTo(i, 1, 0), 0.5], [i - TW, 0.5], [i + TW, 0.5]] as const) if (cap[k]) cap[k]! *= 1 - SHADE * by * thick; }
  return cap;
}
/** Quanto pesa o sítio no ritmo: mais onde chove mais, menos nas pontas geladas e nas ressequidas. */
export const vigour = (i: number, rain: number, force: number, drift: number, equator?: number): number =>
  (rain ? 1 + rain * (1 - 2 * drought((Math.floor(i / TW) + 0.5) * TILE, equator)) : 1) * (force ? 1 - HARSH * force * Math.abs(heatAt((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE, drift, equator)) : 1);
/** Uma casa que tem `v` e pode ter `cap`, uma volta depois. */
export const regrow = (v: number, cap: number, pace: number): number => Math.max(0, v + pace * (v + ROOTS) * (1 - v / cap));
/** O que um corpo arranca e a energia que tira disso. `slow` é a parte do tempo de cabeça baixa. */
export const pluck = (r: number, v: number, slow: number): number => Math.min(v, PLUCK * (r / 9) ** 2 * slow * v / (v + SHORT));
export const digest = (r: number, diet: number): number => RICH * gutOf(r) / 9 * (1 - diet);
