/**
 * Prender-se ao fundo, como os mexilhões, as cracas e os corais. O gene `prender` é um pé que cola, e começa a zero em todos. No mar baixo, quem o tem fica preso enquanto não fizer mais força
 * para nadar do que a que o prende: quanto maior o gene, mais custa soltar-se. Se fica ou se vai é com o cérebro dele.
 *
 * Quem boia vai com a água, e por isso quase não a sente passar. A quem está preso passa-lhe a corrente inteira pela boca, e traz água de longe. Só serve para comer a quem a souber coar
 * (ver sieve.ts). Um corpo parado e agarrado também gasta menos.
 *
 * O preço: um pé destes pesa a quem nada e a quem anda, sempre. E quem está preso não foge.
 */
/** Por quanto anda a água em relação a quem está preso, por instante. Um nadador anda cerca de 0,9. */
export const STREAM = 0.6;
/** Até onde vem a água que lhe passa pela boca. */
export const FROM = 90;
/** O que poupa do gasto parado quem está preso, e o que perde de velocidade quem tem o pé, com o gene no máximo. */
export const EASE = 0.35, FOOT = 0.35;
/** Notícia: uma espécie com tantos bichos em que mais de metade está presa ao mesmo tempo. */
export const BED = 10;
export interface Anchors { told: boolean }
