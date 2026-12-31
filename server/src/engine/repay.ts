import { G } from './genome.ts';
import { NEARBY, toward } from './raising.ts';
import { across } from './round.ts';
import type { Creature, World } from './world.ts';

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
/** `faces`, só onde se pode reconhecer quem passa (regra `reconhecer`). */
export interface Repaying { told: boolean; faces?: true }
/**
 * Reconhecer. Lembrar-se de alguém não serve de muito se não se souber que é ele que ali vai: os vizinhos separam-se em dois dias, e quem deu quase nunca volta a encontrar quem recebeu.
 * Com a regra, quem tem o gene sente o mais próximo daqueles de quem se lembra, tanto mais quanto maior for o gene: quão perto, de que lado e quanto à frente. Não sabe se lhe deu ou se
 * lhe levou, porque isso já pesa no que lhe dá. Nada o manda ir ter com ele: o cérebro nasce sem ligação nenhuma a estes sentidos, e tanto pode segui-lo como fugir ou não ligar.
 * O preço é o de lembrar-se, que já se paga, e o de cada ligação nova. Quem morre deixa de se sentir. Um bicho debaixo do chão, ou debaixo de água para quem está à tona, não se reconhece.
 */
export class Faces {
  readonly felt: [near: number, side: number, ahead: number] = [0, 0, 0];
  /** Só lê o mundo: escreve no que é de quem está a pensar. */
  feel(w: World, c: Creature): void {
    this.felt.fill(0); const gene = c.genome[G.repay]!; if (gene <= 0 || !c.debts) return; let best: Creature | null = null, d = NEARBY;
    for (const [id] of c.debts) { const o = w.byId.get(id); if (!o || o.health <= 0 || o.hid || o.under !== c.under) continue; const far = Math.hypot(across(o.x - c.x), o.y - c.y); if (far < d) { best = o; d = far; } }
    if (best) toward(this.felt, c, best, 1 - d / NEARBY, gene);
  }
}
/** A parte do que daria que dá a este, conforme o que já houve entre os dois. */
export function trusts(gene: number, d: Debt | undefined, most: number): number { return gene <= 0 || !d ? 1 : 1 - Math.min(1, gene) * Math.max(0, Math.min(1, (d[1] - d[2]) / (TRUST * most))); }
/** Aponta o que houve agora com `who`. Se já não couber mais ninguém, esquece quem não vê há mais tempo. */
export function note(all: Debt[], who: number, gave: number, got: number): Debt {
  const i = all.findIndex((d) => d[0] === who), d: Debt = i < 0 ? [who, 0, 0] : all.splice(i, 1)[0]!; d[1] += gave; d[2] += got; all.push(d); if (all.length > FACES) all.shift(); return d;
}
