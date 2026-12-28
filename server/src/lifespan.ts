/**
 * Quanto se vive. O mundo só sabe quem está vivo: quem morre deixa um corpo e mais nada. Aqui conta-se com que idade morreu cada um, e se foi de fome. Não mexe em nada, e guarda-se
 * uma conta por estação ao lado da história da ilha, para um reinício não a perder.
 *
 * As medidas são sempre do último ano completo. Uma estação sozinha diria mais sobre o inverno do que sobre a vida.
 */
import { DAY, SEASON } from './engine/config.ts';
import type { Cause } from './engine/world.ts';
/** Abaixo disto não se diz nada: com poucas mortes, uma ou duas mudam a conta toda. */
export const ENOUGH = 200;
/** Uma hora deles. */
export const HOUR = DAY / 24;
/** Quantos morreram com cada idade, em horas, e quantos ao todo morreram de fome. */
export interface Toll { ages: Record<string, number>; hunger: number; /** de quem chegou às `CUB` horas, por quem lhe restava então: quantos, e quantos deles chegaram a fazer um dia (ver Kept) */ kept?: Record<Left, [all: number, grew: number]> }
/** Quem uma cria ainda tinha: quem a pôs no mundo; ou só o pai ou a avó; ou ninguém destes. */
export type Left = 'mae' | 'outro' | 'nenhum';
/** A idade a que se olha para a cria, em horas. Tem de ser a mesma para todas: quem vive mais tem mais tempo para perder a mãe, e pareceria que ser órfã faz viver muito. */
export const CUB = 4;
export const noToll = (): Toll => ({ ages: {}, hunger: 0 });
export function count(t: Toll, age: number, cause: Cause): void { const h = Math.floor(age / HOUR); t.ages[h] = (t.ages[h] ?? 0) + 1; if (cause === 'fome') t.hunger++; }
export interface Span { /** a idade, em horas, antes da qual morre metade */ vida: number | null; /** em cada 100 que morrem, os que chegaram a viver uma estação, e os que morreram de fome */ estacao: number | null; fome: number | null }
/** A medida de um ano, a partir das quatro estações dele. */
export function spanOf(year: readonly Toll[]): Span {
  const all = new Map<number, number>(); let n = 0, long = 0, hunger = 0; for (const t of year) { hunger += t.hunger; for (const [h, k] of Object.entries(t.ages)) { all.set(+h, (all.get(+h) ?? 0) + k); n += k; if (+h * HOUR >= SEASON) long += k; } }
  if (year.length < 4 || n < ENOUGH) return { vida: null, estacao: null, fome: null };
  let seen = 0, mid = 0; for (const [h, k] of [...all].sort((a, b) => a[0] - b[0])) { seen += k; if (seen * 2 >= n) { mid = h; break; } } return { vida: mid, estacao: Math.round(long / n * 100), fome: Math.round(hunger / n * 100) };
}

type Kin = { id: number; born: number; parent: number; sire?: number };
/**
 * As órfãs. Lembra-se de quando morreu cada um durante umas estações, e quando morre uma cria vê quem é que ela ainda tinha com `CUB` horas. Não prova que ter mãe ajude: a fome que mata uma mãe
 * mata também a cria que está ao lado.
 */
export class Kept {
  private died = new Map<number, [tick: number, parent: number]>();
  /** `null` é não se saber: já não há memória dessa morte. */
  private had(id: number, at: number, living: ReadonlyMap<number, Kin>): boolean | null { if (living.has(id)) return true; const d = this.died.get(id); return d ? d[0] > at : null; }
  pass(t: Toll, c: Kin, tick: number, living: ReadonlyMap<number, Kin>): void {
    this.died.set(c.id, [tick, c.parent]); const at = c.born + CUB * HOUR; if (tick < at || !c.parent) return;
    const mother = this.had(c.parent, at, living); if (mother === null) return; let left: Left = 'mae';
    if (!mother) { const granny = this.died.get(c.parent)![1]; left = [c.sire, granny].some((k) => k && this.had(k, at, living)) ? 'outro' : 'nenhum'; }
    const k = (t.kept ??= { mae: [0, 0], outro: [0, 0], nenhum: [0, 0] })[left]; k[0]++; if (tick - c.born >= DAY) k[1]++;
  }
  /** Esquece quem morreu antes deste instante. */
  forget(before: number): void { for (const [id, [tick]] of this.died) if (tick < before) this.died.delete(id); }
}
