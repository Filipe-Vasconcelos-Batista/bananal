import { DEEP, SEA, TW } from './config.ts';
import { packRelief, unpackRelief } from './geography.ts';
import { GLOBE, beside as nextTo } from './round.ts';

/**
 * As ervas e as algas que se adaptam, e o gelo que as mata. Nas ilhas de sempre o inverno só as faz crescer mais devagar, e as algas são iguais no mar todo.
 *
 * Aqui, onde gela, a erva e as algas morrem aos poucos e não crescem. Um inverno curto deixa alguma, um rigoroso deixa o sítio vazio até lá chegar outra. E cada
 * casa tem a sua linhagem, que não decide nada: cresce, é comida, gela, e passa às casas do lado com pequenas mudanças. Os genes começam a zero em todo o lado:
 * - rija ao frio: aguenta mais gelo, e cresce mais devagar o ano inteiro. É o único que a erva também tem.
 * - sombra: aproveita a pouca luz que chega ao fundo, e perde à superfície.
 * - magra: vive com poucos sais, e aproveita pior a fartura. Só conta onde as algas precisam de sais.
 *
 * Também muda a luz: quanto mais funda a água, menos lá chega, e menos crescem as algas de sempre.
 *
 * Uma casa muda de linhagem da mesma maneira que na erva rija (ver tussock.ts): a parte do que cresce que vem de fora pode ficar com ela, quase nunca num sítio
 * cheio e muitas vezes num vazio. O vazio que o gelo deixa é de quem lá chegar primeiro.
 */
/** Quanto frio a mais aguenta quem tem o gene no máximo, na mesma medida do frio das árvores, e com quanto frio por aguentar se morre o mais depressa que se pode. */
export const HARDY = 0.5, DEADLY = 0.3;
/** O mar arrefece menos do que a terra. */
export const MILD = 0.85;
/** A parte que morre por volta com esse frio. São vinte voltas por dia. */
export const KILLS = 0.06;
/** Abaixo disto já não há lá nada. */
export const WISP = 0.004;
/** O que perde de crescimento quem tem cada gene no máximo. */
export const COLD_COST = 0.25, DIM_COST = 0.25, LEAN_COST = 0.2;
/** A luz que chega ao fundo do mar baixo, na parte mais funda. */
export const GLOOM = 0.3;
/** Quanto muda um gene ao passar de casa. */
export const STEP = 0.08;
/** Notícia: onde gela, a erva ou as algas são em média pelo menos assim de rijas, em tantas casas. */
export const TOUGHENED = 0.3, PATCH = 40;

/** A parte que sobra depois de uma volta com este frio. */
export const survives = (cold: number, hardy: number): number => { const hurt = cold - HARDY * hardy; return hurt <= 0 ? 1 : 1 - KILLS * Math.min(1, hurt / DEADLY); };
/** A luz que chega ao fundo de uma casa com esta altura, com o mar a esta altura. */
export const glimmer = (e: number, sea: number): number => GLOOM ** Math.max(0, Math.min(1, (sea - e) / (SEA - DEEP)));
export const basks = (light: number, dim: number): number => light ** (1 - 0.8 * dim) * (1 - DIM_COST * dim);
/** Quanto cresce com `v` de sais. Com o gene a zero é a conta de sempre (ver salts.ts). */
export const sips = (v: number, lean: number): number => { const h = 1 - 0.9 * lean; return v * (1 + h) / (v + h) * (1 - LEAN_COST * lean); };

const shifted = (v: number, p: number, q: number): number => Math.max(0, Math.min(1, v + STEP * Math.sqrt(-2 * Math.log(1 - p)) * Math.cos(2 * Math.PI * q)));
/** Uma das oito casas do lado, à sorte, mais das que têm mais. −1 se não há nenhuma. */
export function neighbour(much: Float32Array, i: number, luck: number): number {
  const x = i % TW, a = GLOBE || x ? -1 : 0, b = GLOBE || x < TW - 1 ? 1 : 0; let all = 0, last = -1;
  for (let r = -TW; r <= TW; r += TW) for (let d = a; d <= b; d++) { const j = nextTo(i + r, d, 0); if (j !== i && much[j]! > 0) all += much[j]!; }
  let left = luck * all; if (all) for (let r = -TW; r <= TW; r += TW) for (let d = a; d <= b; d++) { const j = nextTo(i + r, d, 0); if (j === i || !(much[j]! > 0)) continue; last = j; left -= much[j]!; if (left < 0) return j; }
  return last;
}
export interface SavedStrains { hardy: string; dim: string; lean: string; told: string[] }
export class Strains {
  hardy: Float32Array; dim: Float32Array; lean: Float32Array; told: string[] = [];
  constructor(n: number) { this.hardy = new Float32Array(n); this.dim = new Float32Array(n); this.lean = new Float32Array(n); }
  /** A linhagem que está em `j` chega à casa `i`. `sea` diz se são algas: a erva só tem o gene do frio. */
  settle(i: number, j: number, sea: boolean, luck: (k: number) => number): void {
    this.hardy[i] = shifted(this.hardy[j]!, luck(1), luck(2)); if (sea) { this.dim[i] = shifted(this.dim[j]!, luck(3), luck(4)); this.lean[i] = shifted(this.lean[j]!, luck(5), luck(6)); }
  }
  save(): SavedStrains { return { hardy: packRelief(this.hardy), dim: packRelief(this.dim), lean: packRelief(this.lean), told: [...this.told] }; }
  static load(s: SavedStrains): Strains { const o = new Strains(0); o.hardy = unpackRelief(s.hardy); o.dim = unpackRelief(s.dim); o.lean = unpackRelief(s.lean); o.told = [...s.told]; return o; }
}
