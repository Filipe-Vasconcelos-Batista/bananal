/**
 * Pele que seca. Um peixe fora de água não se cansa só: seca. Até aqui quem nadava na perfeição andava devagar em terra e mais nada, e podia lá ficar a vida toda. Ser peixe servia para o mar
 * e quase servia para a terra, e talvez por isso o gene de nadar esteja em 0,95 ou mais em cinco mundos, até na Génesis, onde metade dos bichos vive fora de água.
 * Não é uma lei: no Lume e na Alvorada houve sempre muita gente com corpo de terra, sem esta regra.
 *
 * Agora quem tem a pele feita para nadar perde mais água quando está em terra. A conta sobe com o quadrado do gene: meio peixe perde pouco mais, um peixe inteiro perde sete vezes o normal. Junto
 * de um rio ou do mar volta a encher, e por isso continua a haver lugar para quem viva nas margens, como as rãs. Longe da água só aguenta quem tiver outra pele, ou um cantil.
 *
 * Só há a sede de sempre: não há sentido novo, nem prémio para quem sair do mar. Quem tiver pele de terra continua a nadar mal.
 */
/** Quanto se soma à água que se gasta em terra, em vezes o normal, a quem nada na perfeição. */
export const DRIES = 6;
/** Quantas vezes o normal se gasta fora de água com este corpo. */
export const parches = (aqua: number): number => 1 + DRIES * aqua * aqua;
/** Notícia: quantos vivos tem de ter uma espécie, e quanto pode ainda nadar em média um crescido, para se dizer que tem corpo de terra. */
export const LANDED = 12, LANDLY = 0.5;
export interface Drying { told: boolean }
