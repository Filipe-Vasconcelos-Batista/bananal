/**
 * Um cérebro que cresce. Cabem nele até 24 neurónios, e os primeiros bichos nascem com 4. De longe a longe uma cria nasce com um a mais
 * ou um a menos. O que vem a mais é uma cópia de outro, e os dois ficam com metade da força nas saídas: a cria pensa como quem a gerou, e
 * só depois a cópia pode mudar por sua conta. Cada neurónio gasta energia, use-se ou não.
 *
 * Cada neurónio tem um número de origem, que nunca se repete, e sabe de qual foi copiado. É pelo número que dois pais acertam as peças, e
 * não pelo lugar. Uma peça que só um dos pais tem vai com aquela de que foi copiada: ou vêm as duas ou nenhuma, porque juntas fazem o
 * que antes uma fazia sozinha. Se já não houver essa, vem metade das vezes. Um neurónio desligado não se guarda: não conta para nada.
 */
export const SLOTS = 24, BORN = 4;
/** Por cria: a probabilidade de ter um neurónio a mais, e a de ter um a menos. Não dependem do gene da mutação. */
export const DUPLICATE = 0.03, LOSE = 0.03;
/** Energia por instante de cada neurónio: cerca de um centésimo do que um corpo médio gasta parado. */
export const NEURON_COST = 0.0004;
