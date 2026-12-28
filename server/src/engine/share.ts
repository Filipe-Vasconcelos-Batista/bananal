import { distance, G, type Genome } from './genome.ts';

/**
 * Repartir. Quem tem o gene `repartir` passa energia a quem estiver encostado a ele e mais vazio, como os morcegos-vampiros, que devolvem um pouco do sangue que beberam a quem voltou sem
 * nada. A energia passa de um para o outro com perda, nunca se cria, e quem dá fica com menos. Não há nenhum prémio por dar.
 *
 * A quem se dá é outro gene, `aosSeus`, e nenhum dos dois pede o outro. A zero dá-se a qualquer um que esteja encostado, seja de que espécie for. Quanto maior, mais parecido com ele tem de
 * ser quem recebe. Ninguém sabe quem é da família: conta só o que os genes têm de parecido, que é o que o cheiro de um corpo diz.
 *
 * Os dois começam a zero em todos. Dar a quem calha perde-se quase sempre. Dar a quem traz os mesmos genes pode compensar aos genes, mesmo que não compense a quem dá. Não sei se compensa aqui.
 */
/** De quantos em quantos instantes se reparte. */
export const SHARE_EACH = 10;
/** Que parte da diferença entre os dois passa por instante, com o gene no máximo. Uma refeição leva alguns segundos a passar. */
export const FLOWS = 0.004;
/** O que chega do que se dá: a mesma perda que há no parto e no cuidado. */
export const REACHES = 0.9;
/** A distância entre genes a que ainda se dá com o gene `aosSeus` no máximo. A metade do gene é o dobro, a um décimo dez vezes mais. Uma espécie tem o tamanho de 1. */
export const ALIKE = 0.1;
/** É notícia o primeiro que estava abaixo desta parte das suas reservas e recebeu esta, de quem não é quem o gerou nem cria sua. */
export const STARVING = 0.25, SAVED = 0.1;

export interface Sharing { told: boolean }
/** Quanto passa de quem tem `mine` para quem tem `theirs`, em cada ronda. Nunca passa dos dois ficarem iguais. */
export function trickle(gene: number, mine: number, myMost: number, theirs: number, theirMost: number): number {
  const gap = mine / myMost - theirs / theirMost; return gap <= 0 ? 0 : Math.min(0.5, FLOWS * SHARE_EACH * gene) * gap * Math.min(myMost, theirMost);
}
/** Se quem tem os genes `a` dá a quem tem os genes `b`. */
export const gives = (a: Genome, b: Genome): boolean => a[G.own]! <= 0 || distance(a, b) <= ALIKE / a[G.own]!;
