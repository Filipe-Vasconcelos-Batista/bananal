import { BANANA, TILE, TW, W } from './config.ts';
import { acrossTiles, lon } from './round.ts';
import { tileAt } from './terrain.ts';
import type { World } from './world.ts';

/**
 * Rio abaixo. Os rios sempre desceram a encosta, mas a fruta que lá caía ficava parada no meio deles até apodrecer. É pouca: num mundo com nove ilhas eram 39 de cada
 * vez, e o mar já recebia das árvores do mangal umas quarenta vezes mais do que os rios lhe levam.
 *
 * Com a regra, a água leva a fruta caída, casa a casa, pelo mesmo caminho por onde o rio corre. Num lago a água está parada e a fruta também: fica ali. Em chegando ao mar bóia, se for
 * baixo, como toda a que lá cai (ver mangrove.ts), e na funda perde-se. É assim que uma parte do que a terra faz vai alimentar o mar, e que uma semente chega a uma praia onde a mãe nunca esteve.
 *
 * Não se cria comida nenhuma. O que chega ao mar sai do prato de quem vive à beira do rio, e uma semente levada já não pega ao pé da mãe.
 */
/** De quantos em quantos instantes a fruta desce uma casa: atravessa uma ilha em cerca de um quarto de dia. */
export const FLOW_EACH = 8;
/** Num ano: as que chegaram ao mar baixo e ficaram a boiar, e as que se perderam na funda. */
export type Tally = [reached: number, lost: number];
export interface Downstream { told: boolean; year: Tally; last: Tally | null }
export const noDownstream = (): Downstream => ({ told: false, year: [0, 0], last: null });
export const copyDownstream = (d: Downstream): Downstream => ({ told: d.told, year: [...d.year], last: d.last && [...d.last] });
/** Uma ronda: cada fruta que está num rio anda uma casa para onde a água dali segue. Guarda o lugar que tinha dentro da casa. */
export function carryDown(w: World, d: Downstream, down: Int32Array, fresh: Uint8Array): void {
  for (let i = 0; i < w.nf; i++) {
    if (w.fk[i] !== BANANA || w.hangs(i)) continue; const at = tileAt(w.fx[i]!, w.fy[i]!), to = fresh[at] === 1 ? down[at]! : -1; if (to < 0) continue;
    w.fx[i] = lon(w.fx[i]! + acrossTiles(to % TW - at % TW) * TILE, 0, W - 1); w.fy[i]! += (Math.floor(to / TW) - Math.floor(at / TW)) * TILE;
    if (!w.covered(to)) continue; if (w.afloatAt(i)) { d.year[0]++; if (!d.told) { d.told = true; w.report('fruta ao mar', {}, to % TW, Math.floor(to / TW)); } } else { w.fk[i] = 0; d.year[1]++; }
  }
}
