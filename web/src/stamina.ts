import type { Bicho } from './net';

export type Gait = NonNullable<Bicho['breath']>;
/** Parte da velocidade que se tem de perder por falta de fôlego para se dizer que um bicho está esfalfado. Quem tem o gene a meio nunca lá chega. */
const SPENT = 0.25;
/** A que ritmo corre com este fôlego, em vezes a velocidade do corpo. A mesma conta que o motor faz em server/src/engine/stamina.ts. */
export const paceOf = (g: Omit<Gait, 'left'>, wind: number): number => g.slow + (g.fast - g.slow) * wind;
/** O que resta do fôlego depois de um instante com esta força. */
export function breathe(wind: number, force: number, lasts: number): number { const d = force * 2 - 1; return Math.max(0, Math.min(1, wind - (d > 0 ? d / lasts : d / 300))); }
/** Se perdeu por cansaço uma parte grande da velocidade que tem quando está descansado. */
export const spent = (g: Gait): boolean => paceOf(g, g.left) < g.fast * (1 - SPENT);
/** O mesmo, para os bichos do mapa, de que só se conhece o gene e o fôlego. */
export function spentOnMap(gene: number, wind: number): boolean { const k = 1 - gene; return spent({ left: wind, fast: 0.97 + 0.43 * k * k, slow: 0.95 - 0.35 * k * k * k, lasts: 0 }); }
