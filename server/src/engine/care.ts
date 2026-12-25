import { MATURITY } from './config.ts';

/**
 * Cuidar das crias. Quem tem o gene `cuidado` passa energia à própria cria enquanto ela é nova, está perto e tem
 * mais fome do que quem a gerou. O gene começa a 0 em todos, só aparece por mutação e não traz mais nenhuma vantagem:
 * ou se paga a si próprio ou desaparece. A energia passa de um para o outro com perda, nunca se cria.
 */
/** Até esta distância a comida chega à cria. */
export const CARE_REACH = 60;
/** Só enquanto a cria não tem idade para ter as suas. */
export const CARE_AGE = MATURITY;
/** Energia por instante de quem tem o gene no máximo. Um corpo médio gasta cerca de 0,04. */
export const CARE_RATE = 0.3;
/** O que chega à cria do que se dá: a mesma perda que há no parto. */
export const CARE_KEPT = 0.9;
/** Gene a partir do qual se diz que um bicho cuida das crias. */
export const CARING_AT = 0.25;
