import { G, type Genome } from './genome.ts';
import { apart } from './parasites.ts';
import { Rng } from './rng.ts';

/**
 * Escolher com quem se tem crias. Dois genes: a exigência, que começa a 0 em todos, e o gosto, que é uma cor. O gosto não sabe de que cor é
 * o próprio dono, por isso ninguém nasce a preferir os seus: se isso acontecer, foi a evolução que juntou as duas coisas.
 *
 * Quem pode ter crias com quem depende de dois números, e nunca do nome da espécie: genomas longe de mais não se misturam, e os dois têm de
 * se agradar. Se só escolhesse quem gera, recusar era ganhar uma cria inteira em vez de meia. Assim, quem recusa também perde as meias crias
 * que teria de graça quando o escolhessem a ele, e as duas contas anulam-se.
 *
 * Quem não encontra quem lhe agrade espera, tanto mais quanto mais exigente for, e só depois tem a cria sozinho. É esse o preço. Tudo cresce
 * em linha reta com a exigência, sem degraus: um pouco dela escolhe um pouco e espera um pouco.
 */
export const CHOICE = [G.choosy, G.fancy] as const;
/** Distância genética a partir da qual não há crias em comum. Entre bichos da mesma espécie que se tocam, 99 em cada 100 estão abaixo. */
export const LIMIT = 1.25;
/** Quanto uma cor se pode afastar do gosto até já não agradar nada, em voltas da roda das cores: uma das seis famílias. */
export const SHADE = 1 / 6;
/** Instantes que o mais exigente de todos espera antes de ter uma cria sozinho: cinco horas, um quinto de dia. */
export const PATIENCE = 250;

/** Com que frequência este bicho recusa quem tem esta cor. */
export const doubt = (g: Genome, hue: number): number => g[G.choosy]! * Math.min(1, apart(g[G.fancy]!, hue) / SHADE);
/** A primeira impressão que um bicho tem de outro, de 0 a 1. É sempre a mesma: não vale insistir. */
export const impression = (seed: number, who: number, whom: number): number => new Rng(Math.imul(Math.imul(seed ^ 0x510e527f, 31) + who, 0x01000193) + whom).next();

/** Para mostrar: quem foi o último que aceitou ou recusou, e quando. Não se guarda. */
export interface Court { id: number; tick: number; ok: boolean }
/**
 * Duas espécies, durante um ano: quantas vezes uma teve uma cria encostada à outra, quantas dessas crias foram das duas, e se já houve um ano
 * em que as tiveram em comum. A chave são os números das duas. Quando se misturam, é em quatro de cada cinco vezes, por isso dez vezes sem nenhuma já não é sorte.
 */
export interface Couple { met: number; kids: number; had: boolean }
export const SPLIT = { least: 10, kids: 5 } as const;
/** No fim do ano: verdade se já tiveram crias em comum e neste ano, lado a lado, nem uma. Começa outro ano. */
export function parted(p: Couple): boolean {
  const over = p.had && p.met >= SPLIT.least && !p.kids; p.had = !over && (p.had || p.kids >= SPLIT.kids); p.met = p.kids = 0; return over;
}
