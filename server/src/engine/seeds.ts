import { DAY } from './config.ts';
import type { Flora } from './flora.ts';
import type { Kin } from './pollen.ts';

/**
 * As sementes que viajam na barriga. Sem esta regra, quem come fruta madura faz saltar a semente, no mesmo instante, para um sítio ao acaso ali à
 * volta: nunca nenhuma atravessou o mar dentro de uma ave. Aqui vai com quem a comeu, e cai onde ele estiver quando o corpo a largar. No mar
 * perde-se. Em terra leva estrume com ela, e por isso pega mais vezes. Ninguém sabe que as leva, nem decide onde as larga.
 */
/** Quanto tempo ficam na barriga: de um quarto de dia a dia e meio. */
export const GUT = [DAY / 4, DAY * 1.5] as const;
/** Quantas cabem numa barriga. As que vierem a mais perdem-se. */
export const BELLY = 4;
/** Com estrume é como ter duas hipóteses de pegar em vez de uma. */
export const dunged = (fertility: number): number => 1 - (1 - fertility) ** 2;
export interface Seed { /** quem a leva */ by: number; /** quando a larga */ due: number; /** os genes e a altura da mãe, ou o que veio dela e do pai */ genes?: Flora; tall?: number; crown?: number; /** só onde há pólen: onde estavam a mãe e o pai */ kin?: Kin }
export const copySeeds = (l: readonly Seed[]): Seed[] => l.map((s) => ({ ...s, ...(s.genes && { genes: [...s.genes] }) }));
