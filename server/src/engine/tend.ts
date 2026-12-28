/**
 * Zelar. Uma cria sente de que lado está quem a gerou (ver raising.ts), mas quem a gerou não a sentia a ela, a não ser quando a mordiam. E de um ovo não sabia nada: punha-o, afastava-se, e
 * mesmo com jeito para o vigiar (ver ward.ts) já lá não estava. Só há onde se pode nascer por acabar, porque é aí que uma cria e quem a gerou se sentem.
 *
 * Quem tem o gene `zelar` sente o mais próximo dos seus, ovo por abrir ou cria que ainda cresce: a que distância está e de que lado. Chega-lhe pelo mesmo sentido com que, em cria, sentia
 * quem o gerou, por isso quem então aprendeu ou nasceu a ir atrás da mãe já tem as ligações para ir ter com o ovo. Nada o manda ir.
 *
 * E quem o tem aquece o ovo a que estiver encostado. Forma-se mais depressa, e abre-se com menos calor cá fora. É energia que sai do corpo de quem aquece, e tempo em que não anda a comer.
 *
 * Só a mãe, porque o outro par só deixa genes e ninguém sabe quem foi. Com a regra `casal` passa a contar também o pai: sente, aquece, alimenta e vigia com os genes que tiver, que são os
 * mesmos dos dois. Não há gene de pai nem de mãe, e nada os obriga a ficar juntos. Se os dois ficarem é porque cada um foi ter com a mesma cria. Uma cópia só tem mãe.
 * Alimentar é outro gene (`ficar`), e afastar os outros é outro (`vigiar`). Nenhum pede os outros.
 * Começa a zero em todos, e pode descer abaixo disso, onde não faz nada (ver `lowest` em genome.ts).
 */
/** A que distância, além do corpo, ainda aquece. */
export const LAP = 8;
/** Quanto mais depressa se forma um ovo sempre aquecido, com o gene no máximo, e o que isso soma ao calor do dia (que vai de 0,55 a 1,35). */
export const HASTE = 1, GLOW = 0.7;
/** O que aquecer gasta por dia, em parte da energia com que o ovo foi feito, e o que sentir os seus soma ao gasto parado, haja ou não haja. Com o gene no máximo. */
export const FUEL = 0.15, MINDFUL = 0.02;
/** Notícia: o primeiro ovo que se abre depois de tantos instantes debaixo de quem o pôs. */
export const SAT = 150;
export interface Tending { told: boolean; /** instantes passados a aquecer ovos, e os que se abriram depois disso */ sat: number; hatched: number; /** se o pai também conta, e se dois já criaram a mesma cria */ pair?: { told: boolean } }
export const noTending = (): Tending => ({ told: false, sat: 0, hatched: 0 });
export const copyTending = (t: Tending): Tending => ({ ...t, ...(t.pair && { pair: { ...t.pair } }) });
/** Um dos seus: um ovo ou uma cria. */
export interface Dear { x: number; y: number }
