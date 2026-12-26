/**
 * Nem toda a comida serve para fazer crias. A energia vale sempre o mesmo, venha de onde vier, mas uma cria também se faz de matéria, e disso
 * a fruta traz pouco. É o que se passa cá fora: a fruta é quase só açúcar, as folhas trazem mais, e a carne, o peixe e os insetos são quase
 * todos matéria de fazer corpo. Por isso muitos pássaros que vivem de fruta dão insetos às crias.
 *
 * Cada bicho leva consigo uma reserva. Enche-se com o que come, e cada cria tira dela tanto como a energia que a mãe lhe dá. Não há prémio
 * para dieta nenhuma: quem só come fruta tem crias na mesma, tão depressa quanto juntar a matéria.
 */
export const SUGAR = 0, GREENS = 1, PROTEIN = 2;
/** O que se comeu: fruta e mel; algas, erva, folhas e raízes; carne, cardumes, operárias e carraças. */
export type Fare = typeof SUGAR | typeof GREENS | typeof PROTEIN;
/**
 * Matéria por cada unidade de energia que se ganha. A proporção, 1 para 3 para 10, é a grosso modo a da natureza. A escala vem de uma conta:
 * numa ilha sem a regra, 28% do que se come vai para as crias. Com 0,3 quem só come fruta paga-as à justa, e perde com a espera pela primeira.
 */
export const RATES: readonly [number, number, number] = [0.3, 0.9, 3];
/** Nas experiências, o controlo: a mesma para toda a comida. É a média que se come com a regra, tirada da afinação. */
export const COMMON = 0.46;
/** O mais que cabe na reserva, por unidade das reservas de energia: a conta da maior cria que se pode ter. */
export const HOLDS = 0.6;
export const matter = (fare: Fare, even: boolean): number => even ? COMMON : RATES[fare];
