import { H, SEASON, TILE, TW, W, YEAR } from './config.ts';

/**
 * O calor de cada sítio, e as eras. É aqui, e só aqui, que se decide se um sítio é frio ou quente: os corpos, as árvores, a geada, a sede e a
 * erva perguntam todos a `heatAt`, e a página faz a mesma conta (web/src/tide.ts).
 *
 * Há duas maneiras de repartir o calor. A de sempre: o oeste é frio e o leste quente. E, nos mundos com equador: a linha do meio é a mais
 * quente, e arrefece-se a caminho das duas pontas, a norte e a sul. As duas vão de −1 a 1, e o calor médio em terra é o mesmo.
 *
 * As eras: o clima inteiro aquece e arrefece devagar. O calor de um sítio passa a ser o de sempre mais o desvio da era, entre gelado (−1) e
 * quente (1). Com equador, uma era quente alarga a faixa quente para as pontas, e uma gelada aperta-a contra o meio. Só depende do instante, e
 * muda por degraus, um por estação.
 */
export const ERAS = 20;
/** O menos e o mais que uma volta das eras pode demorar, em anos. */
export const SHORTEST = 4, LONGEST = 400;
/** O que a era soma ao calor de todos os sítios: 0 no princípio, 1 no auge do calor, −1 no do frio. */
export const driftAt = (period: number | undefined, tick: number): number => period ? Math.sin(Math.floor(tick / SEASON) * SEASON / YEAR / period * 2 * Math.PI) : 0;
/** Quão longe do equador está um sítio: 0 na linha do meio, 1 nas pontas norte e sul do mapa. */
export const latitude = (y: number): number => Math.abs(y / H * 2 - 1);
/** Calor de um sítio, de −1 a 1. `equator` diz a que distância do meio já faz o máximo do frio; sem ele, o calor vai de oeste para leste. */
export function heatAt(x: number, y: number, drift: number, equator?: number): number {
  const place = equator ? 1 - 2 * Math.min(1, latitude(y) / equator) : x / W * 2 - 1;
  return drift ? Math.max(-1, Math.min(1, place + drift)) : place;
}
/** A altura a partir da qual começa a fazer mais frio, e quanto arrefece até ao cimo mais alto. Só nas ilhas com esta regra (ver `summits`). */
export const FOOT = 0.6, LAPSE = 2.5;
/** O que a altura tira ao calor de um sítio. */
export const thinner = (elevation: number): number => elevation > FOOT ? (elevation - FOOT) * LAPSE : 0;
/** A que distância do equador faz este calor, com este desvio: 0 se nem no meio faz tanto, 1 se faz pelo menos isso até às pontas. */
export function bandAt(heat: number, drift: number, equator: number): number {
  const v = equator * (1 + drift - heat) / 2; return v <= 0 ? 0 : v > equator ? 1 : v;
}
/** Abaixo de −1/3 é frio, acima de 1/3 é quente, e no meio é ameno. */
export const ZONE = 1 / 3;
export const zoneOf = (heat: number): 0 | 1 | 2 => heat < -ZONE ? 0 : heat > ZONE ? 2 : 1;
/**
 * Onde tem de ficar o máximo do frio para que a terra desta ilha tenha, em média, o calor que teria de oeste para leste. Numa só ilha há mais
 * terra ao pé do meio do que nas pontas, e com o frio só na borda do mapa a ilha ficava quente demais. Nunca passa da borda.
 */
export function stretch(land: readonly number[]): number {
  const n = land.length || 1, v = land.map((t) => latitude((Math.floor(t / TW) + 0.5) * TILE)); let same = 0; for (const t of land) same += ((t % TW + 0.5) * TILE / W * 2 - 1) / n;
  let a = 0.05, b = 1; for (let i = 0; i < 30; i++) { const k = (a + b) / 2; let m = 0; for (const q of v) m += (1 - 2 * Math.min(1, q / k)) / n; if (m < same) a = k; else b = k; }
  return Math.round(b * 1000) / 1000;
}
/** O que começa neste instante, se alguma coisa começa. */
export function dawn(period: number, tick: number): 'quente' | 'gelada' | null {
  const now = driftAt(period, tick), was = driftAt(period, tick - 1), on = Math.SQRT1_2 - 1e-9;
  return now >= on && was < on ? 'quente' : now <= -on && was > -on ? 'gelada' : null;
}
