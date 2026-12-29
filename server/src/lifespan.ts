/**
 * Quanto se vive. O mundo só sabe quem está vivo: quem morre deixa um corpo e mais nada. Aqui conta-se com que idade morreu cada um, e se foi de fome. Não mexe em nada, e guarda-se
 * uma conta por estação ao lado da história da ilha, para um reinício não a perder.
 *
 * As medidas são sempre do último ano completo. Uma estação sozinha diria mais sobre o inverno do que sobre a vida.
 */
import { DAY, SEASON } from './engine/config.ts';
import { F, FLORA } from './engine/flora.ts';
import { G, GENES } from './engine/genome.ts';
import type { Cause } from './engine/world.ts';
/** Abaixo disto não se diz nada: com poucas mortes, uma ou duas mudam a conta toda. */
export const ENOUGH = 200;
/** Uma hora deles. */
export const HOUR = DAY / 24;
/** Quantos morreram com cada idade, em horas, e quantos ao todo morreram de fome. */
export interface Toll { ages: Record<string, number>; hunger: number; /** de quem chegou às `CUB` horas, por quem lhe restava então: quantos, e quantos deles chegaram a fazer um dia (ver Kept) */ kept?: Heirs; /** a mesma conta, só das crias de quem tem pelo menos `STAYS` do gene de ficar com elas */ minded?: Heirs }
export type Heirs = Record<Left, [all: number, grew: number]>;
/** A partir de quanto do gene se diz que uma mãe fica com as crias. */
export const STAYS = 0.3;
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

type Kin = { id: number; born: number; parent: number; sire?: number; genome: ArrayLike<number> };
const nobody = (): Heirs => ({ mae: [0, 0], outro: [0, 0], nenhum: [0, 0] });
/**
 * As órfãs. Lembra-se de quando morreu cada um durante umas estações, e quando morre uma cria vê quem é que ela ainda tinha com `CUB` horas. Não prova que ter mãe ajude: a fome que mata uma mãe
 * mata também a cria que está ao lado. Por isso contam-se à parte as crias de quem tem o gene de ficar com elas. Se for a mãe que ajuda, a diferença está nessas e não nas outras; se for a fome, está nas duas.
 */
export class Kept {
  private died = new Map<number, [tick: number, parent: number, stay: number]>();
  /** `null` é não se saber: já não há memória dessa morte. */
  private had(id: number, at: number, living: ReadonlyMap<number, Kin>): boolean | null { if (living.has(id)) return true; const d = this.died.get(id); return d ? d[0] > at : null; }
  pass(t: Toll, c: Kin, tick: number, living: ReadonlyMap<number, Kin>): void {
    this.died.set(c.id, [tick, c.parent, c.genome[G.stay]!]); const at = c.born + CUB * HOUR; if (tick < at || !c.parent) return;
    const mother = this.had(c.parent, at, living); if (mother === null) return; let left: Left = 'mae';
    if (!mother) { const granny = this.died.get(c.parent)![1]; left = [c.sire, granny].some((k) => k && this.had(k, at, living)) ? 'outro' : 'nenhum'; }
    const stay = living.get(c.parent)?.genome[G.stay] ?? this.died.get(c.parent)![2], grew = tick - c.born >= DAY;
    for (const all of stay >= STAYS ? [t.kept ??= nobody(), t.minded ??= nobody()] : [t.kept ??= nobody()]) { all[left][0]++; if (grew) all[left][1]++; }
  }
  /** Esquece quem morreu antes deste instante. */
  forget(before: number): void { for (const [id, [tick]] of this.died) if (tick < before) this.died.delete(id); }
}

/** A média de cada gene do corpo entre os vivos, pelo nome, só dos que alguém tem. */
export function meansOf(all: readonly { genome: ArrayLike<number> }[]): Record<string, number> {
  const out: Record<string, number> = {}; GENES.forEach((name, i) => { let sum = 0, any = false; for (const c of all) { const v = c.genome[i]!; sum += v; any ||= v !== 0; } if (any) out[name] = Math.round(sum / all.length * 1000) / 1000; }); return out;
}
/** O mesmo para as árvores, com «árvore» à frente do nome para não se confundir com os do corpo, e que parte delas vive no mar. A cor, a época e o sabor dão a volta, e uma média não diz nada. */
export function treesOf(trees: readonly { genes?: readonly number[] }[], wet: number): Record<string, number> {
  const out: Record<string, number> = {}, all = trees.flatMap((t) => t.genes ? [t.genes] : []); if (!all.length) return out;
  FLORA.forEach((name, i) => { if (i === F.hue || i === F.epoch || i === F.flavour) return; let sum = 0; for (const g of all) sum += g[i] ?? 0; if (sum) out[`árvore: ${name}`] = Math.round(sum / all.length * 1000) / 1000; });
  if (wet) out['árvores no mar'] = Math.round(wet / trees.length * 1000) / 1000; return out;
}
type Sown = Record<'eaten' | 'forgotten' | 'blown' | 'stored' | 'freed', number>;
const WAYS: Record<keyof Sown, string> = { eaten: 'barriga', forgotten: 'chão', blown: 'vento', stored: 'enterradas', freed: 'fogo' };
/** Quem semeou as árvores que nasceram nesta estação, e quantas dessas foi dentro do mar. Lê a conta do mundo e deixa-a a zero para a estação seguinte. */
export function sownOf(w: { sown: Sown; sownAtSea: Sown }): Record<string, number> {
  const out: Record<string, number> = {}; for (const k of Object.keys(w.sown) as (keyof Sown)[]) { if (w.sown[k]) out[`semeadas: ${WAYS[k]}`] = w.sown[k]; if (w.sownAtSea[k]) out[`semeadas no mar: ${WAYS[k]}`] = w.sownAtSea[k]; w.sown[k] = w.sownAtSea[k] = 0; } return out;
}
