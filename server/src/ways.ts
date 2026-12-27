/** Os modos de vida: quantas maneiras diferentes há de viver numa ilha, seja qual for o nome de quem as vive. */
import { adultOf } from './engine/giants.ts';
import { G, type Genome } from './engine/genome.ts';

/** Bichos que um modo de vida tem de ter para contar. */
export const WAY_OF = 12;
/** Uma casa de uma grelha: dieta em três (até 0,35, até 0,6, acima), bom nadador ou não (0,6), tamanho em três partes iguais. São 18. */
export const wayOfLife = (g: Genome): number => (g[G.diet]! > 0.6 ? 2 : g[G.diet]! > 0.35 ? 1 : 0) * 6 + (g[G.aqua]! > 0.6 ? 3 : 0) + Math.min(2, Math.floor(adultOf(g[G.size]!, g[G.giant]!) * 3));
export function waysOfLife(all: readonly { genome: Genome }[]): number {
  const n = new Array<number>(18).fill(0); for (const c of all) n[wayOfLife(c.genome)]!++;
  return n.filter((k) => k >= WAY_OF).length;
}
/**
 * Quantos modos de vida há de facto, sem depender de quantos bichos há: 2 se forem dois do mesmo tamanho, pouco mais de 1 se um deles tiver quase todos.
 * É a exponencial da entropia. `waysOfLife` precisa de 12 bichos num modo, e por isso sobe quando a ilha se enche, mesmo que ninguém tenha mudado.
 */
export function evenWays(all: readonly { genome: Genome }[]): number {
  const n = new Array<number>(18).fill(0); for (const c of all) n[wayOfLife(c.genome)]!++; if (!all.length) return 0;
  return Math.exp(-n.reduce((s, k) => k ? s + k / all.length * Math.log(k / all.length) : s, 0));
}
