/**
 * Andar debaixo do chão. As tocas eram um buraco onde se dormia; daqui em diante pode-se seguir por baixo, como uma toupeira. O gene `toupeira` vai de −1 a 1. Quem o tem acima de zero e sai de
 * uma toca devagar continua a cavar em vez de trepar. Volta à luz quando empurra com mais força do que o gene, ou quando a terra acaba, num rio, na rocha ou no mar. Não há botão para descer nem
 * para subir: há só a força com que anda, que o cérebro já escolhia.
 *
 * Lá em baixo come raízes, e a árvore que está por cima fica a dever fruta. Quem anda cá fora não o vê nem lhe chega, e o fogo também não. O preço é o de uma toupeira: tira a terra do caminho,
 * que é tanta quanto maior for o corpo; anda devagar, e só com garras; vê pouco; não bebe nem apanha fruta; e quem anda cá fora ouve-o cavar. Dois que se cruzem lá em baixo podem morder-se.
 * Se houver emboscadas, também de lá se morde quem passa por cima, e aí fica-se à vista como na toca.
 */
/** O número da toca de quem não está em nenhuma, mas anda por baixo do chão. */
export const BELOW = -1;
/** Se com esta força continua por baixo. */
export const stays = (gene: number, force: number): boolean => gene > 0 && force <= gene;
/** A parte da velocidade de cá fora a que cava com as garras no máximo. */
export const CRAWL = 0.4;
/** A energia que custa tirar a terra de um passo de caminho, para um corpo do meio. */
export const SPOIL = 0.03;
/** O barulho de cavar, em parte do que faria a andar à mesma velocidade cá fora, com um tanto a mais por ser terra a cair. */
export const RUMBLE = 4;
/** Os frutos que uma árvore fica a dever por cada casa de raízes que lhe roem. */
export const GNAWS = 1;
/** Notícia: quantos lá em baixo ao mesmo tempo. */
export const TOWN = 5;
export interface Tunnels { told: boolean }
