/**
 * Crescer. Nas ilhas de sempre uma árvore nasce feita: no instante em que a semente pega já tem a altura e a copa todas, dá fruta e faz sombra. Quem cai numa
 * clareira fecha-a logo, e chegar depressa ao cimo não vale nada.
 *
 * Aqui nasce rasteira. Tem um tamanho de agora, de quase 0 a 1, e o tronco e a copa são os que os genes mandam vezes esse tamanho: é isso que apanha luz, que faz
 * sombra e que se come. Paga o tronco e a copa como as outras (ver `spend` em light.ts), e o que sobra vai para crescer, e não para fruta. Uma árvore de tronco alto
 * e copa densa tem mais que construir e demora mais. Se não lhe chegar para o que já tem, vive das reservas, e quando acabam morre. Uma árvore feita já não encolhe
 * nem morre por isso: deixa de dar fruta, como sempre foi.
 *
 * Com esta regra uma semente pega em qualquer sítio onde haja terra para ela, mesmo à sombra. Nas clareiras (ver clearing.ts) a luz decidia se pegava, porque uma
 * árvore nascia feita e não havia outra altura para o decidir. Aqui decide depois, ao crescer, e contá-la duas vezes deixava a floresta sem plantas à espera.
 *
 * O gene `pressa` diz de que se faz. A madeira leve constrói-se depressa e dura poucos anos, a densa ao contrário. E uma planta que cresce depressa é quase toda
 * tecido vivo, que gasta: enquanto cresce, custa-lhe mais manter o que já tem. Por isso precisa de mais luz para não andar para trás. Ao sol cresce umas três vezes mais do que a
 * outra, e à sombra é a outra que cresce mais, ou a única que cresce. Ninguém escolhe onde cai. Todas começam a meio, como na altura e na copa. Zero não
 * seria «não ter o gene», como no veneno ou na cortiça: seria a madeira mais densa que há, e começar por aí já era escolher um dos lados.
 */
/** Tamanho de uma árvore que acaba de pegar. */
export const BORN = 0.05;
/** De quantos em quantos instantes se cresce. É também quando se refazem as contas da luz, que são caras. */
export const EACH = 300;
/** Quanto cresce num dia uma árvore de madeira média a que sobra tanta luz como a que o tronco e a copa custam. */
export const PACE = 0.15;
/** Dias que uma árvore nova de madeira média aguenta sem lhe chegar a luz. */
export const RESERVES = 3;
/** O que se constrói mesmo numa planta sem tronco nem copa que se veja: as raízes. */
export const ROOTS = 0.05;
/** O gene de quem nunca o teve. */
export const MIDDLE = 0.5;
/** A densidade da madeira, em vezes a do meio: 2 sem pressa nenhuma, metade com ela toda. */
export const wood = (haste: number): number => 2 ** (1 - 2 * haste);
/** Com que força a madeira leve pesa na despesa. Com 1, a de mais pressa deixava de crescer à meia-luz, e ao sol acabava empatada com a de menos. */
export const HUNGER = 0.5;
/** Quanto custa manter o tronco e a copa enquanto cresce, em vezes o de uma árvore feita: crescer depressa é ter muito tecido vivo, e o tecido vivo gasta. */
export const keeps = (haste: number): number => wood(haste) ** -HUNGER;
/** Os anos que vive, em vezes os de sempre. */
export const lives = (haste: number): number => wood(haste);
/** Quanto cresce num dia, com `left` de sobra e com `cost` por pagar quando for grande. */
export const climbs = (haste: number, left: number, cost: number): number => PACE * left / (cost + ROOTS) / wood(haste);
/** Dias de reservas. */
export const waits = (haste: number): number => RESERVES * wood(haste);
/** Num ano: as que pegaram, as que chegaram a grandes, e as que morreram novas por falta de luz. */
export type Nursery = [took: number, grew: number, starved: number];
export interface Saplings { year: Nursery; last: Nursery | null }
export const nursery = (): Saplings => ({ year: [0, 0, 0], last: null });
export const copySaplings = (s: Saplings): Saplings => ({ year: [...s.year], last: s.last && [...s.last] });
