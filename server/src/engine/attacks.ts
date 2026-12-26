import { G, type Genome } from './genome.ts';

/**
 * Três maneiras de morder e três de resistir. Cada resistência serve contra uma maneira e quase nada contra as outras, para que uma defesa
 * que toda a gente tenha seja um convite a morder de outra forma. Nenhum prémio vem das regras.
 *
 * - agarrar: a dentada de sempre. Quanto maior é quem morde ao pé de quem é mordido, melhor. A pele grossa defende dela.
 * - apertar: começa fraco e cresce enquanto dura o contacto, e prende a presa. O tamanho conta metade. O corpo escorregadio defende.
 * - veneno: não faz nada na hora. Entra no corpo e vai fazendo mal, igual para um corpo pequeno e para um grande. O antídoto defende.
 *
 * Cinco genes, todos a 0 ao princípio: o que a boca não põe a apertar nem no veneno, fica a agarrar. Tudo se reparte em linha reta, sem
 * degraus: um pouco de qualquer coisa já conta por um pouco.
 */
export const KIT = [G.squeeze, G.venom, G.skin, G.slip, G.antidote] as const;
export const ATTACKS = ['agarrar', 'apertar', 'veneno'] as const;
/** Partes da boca, que somam sempre 1, e partes do corpo que resistem, que somam no máximo 1. */
export interface Kit { mouth: readonly [grip: number, squeeze: number, venom: number]; body: readonly [skin: number, slip: number, antidote: number] }
/** A boca de sempre, num corpo que não resiste a nada. */
export const PLAIN: Kit = { mouth: [1, 0, 0], body: [0, 0, 0] };
export function kitOf(g: ArrayLike<number>): Kit {
  const a = g[G.squeeze]!, v = g[G.venom]!, m = Math.max(1, a + v), s = g[G.skin]!, l = g[G.slip]!, d = g[G.antidote]!, b = Math.max(1, s + l + d);
  return { mouth: [Math.max(0, 1 - a - v), a / m, v / m], body: [s / b, l / b, d / b] };
}
/** Os cinco genes de um bicho, para o retrato. */
export const kitGenes = (g: ArrayLike<number>): number[] => KIT.map((k) => g[k]!);

/** Parte do ataque certo que uma resistência inteira trava. */
export const RESIST = 0.8;
export const lets = (part: number): number => 1 - RESIST * part;
/** O que se soma ao que o corpo gasta parado: por uma boca toda fora do agarrar, e por um corpo todo a resistir. */
export const ORGAN = 0.05, GUARD = 0.2;
export const kitKeep = (k: Kit): number => ORGAN * (k.mouth[1] + k.mouth[2]) + GUARD * (k.body[0] + k.body[1] + k.body[2]);

/** Um aperto com o laço todo, em vezes uma dentada de sempre entre corpos iguais. A morder sem parar, o laço chega a quatro quintos em poucos instantes. */
export const CRUSH = 1.6;
/** Parte do laço que falta e que se fecha em cada instante de aperto, a que fica de um instante para o outro, e quanto trava quem está todo preso. */
export const COIL = 0.3, LOOSEN = 0.9, HOLD = 0.8;
/** O veneno de uma dentada, em vezes o mal de uma dentada de sempre entre corpos iguais, e a parte que faz efeito por instante. */
export const DOSE = 1.5, SPREADS = 0.04;
/** Abaixo disto, já não há veneno nem laço. */
export const TRACE = 0.001;

/** Notícia: uma espécie de caçadores com pelo menos tantos membros, em que mais de metade põe no veneno metade da boca, durante um ano. */
export const NEST_OF = 12, VENOMOUS = 0.5, VENOM_DAYS = 12;
export const venomous = (g: Genome): boolean => g[G.diet]! > 0.45 && kitOf(g).mouth[2] >= VENOMOUS;
/** O que a ilha guarda: há quantos dias se vê essa espécie, se já foi notícia, e as mortes de cada ataque neste ano e no que acabou. */
export interface Foes { days: number; told: boolean; kills: [number, number, number]; last: [number, number, number] | null }
export const noFoes = (): Foes => ({ days: 0, told: false, kills: [0, 0, 0], last: null });
export const copyFoes = (f: Foes): Foes => ({ ...f, kills: [...f.kills], last: f.last && [...f.last] });
/** Percentagem das mortes por dentada que coube a cada ataque no último ano completo. */
export function killShares(f: Foes | null): { agarrar: number | null; apertar: number | null; veneno: number | null } {
  const v = f?.last, n = v ? v[0] + v[1] + v[2] : 0, p = (i: number) => n ? Math.round(v![i]! / n * 100) : null;
  return { agarrar: p(0), apertar: p(1), veneno: p(2) };
}
