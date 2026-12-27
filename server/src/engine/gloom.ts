/**
 * Morrer à sombra. Nas ilhas de sempre uma árvore feita a que as vizinhas tapam a luz deixa de dar fruta, e mais nada: fica de pé até à idade dela, a ocupar o
 * lugar e a fazer sombra às outras. Na Semana, no ano 236, eram 186 das 693, mais de uma em cada quatro.
 *
 * Aqui vive das reservas enquanto a luz não lhe pagar o tronco e a copa, e quando as reservas acabam morre. São as mesmas contas das árvores novas (ver sapling.ts),
 * com reservas maiores, porque tem um tronco cheio delas. Quando lhe volta a chegar luz recupera ao mesmo passo. Madeira densa guarda mais tempo. Não há aqui nada
 * que diga quantas árvores devem ser, nem quais: só que ninguém vive sem comer.
 */
/** Dias que uma árvore feita, de madeira média, aguenta sem a luz lhe chegar: um ano. */
export const STORES = 12;
/** Quantas num ano fazem disto notícia, uma vez. */
export const MANY = 8;
export interface Gloom { /** as que morreram à sombra este ano, e no ano passado */ year: number; last: number | null; told: boolean }
export const gloom = (): Gloom => ({ year: 0, last: null, told: false });
/** As reservas gastas ao fim de mais este tempo, em dias: gastam-se com falta de luz, e voltam ao mesmo passo quando ela chega para tudo. */
export const drained = (dark: number, days: number, short: boolean): number => Math.max(0, dark + (short ? days : -days));
