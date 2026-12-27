import { FREEZING } from './light.ts';
import { PLACE, SEASONAL } from './warmth.ts';
import { YEAR } from './config.ts';

/**
 * As árvores de inverno. Nas ilhas de sempre o frio estraga a fruta e não toca nas folhas: uma copa nas pontas geladas passa o inverno como passa o verão.
 *
 * Aqui o frio também chega às folhas, e chega a todas as árvores, tenham ou não o gene. Num sítio e numa época em que a média do dia está abaixo do ponto em que
 * gela (o mesmo da fruta, ver light.ts), duas coisas acontecem. A folha gelada apanha menos luz. E parte dela queima-se, e a árvore tem de a fazer outra vez. A luz a
 * menos que há no inverno já estava nas contas de todas, no ritmo a que as plantas crescem, e não se conta duas vezes.
 *
 * As árvores ganham um gene, a `queda`, que começa a zero: que parte da copa deitam fora quando começa a gelar no sítio onde estão. Volta a rebentar quando deixa de
 * gelar. Com meio gene cai meia copa. Sem folhas não se apanha luz, não se paga a copa, não se faz sombra e não há folhas que comer, e tudo isso são as contas que já
 * havia: a copa de agora é que fica mais pequena. O tronco continua por pagar. E a folha nova custa o mesmo a todas, a quem a perdeu pelo frio e a quem a largou.
 *
 * Onde nunca gela o gene não faz nada, nem bem nem mal. Onde gela pouco, perder a copa sai mais caro do que os estragos. Nas pontas mais frias, numa árvore sozinha, sai mais
 * barato. Os números foram escolhidos numa conta à parte para haver sítios dos dois lados. O que acontece numa ilha, com vizinhas e sementes a andar, é o que há para ver.
 */
/** Que parte da copa se queima num dia, por cada unidade abaixo de gelar. */
export const SCORCH = 2;
/** Que parte da luz deixa de se aproveitar, por cada unidade abaixo de gelar. */
export const NUMBS = 2;
/** Quanto custa fazer de novo a copa mais densa que há, em dias da luz que apanha uma copa do meio ao sol. É o que ela gasta em dois dias. */
export const LEAFING = 1;
/** Dias que uma copa demora a cair, ou a rebentar. */
export const TURN = 1;
/** Notícia: quantas árvores têm de estar com menos de metade da copa ao mesmo tempo. */
export const BAREST = 12;

/** O que a época junta à temperatura média do dia, em toda a ilha. */
export const seasonal = (tick: number): number => SEASONAL * Math.sin((tick / YEAR - 0.125) * 2 * Math.PI);
/** Quanto a média do dia está abaixo de gelar num sítio com este calor (de −1 a 1), com `air` da época. Zero se não gela. */
export const chill = (heat: number, air: number): number => Math.max(0, FREEZING - PLACE * heat - air);
/** A parte da luz que uma folha com este frio ainda aproveita. */
export const works = (cold: number): number => Math.max(0, 1 - NUMBS * cold);
/** Quão despida está a árvore ao fim de mais estes dias: 0 com a copa toda, 1 com tudo o que o gene larga já no chão. */
export const turned = (bare: number, cold: number, days: number): number => cold > 0 ? Math.min(1, bare + days / TURN) : Math.max(0, bare - days / TURN);
/** Que parte da copa tem agora uma árvore com este gene. */
export const leafed = (gene: number, bare: number): number => 1 - gene * bare;
/** O que há por pagar em folhas ao fim de mais estes dias: as que rebentaram e as que se queimaram. `whole` é a copa que teria. */
export const owed = (whole: number, was: number, now: number, cold: number, days: number): number => LEAFING * whole * (Math.max(0, now - was) + Math.min(1, SCORCH * cold * days) * now);

export interface Deciduous { told: boolean }
