import { SEA } from './config.ts';

/**
 * Esconder-se e mostrar-se. Quem está quieto e tem a cor do chão só se vê de perto. Quem se mostra parece maior do que é, paga por isso, e nunca está
 * escondido. Ninguém recebe um sentido novo nem um conselho: os outros é que o veem, ou não, e veem o tamanho que ele mostra.
 *
 * Mostrar-se é o que era o brilho, a quinta saída do cérebro, que de noite continua a ver-se ao longe.
 */
/** As cores do chão, na mesma roda dos bichos: o mar baixo, a areia e a terra nua, e a terra com verde. */
export const GROUND = [0.52, 0.12, 0.32] as const;
/** Fertilidade a partir da qual há verde que chegue para esconder. */
const GREEN = 0.35;
/** A que distância, na roda das cores, um corpo já não se confunde nada com o chão. */
export const OFF = 0.18;
/** Quanto se aproxima, em cada instante, de estar mesmo quieto; e abaixo de que parte da sua velocidade isso conta. */
export const SETTLE = 0.05, SLOW = 0.12;
/** Quieto e com a cor certa, só se vê a esta parte da distância. */
export const NEARER = 0.35;
/** Mostrar-se por completo faz parecer o corpo tanto maior, e gasta isto por instante e por massa. */
export const PUFF = 0.4, SHOWY = 0.02;
export const groundOf = (elevation: number, fertility: number, sea = SEA): number => elevation <= sea ? 0 : fertility > GREEN ? 2 : 1;
/** Quanto se confunde com aquele chão um corpo desta cor, de 0 a 1. */
export const blends = (hue: number, ground: number): number => { const d = Math.abs(hue - GROUND[ground]!), a = d > 0.5 ? 1 - d : d; return Math.max(0, 1 - a / OFF); };
/** A que parte da distância se vê um corpo: 1 é como sempre. `still` diz há quanto tempo está quieto, e `shown` quanto se mostra, os dois de 0 a 1. */
export const seenFrom = (match: number, still: number, shown: number): number => 1 - (1 - NEARER) * match * still * (1 - Math.max(0, shown));
export const looks = (r: number, shown: number): number => r * (1 + PUFF * Math.max(0, shown));
