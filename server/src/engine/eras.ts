import { SEASON, W, YEAR } from './config.ts';

/**
 * As eras: numa ilha com um lado gelado e outro quente, o clima inteiro aquece e arrefece devagar. O calor de um sítio passa a ser o
 * de sempre mais o desvio da era, entre gelado (−1) e quente (1). Só depende do instante, e muda por degraus, um por estação.
 */
export const ERAS = 20;
/** O que a era soma ao calor de todos os sítios: 0 no princípio, 1 no auge do calor, −1 no do frio. */
export const driftAt = (period: number | undefined, tick: number): number => period ? Math.sin(Math.floor(tick / SEASON) * SEASON / YEAR / period * 2 * Math.PI) : 0;
/** Calor de um sítio, de −1 a 1. Sem eras é a conta de sempre. */
export const heatAt = (x: number, drift: number): number => drift ? Math.max(-1, Math.min(1, x / W * 2 - 1 + drift)) : x / W * 2 - 1;
/** O que começa neste instante, se alguma coisa começa. */
export function dawn(period: number, tick: number): 'quente' | 'gelada' | null {
  const now = driftAt(period, tick), was = driftAt(period, tick - 1), on = Math.SQRT1_2 - 1e-9;
  return now >= on && was < on ? 'quente' : now <= -on && was > -on ? 'gelada' : null;
}
