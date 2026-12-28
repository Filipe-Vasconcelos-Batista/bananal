/**
 * Lembrar-se de quem deu. Só há onde se pode repartir (ver share.ts). Quem tem o gene `retribuir` guarda de cada um dos últimos que encontrou quanto lhe deu e quanto recebeu dele, e
 * vai dando cada vez menos a quem só leva. A primeira vez dá sempre, seja a quem for, senão nunca ninguém começava. A quem devolve continua a dar.
 *
 * Com o gene a meio, a quem nunca devolveu ainda dá metade. No máximo, não dá mais nada. É o que se conta dos morcegos-vampiros: dão sangue a quem já lhes deu.
 *
 * O preço é lembrar-se, que gasta um pouco todos os dias, haja ou não a quem dar. E quem conta também deixa de dar às crias, que nunca devolvem nada. A memória é curta e morre com ele.
 * Ninguém fica a saber o que um fez a outro: não há fama.
 */
/** De quantos se lembra. */
export const FACES = 8;
/** Quanto se dá a um desconhecido, em parte das próprias reservas, até a confiança acabar. */
export const TRUST = 0.1;
/** O que lembrar-se gasta, com o gene no máximo, em parte do gasto parado. */
export const RECALL = 0.03;
/** É notícia o primeiro par em que cada um já deu ao outro esta parte das reservas de quem deu. */
export const FRIENDS = 0.05;
/** Quem, quanto lhe deu, e quanto recebeu dele. O mais recente fica no fim. */
export type Debt = [who: number, gave: number, got: number];
export interface Repaying { told: boolean }
/** A parte do que daria que dá a este, conforme o que já houve entre os dois. */
export function trusts(gene: number, d: Debt | undefined, most: number): number { return gene <= 0 || !d ? 1 : 1 - Math.min(1, gene) * Math.max(0, Math.min(1, (d[1] - d[2]) / (TRUST * most))); }
/** Aponta o que houve agora com `who`. Se já não couber mais ninguém, esquece quem não vê há mais tempo. */
export function note(all: Debt[], who: number, gave: number, got: number): Debt {
  const i = all.findIndex((d) => d[0] === who), d: Debt = i < 0 ? [who, 0, 0] : all.splice(i, 1)[0]!; d[1] += gave; d[2] += got; all.push(d); if (all.length > FACES) all.shift(); return d;
}
