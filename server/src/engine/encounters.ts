import { FAMILIES, type Hunch } from './insects.ts';

/**
 * Os encontros. Cada bicho percebe o que faz o vizinho mais próximo que vê, lembra-se do que lhe fizeram os da mesma cor, e nota se essa cor
 * lhe é nova. São só sentidos: o que faz com eles é com o cérebro. A cor é a família, das seis que os bichos distinguem, e nunca a espécie,
 * por isso quem tiver a cor de outros pode passar por eles. O que se aprende morre com o bicho.
 */
/** A opinião sobre cada família, de −1 (mordem) a 1 (deixam em paz), e quanto já se conhece dela, de 0 a 1. Nascem a zero. */
export interface Memory { views: Hunch; known: number[] }
export const blank = (): Memory => ({ views: new Array<number>(FAMILIES).fill(0), known: new Array<number>(FAMILIES).fill(0) });

/** Quanto ensina cada parte da saúde perdida: perder um quarto dela já convence quase dois terços. */
export const HURT = 4;
/** Por instante, perto de alguém que não anda a morder: quanto se fica mais descansado, e quanto se conhece melhor aquela cor. */
export const CALM = 1 / 2400, MEET = 1 / 300;
/** O que conta como perto, entre os dois corpos. */
export const NEAR = 50;
/** Instantes durante os quais se nota que alguém mordeu: um segundo a 1×. */
export const FIERCE = 30;
/** Velocidade com que um vizinho parece vir, ou ir, com toda a força. */
export const BRISK = 1.5;

const towards = (v: number, goal: number, by: number): number => v + (goal - v) * Math.min(1, by);
export function bruise(m: Memory, family: number, lost: number): void { m.views[family] = towards(m.views[family]!, -1, lost * HURT); }
export function linger(m: Memory, family: number, ticks: number): void { m.views[family] = towards(m.views[family]!, 1, CALM * ticks); m.known[family] = towards(m.known[family]!, 1, MEET * ticks); }

/** Quanto tem de mudar o que um bicho faz, por causa do vizinho, para se dizer que se desviou dele ou se virou para ele. */
export const SWAYED = 0.5;
/**
 * Duas espécies evitam-se quando, num ano, cada uma se desvia da outra pelo menos três em cada dez vezes que a vê: o costume é uma ou duas. Deixam de se evitar
 * quando uma delas o faz menos de uma vez e meia em dez. `n` conta as vezes que cada uma viu a outra e `away` as que se desviou. A chave são os números das duas espécies.
 */
export interface Pair { n: [number, number]; away: [number, number]; shy: boolean }
export const SHY = { from: 0.3, to: 0.15, least: 40 } as const;
/** De quanto em quanto tempo se olha para todos, para a crónica. */
export const LOOK = 300;
/** Se este ano mudou alguma coisa entre as duas: diz-se se passam a evitar-se, ou se deixam de o fazer. */
export function verdict(p: Pair): boolean | null {
  if (Math.min(...p.n) < SHY.least) return null;
  const share = Math.min(p.away[0] / p.n[0], p.away[1] / p.n[1]);
  return !p.shy && share >= SHY.from ? true : p.shy && share < SHY.to ? false : null;
}
