import { DAY } from './config.ts';
import type { Genome } from './genome.ts';

/**
 * Formar-se leva tempo. Sem esta regra uma cria está feita no instante em que a mãe a decide ter, e um terço de dia depois pode vir outra. Com ela, forma-se dentro da mãe, e quanto mais
 * corpo tiver de trazer mais tempo leva. Isso é igual para todos: não é um gene, é o que as coisas são. A mãe paga a energia logo no princípio, e se morrer entretanto perdem-se as duas.
 *
 * O ovo é que é de cada um (regra `ovos`). O gene `ovo` diz que parte desse tempo se passa cá fora. A zero nasce-se da mãe, como até aqui. No máximo o ovo sai logo, e ela fica livre para
 * outro. O preço é o que toda a gente sabe: um ovo não foge. É comida, cheira a comida, e come-o quem o encontrar. Só quem o pôs o reconhece e não lhe toca. Sem isso, sai mesmo
 * por baixo da boca dela, e nos primeiros dias desta regra as mães engoliram quase todos os que puseram. Quem o comer só em parte mata-o na mesma.
 *
 * E um ovo pode esperar. O gene `esperar` diz quanto calor e luz têm de haver para ele se abrir, depois de estar pronto. O ovo não sabe que é inverno nem quando acaba: sente o frio.
 * Enquanto espera gasta muito pouco, mas gasta, e quem nasce depois de muita espera nasce com menos. Se se acabar, não nasce ninguém.
 *
 * Quem põe um ovo dentro de uma toca põe-no mesmo lá dentro: não se vê de fora, e só o come quem lá entrar. Se a toca abater, fica à vista.
 *
 * Os dois genes começam a zero em todos. Uma espécie sem ninguém vivo, mas com ovos por abrir, ainda não acabou.
 */
/** O que leva a formar-se um corpo médio inteiro. Um dezasseis vezes mais pesado leva o dobro. */
export const TERM = DAY / 2;
/** De quantos em quantos instantes se vê quem nasce. */
export const LOOK = 10;
/** O que um ovo parado gasta por dia, em parte da energia com que foi feito, e com menos do que isto já não nasce ninguém. */
export const IDLES = 0.02, LEAST = 0.3;
/** O que tem de fazer (0,55 no pino do inverno, 1,35 no do verão) para se abrir um ovo que não espera por nada, e um que espera o mais que pode. */
export const COLD = 0.5, WARM = 1.2;
/** É notícia a primeira espécie em que quase todos põem ovos, e o primeiro ovo que esperou tanto tempo por melhores dias. */
export const LAYS = 0.5, LAYERS = 12, LONG = 2 * DAY;

export interface Unborn {
  /** De que fonte descende, só onde as há: se quem o gerou morrer antes de ele nascer, já não há a quem perguntar. */ well?: number; /** Pela mesma razão, onde vivia o antepassado de quem o gerou no último auge do clima, e de que espécie era (ver trail.ts). */ roots?: [anchor: number, stock: number];
  id: number; /** quem o gerou, a espécie dele, a casa, a geração e a mãe dele */ mother: number; species: number; house: number; gen: number; granny: number; water: number;
  genome: Genome; energy: number; /** a energia com que foi feito */ whole: number; /** a parte do corpo com que nasce */ part: number;
  /** quando foi gerado, quando sai da mãe e quando está pronto */ since: number; out: number; due: number; laid: boolean; /** a toca em que foi posto, se foi */ den?: number; /** os instantes que passou debaixo de quem o pôs (ver tend.ts) */ sat?: number; /** ardeu antes de se abrir */ burnt?: boolean; /** o pai, onde conta */ sire?: number;
}
export interface Nursery { next: number; all: Unborn[]; /** se pode haver ovos */ eggs: boolean; /** nascidos da mãe, ovos postos, abertos, comidos, e acabados à espera */ count: [born: number, laid: number, hatched: number, eaten: number, spent: number]; told: { lays: boolean; waited: boolean } }
export const noNursery = (): Nursery => ({ next: 1, all: [], eggs: false, count: [0, 0, 0, 0, 0], told: { lays: false, waited: false } });
/** Quanto leva a formar-se quem nasce com `mass` de carne, a que se compara a de um corpo médio, `usual`, numa mãe que vive a este ritmo. */
export const term = (mass: number, usual: number, tempo: number): number => Math.max(LOOK, Math.round(TERM * (mass / usual) ** 0.25 / tempo));
/** Se está calor e luz que cheguem para este ovo se abrir. */
export const opens = (wait: number, growth: number): boolean => wait <= 0 || growth >= COLD + (WARM - COLD) * wait;
export type SavedNursery = Omit<Nursery, 'all'> & { all: (Omit<Unborn, 'genome'> & { genome: string })[] };
