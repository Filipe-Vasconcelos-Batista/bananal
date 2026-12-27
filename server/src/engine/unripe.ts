/**
 * A fruta verde. Uma banana leva 900 instantes a amadurecer e vale quatro vezes mais quando lá chega. Mas quem espera por ela fica sem nada, porque vem outro e
 * come-a. Nos mundos grandes, metade da fruta do chão não chegava a ter um terço desse tempo. Todos comem mal, e nenhum pode fazer melhor sozinho.
 *
 * Às árvores também não convém: a semente de um fruto verde quase nunca pega (isto já era assim, ver `World.eat`). Na natureza elas defendem-se com frutos que
 * são duros, ásperos e escondidos até estarem prontos. Aqui há um gene, `travo`, que começa a zero em todas: quanto custa abrir a fruta enquanto está verde. Vai-se
 * perdendo à medida que amadurece, e no ponto já não conta. Paga-se em fruta.
 *
 * Quem vai a uma fruta verde não sabe que ela é dura. Fica ali a tentar, e às vezes consegue.
 */
/** Quanto pesa o gene todo numa fruta acabada de nascer. O preço está em flora.ts. */
export const HARD = 30;
/** A probabilidade de a abrir em cada instante em que se lhe toca. `ripe` é 0 acabada de nascer e 1 no ponto. */
export const yields = (gene: number, ripe: number): number => gene && ripe < 1 ? Math.exp(-HARD * gene * (1 - ripe)) : 1;
export interface Unripe { /** Num ano: frutos comidos, e a soma de quão maduros estavam, com 1 para os que estavam no ponto ou passados. */ year: [eaten: number, ripe: number]; last: Unripe['year'] | null }
export const green = (): Unripe => ({ year: [0, 0], last: null });
