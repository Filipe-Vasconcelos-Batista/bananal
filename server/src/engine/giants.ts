/**
 * Gigantes. O raio de um corpo ia de 4 a 14, e esse teto foi posto à mão. Com esta regra há um gene, `gigante`, que multiplica o comprimento que o corpo já teria. Começa a zero em
 * todos, e a zero o corpo é exatamente o de sempre. Cada passo igual do gene aumenta o corpo na mesma proporção.
 *
 * Daqui para cima não há prémio nem castigo. Um corpo de comprimento L pesa como L³, e o resto vem daí:
 * - a carne que é preciso fazer e as reservas que se levam crescem como o peso. Por isso um gigante demora mais a crescer, custa mais a gerar e aguenta mais tempo sem comer;
 * - o gasto parado cresce como o peso elevado a três quartos (Kleiber), e os anos que se pode viver como o peso elevado a um quarto;
 * - a boca é uma superfície, L²: o que se arranca cresce menos do que o que se gasta, e é sobretudo isto que trava um gigante. Da erva ninguém tira mais energia do que ela tem;
 * - a força das pernas é L² e o que carregam é L³: a velocidade em terra cai como 1/L. A água segura o peso a quem nada, se a ilha tiver essa regra;
 * - o calor faz-se com o que se gasta e sai pela pele: sobra mais a quem é maior, como a raiz quarta do comprimento. O mesmo vale para o ar que se tira da água.
 * Até ao raio 14 as contas da ilha ficam como estavam, mesmo as que não são bem estas.
 */
/** O raio do maior corpo de sempre, sem o gene. */
export const LARGE = 14;
/** Quantas vezes o comprimento de sempre tem quem traz o gene no máximo. */
export const TIMES = 8;
/**
 * O único máximo, e é do computador: o raio vai para o mapa num só byte (ver `radiusByte`), e quem procura vizinhos tem de olhar até onde chega o maior corpo vivo, por isso um só corpo
 * enorme atrasa a ilha toda. Com 75 um corpo tapa 150 de largo, um décimo da altura da ilha de sempre. É 150 vezes o peso do maior de antes.
 */
export const MOST = 75;
/** O tamanho de adulto, na escala do gene do tamanho: 0 é um raio de 4 e 1 é um raio de 14. Com o gene passa de 1. */
export const adultOf = (size: number, gene: number): number => gene > 0 ? (Math.min(MOST, (4 + 10 * size) * TIMES ** gene) - 4) / 10 : size;
/** Quantas vezes é mais comprido do que o maior corpo de sempre. Nunca menos de 1. */
export const over = (size: number): number => size > 1 ? (4 + 10 * size) / LARGE : 1;
/** O peso, o gasto parado (e o leite que se dá), os anos de vida e o que se guarda de calor, em vezes os do maior corpo de sempre. */
export const heavier = (size: number): number => over(size) ** 3;
export const hungrier = (size: number): number => over(size) ** 2.25;
export const slower = (size: number): number => over(size) ** 0.75;
export const stuffier = (size: number): number => over(size) ** 0.25;
/** O raio que conta para uma boca: até ao maior corpo de sempre, o próprio, e daí para cima cresce como uma superfície. */
export const mouthOf = (r: number): number => r > LARGE ? r * r / LARGE : r;
/** O raio que conta para o que se tira da erva e do mato: o maior corpo de sempre já lhes tirava tudo. */
export const gutOf = (r: number): number => Math.min(r, LARGE);

/** O raio num só byte: décimas até 20, e daí para cima unidades inteiras. O mesmo formato é lido em web/src/giants.ts. */
export const radiusByte = (r: number): number => r <= 20 ? r * 10 : Math.min(255, r + 180);

/** Notícia: a primeira espécie com nome em que mais de metade, e pelo menos `CLAN`, serão em adultos maiores do que qualquer corpo de antes. Tem de durar `CLAN_DAYS` dias. */
export const CLAN = 6, CLAN_DAYS = 12;
export interface Giants { days: number; told: boolean }
