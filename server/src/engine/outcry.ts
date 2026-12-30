import { type Wind } from './breeze.ts';
import { DAY } from './config.ts';
import { calm, carry, SCENT, spot, type Drift } from './perfume.ts';
import type { Tree } from './world.ts';
import { across } from './round.ts';

/**
 * O cheiro a folha roída. Uma folha rasgada cheira, e há plantas que cheiram muito mais do que o preciso quando as roem: o vento leva esse cheiro, e quem
 * caça os que as roem às vezes aprende a ir atrás dele. São três seres ligados sem que nenhum o tenha combinado. Aqui isso é possível, e mais nada.
 *
 * As árvores ganham um gene, `socorro` (ver flora.ts), que começa a zero em todas: quanto cheiro largam por cada folha que lhes arrancam. Só o largam nessa
 * altura, e só aí o pagam, em fruta que deixam de dar. O cheiro é matéria no ar, como o da fruta e o da carne: anda com o vento e enfraquece.
 *
 * Já não cabem sentidos novos. O nariz para a fruta no vento, que ninguém usava (ver «vento» e «perfume» em docs/experiencias.md), passa nestas ilhas a
 * cheirar folha roída: quanto cheira aqui, e de que lado sopra o vento. Não diz que há lá alguém, nem quem é. Ninguém nasce a segui-lo e não há prémio.
 */
/** O ar deste cheiro: pedaços pequenos, como os do perfume, mas dura o dobro. Medido em ilhas sem a regra (ver docs/experiencias/2026-12-26-socorro.md). */
export const CRY: Drift = { ...SCENT, linger: DAY / 6 };
/** Cheiro que larga uma árvore com o gene todo por cada casa de folha que lhe arrancam. É muito, para que um décimo do gene já se sinta a alguma distância. */
export const LOUD = 60;
/** Fruta do tamanho normal que custa esse cheiro. Vai em linha reta com o gene e com o que lhe roeram: quem não é roída não paga nada. */
export const PRICE = 0.5;
/** Durante quantos instantes se vê no mapa que uma árvore largou cheiro. */
export const SHOWN = 40;
/** Notícia: há quanto tempo, no máximo, o caçador cheirou sem ver ninguém e a presa roeu, e quanto mais perto da árvore ele tem de ter ficado. */
export const FRESH = 600, CLOSER = 60;

/** Onde e quando. Num caçador é o sítio em que cheirou sem ver ninguém. Em quem roeu é a árvore. */
export type Clue = [id: number, tick: number, x: number, y: number];
export interface Outcry { air: Float32Array; /** se a primeira caçada destas já foi notícia; até lá, quem cheirou e quem roeu */ told: boolean; smelt: Map<number, Clue>; bit: Map<number, Clue> }
export type SavedOutcry = Omit<Outcry, 'air' | 'smelt' | 'bit'> & { air: string; smelt: Clue[]; bit: Clue[] };
export const quiet = (): Outcry => ({ air: calm(CRY), told: false, smelt: new Map(), bit: new Map() });
/** Uma dentada de `torn` casas de folha: o que a árvore larga no próximo sopro, e o que fica a dever em fruta. */
export function gnawed(t: Tree, torn: number, gene: number): void { if (!gene) return; t.cry = (t.cry ?? 0) + torn * gene; t.owes = (t.owes ?? 0) + PRICE * torn * gene; }
/** Se o fruto que ia nascer, com este tamanho, vai para pagar o cheiro. */
export function pays(t: Tree, pulp: number): boolean { if ((t.owes ?? 0) < pulp) return false; t.owes! -= pulp; return true; }
/** Só para as experiências: a árvore de onde sai o cheiro desta, que não tem nada a ver com quem a roeu. É a mesma o dia inteiro, e não gasta a sorte da ilha. */
export function elsewhere(trees: readonly Tree[], i: number, seed: number, tick: number): Tree {
  if (trees.length < 2) return trees[i]!; const t = trees[i]!; let h = Math.imul(Math.floor(tick / DAY) ^ seed, 0x9e3779b1) ^ Math.imul(Math.round(t.x * 64), 0x85ebca6b) ^ Math.imul(Math.round(t.y * 64), 0xc2b2ae35);
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 13, 0x297a2d39); return trees[(i + 1 + ((h ^ h >>> 16) >>> 0) % (trees.length - 1)) % trees.length]!;
}
/** O ar anda um passo, e as árvores roídas deitam-lhe o cheiro que têm por largar. */
export function exhale(o: Outcry, trees: readonly Tree[], wind: Wind, tick: number, seed: number, astray: boolean): void {
  o.air = carry(o.air, wind, CRY);
  for (let i = 0; i < trees.length; i++) { const t = trees[i]!; if (!t.cry) continue; const from = astray ? elsewhere(trees, i, seed, tick) : t; o.air[spot(CRY, from.x, from.y)]! += LOUD * t.cry; t.cry = 0; t.cried = tick; }
  if (tick % DAY) return; for (const m of [o.smelt, o.bit]) for (const [id, c] of m) if (tick - c[1] > FRESH) m.delete(id);
}
/** Se quem matou tinha cheirado folha roída sem ver ninguém, veio dali para mais perto da árvore, e a presa era quem a tinha roído. */
export function ledTo(o: Outcry, hunter: { id: number; x: number; y: number }, prey: number, tick: number): boolean {
  const s = o.smelt.get(hunter.id), b = o.bit.get(prey); if (!s || !b || tick - s[1] > FRESH || tick - b[1] > FRESH) return false;
  return Math.hypot(across(s[2] - b[2]), s[3] - b[3]) - Math.hypot(across(hunter.x - b[2]), hunter.y - b[3]) >= CLOSER;
}
