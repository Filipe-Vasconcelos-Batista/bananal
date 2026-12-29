/**
 * O berçário entre as raízes. Uma árvore do mangal está de pé sobre um feixe de raízes, e entre elas não cabe uma boca grande. Até aqui só escondiam os troncos das que tinham morrido
 * (ver sunken.ts). No mar de verdade é ao contrário: é entre as raízes vivas que crescem os peixes novos de muitas espécies.
 *
 * Ninguém sente que ali há abrigo, nem lho dizemos. E não é um presente: a árvore paga o sal em fruta para lá estar, a fruta que cai chama toda a gente ao mesmo sítio, e quem lá se esconde
 * também não chega a quem for maior do que ele. O abrigo acaba no dia em que a árvore morre, a não ser que o mar guarde o tronco.
 */
/** Até onde chegam as raízes de uma árvore feita, em passos. As árvores estão a 45 umas das outras, pelo menos. */
export const SPREAD = 28;
/** Notícia: quantas crias têm de estar entre raízes ao mesmo tempo, e quantas vezes mais do que os adultos lá param. */
export const CRADLE = 12, FAVOURED = 1.5;
export interface Stilts { told: boolean }
/** Um sítio está entre as raízes desta árvore? `size` é a parte do corpo que ela já cresceu. */
export const among = (dx: number, dy: number, size: number): boolean => dx * dx + dy * dy <= (SPREAD * size) ** 2;
/** Se as crias estão mesmo a usar as raízes mais do que os crescidos: [entre raízes, ao todo] de cada um. */
export const cradled = (young: readonly [number, number], grown: readonly [number, number]): boolean =>
  young[0] >= CRADLE && grown[1] >= CRADLE && young[0] / young[1] >= FAVOURED * grown[0] / grown[1];
