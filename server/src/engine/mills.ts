/**
 * As mós. Quando apareceram as pradarias com areia nas folhas, os dentes de alguns bichos fizeram-se altos e chatos, bons para moer. Aqui são um gene,
 * `mos`, que começa a zero em todos. Pede a erva rija (ver tussock.ts): sem ela não há nada para moer.
 *
 * O que fazem é uma coisa só: a boca que as tem sente a erva como se fosse menos rija do que é. Arranca mais dela e aproveita melhor o que arranca, pelas
 * mesmas contas. Em erva tenra não há rijeza para tirar, e não servem de nada. A planta continua como era: cresce tão devagar como crescia, e o que perde
 * é o que lhe tiram.
 *
 * Pagam-se de duas maneiras. Uma cabeça que mói é pesada e gasta todos os dias, haja ou não erva rija, e mais quanto maior for o corpo, porque é uma parte do que
 * ele gasta parado. E um dente chato não fura: a dentada noutro bicho faz menos mal. Não mexem na fruta, nas folhas das árvores nem na carne que já está no chão.
 *
 * Não está escrito que quem pasta as deva ter, nem o que acontece à erva quando alguém as tem. Pode ir para os dois lados: com mais bocas a chegar-lhe, ser
 * rija pode fazer mais falta, ou deixar de valer o que custa.
 */
/** Com as mós todas, só se sente um décimo da rijeza. Cada décimo de gene tira um quinto do que restava, seja o primeiro ou o último: é a conta da carapaça. */
const FINEST = 10;
/** O que somam ao que o corpo gasta parado, e a parte da dentada que se perde, no máximo. */
export const MILL_KEEP = 0.1, BLUNT = 0.5;
/** Que parte da rijeza da erva sente uma boca com estas mós. Sem elas é 1. */
export const gritty = (mills: number): number => mills ? FINEST ** -mills : 1;
/** Que parte da dentada fica a um dente assim chato. */
export const dulled = (mills: number): number => 1 - BLUNT * mills;

/** Notícia: uma espécie com pelo menos tantos vivos e, em média, o gene pelo menos assim. */
export const MOLARS = 12, GROUND = 0.3;
export interface Mills { told: boolean }
