import type { Creature } from './world.ts';

/**
 * A emboscada. Uma aranha de alçapão não corre atrás de ninguém: espera escondida, e ataca quem passa. Sem esta regra, de dentro de uma toca não se
 * chega cá fora. Com ela, chega-se: quem está escondido de boca aberta morde quem lhe passar encostado, à distância de qualquer dentada.
 *
 * Morder é a saída do cérebro que sempre foi, e não há genes nem sentidos novos: de uma toca já se via quem passa a menos de 40 passos. Ninguém é
 * mandado esperar. A espera paga-se com o que a toca já custava: vê-se pouco, não se come fruta, sai-se devagar, o corpo continua a gastar e a boca
 * aberta também. E a presa fica cá fora, onde qualquer um a pode comer primeiro.
 *
 * Quem ataca denuncia-se. Durante `COVER` instantes todos o veem e lhe podem morder, mesmo os que não cabem na toca. Sem isto, um buraco de onde se
 * morde sem resposta era uma fortaleza, e não um esconderijo.
 */
/** Quanto vale a primeira dentada em quem não sabia que ele lá estava, em dentadas. Um bicho morde a cada instante e mata um igual em perto de vinte, por isso são só mais dois instantes de avanço. */
export const SURPRISE = 3;
/** Instantes que se fica à vista depois de atacar, e que é preciso estar quieto lá dentro para voltar a surpreender: dois segundos a 1×. */
export const COVER = 60;
/** A parte de uma vida inteira que tem de sair em dentadas dadas da toca, numa só emboscada, para se dizer que foi ela que matou. */
export const TOLL = 0.5;
/** Se a primeira emboscada que matou já foi notícia. */
export interface Ambush { told: boolean }

/** Se esta dentada, dada de dentro da toca, apanha o outro de surpresa: nem um atacou, entrou ou saiu há pouco, nem o outro acabou de sair de lá. */
export const surprises = (c: Creature, o: Creature, tick: number): boolean => tick >= c.ready && tick >= o.ready;
/** Se está numa toca mas se denunciou há pouco. */
export const bared = (c: Creature, tick: number): boolean => c.hid !== 0 && tick < c.bared;
