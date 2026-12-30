import { TW } from './config.ts';
import { ROOTS } from './grass.ts';
import { GLOBE, beside as nextTo } from './round.ts';

/**
 * A erva rija. Nas ilhas de sempre a erva é toda igual: uma quantidade por casa. As árvores e os bichos têm genes, ela não.
 *
 * Aqui a erva de cada casa tem um, a `rijeza`, que começa a zero em todo o lado. Rija, tem fibra e areia nas folhas: os dentes arrancam menos de cada vez, e o que
 * arrancam alimenta menos. Fazer folhas assim demora: cresce mais devagar, quer alguém a coma quer não. Quem pasta não a distingue da outra, e não lha dizemos.
 *
 * Como passa de casa para casa. O que cresce numa casa vem de dois lados, e as contas já eram essas (ver `regrow`, em grass.ts): uma parte é da erva que lá está,
 * e a outra, sempre a mesma, das raízes e sementes que chegam de fora. Num prado cheio também se cresce, no lugar do que morre. A parte de fora pode ficar com
 * a casa, tantas vezes quanto ela pesa ao pé do que lá havia: quase nunca num prado alto, muitas numa casa rapada. E vem de uma das oito do lado, à sorte, mais
 * das que têm mais erva e da que cresce mais depressa. Chega com uma pequena mudança. Em nenhum sítio está escrito que ser rija compensa: se a comem menos
 * fica com mais erva de pé, perde a casa menos vezes e chega mais às vizinhas, mas o que cresce devagar perde pelas mesmas contas.
 *
 * Uma casa é de uma erva só. Fazer a média das vizinhas parecia mais simples, mas apagava as diferenças em poucas voltas, e sem elas não há de que escolher.
 */
/** Com o gene todo: a parte do que se arrancaria que fica no pé, a do alimento que se perde, e a do ritmo de crescer que se paga. */
export const GRIP = 0.6, POOR = 0.3, SLOW = 0.3;
/** Quanto muda o gene, por alto, cada vez que passa de uma casa para outra: o mesmo que os das árvores de mãe para filha. */
export const STEP = 0.08;
/** O que se arranca, o que alimenta e quanto cresce erva com esta rijeza, em vezes a de sempre. */
export const torn = (tough: number): number => 1 - GRIP * tough;
export const feeds = (tough: number): number => 1 - POOR * tough;
export const hurry = (tough: number): number => 1 - SLOW * tough;
/** Notícia: um pedaço de terra (8 casas por 8) onde a erva é, em média, pelo menos assim de rija. */
export const COARSE = 0.35;

export interface Tussock { /** a rijeza da erva de cada casa, de 0 a 1 */ tough: Float32Array; told: boolean }
export type SavedTussock = Omit<Tussock, 'tough'> & { tough: string };
export const tussock = (n: number): Tussock => ({ tough: new Float32Array(n), told: false });

/** Com que probabilidade a casa fica com erva de fora, nesta volta. `pace` é o ritmo do sítio e `v` a erva que lá está. */
export const taken = (v: number, pace: number): number => pace > 0 ? pace * ROOTS / (v + pace * ROOTS) : 0;
/** A casa de onde vem a erva que chega a esta, ou −1 se não há nenhuma ao lado. `luck` vai de 0 a 1. */
export function donor(lawn: Float32Array, tough: Float32Array, i: number, luck: number): number {
  const x = i % TW, a = GLOBE || x ? -1 : 0, b = GLOBE || x < TW - 1 ? 1 : 0; let all = 0;
  for (let r = -TW; r <= TW; r += TW) for (let d = a; d <= b; d++) { const j = nextTo(i + r, d, 0); if (j !== i && lawn[j]! > 0) all += lawn[j]! * hurry(tough[j]!); }
  if (!all) return -1; let left = luck * all, last = -1;
  for (let r = -TW; r <= TW; r += TW) for (let d = a; d <= b; d++) { const j = nextTo(i + r, d, 0); if (j === i || !(lawn[j]! > 0)) continue; last = j; left -= lawn[j]! * hurry(tough[j]!); if (left < 0) return j; }
  return last;
}
/** O gene que lá chega, com a mudança. `p` e `q` são dois números à sorte, de 0 a 1. */
export const altered = (tough: number, p: number, q: number): number => Math.max(0, Math.min(1, tough + STEP * Math.sqrt(-2 * Math.log(1 - p)) * Math.cos(2 * Math.PI * q)));
/** A rijeza média, pesada pela erva que há. */
export function toughness(lawn: Float32Array, tough: Float32Array): number { let a = 0, b = 0; for (let i = 0; i < lawn.length; i++) { a += lawn[i]! * tough[i]!; b += lawn[i]!; } return b ? a / b : 0; }
