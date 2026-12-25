/** Nomes dos genes do corpo, pela ordem do genoma, e como se diz mais e menos de cada um. */
export const GENE = ['Tamanho', 'Velocidade', 'Visão', 'Campo de visão', 'Gosto por carne', 'Jeito para nadar', 'Investe nas crias', 'Taxa de mutação', 'Cuida das crias', 'Fôlego', 'Asas', 'Aprende com o que come'];
/** Lugar de cada um no genoma: entre a mutação e o cuidado ficam a cor e o padrão. */
export const GENE_AT = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13];
/** Quais destes genes têm efeito numa ilha: os quatro últimos só nas que nasceram com essa regra. */
export const genesOf = (h: { care: boolean; breath: boolean; wings?: boolean; taste?: boolean } | null): number[] => GENE.map((_, i) => i).filter((i) => i < 8 || [h?.care, h?.breath, h?.wings, h?.taste][i - 8]);
export const MORE = ['são maiores', 'são mais rápidos', 'veem mais longe', 'têm a vista mais larga', 'gostam mais de carne', 'nadam melhor', 'dão mais às crias', 'variam mais', 'cuidam mais das crias', 'aguentam mais tempo a correr', 'têm asas maiores', 'aprendem mais com o que comem'];
export const LESS = ['são mais pequenos', 'são mais lentos', 'veem menos longe', 'têm a vista mais estreita', 'gostam menos de carne', 'nadam pior', 'dão menos às crias', 'variam menos', 'cuidam menos das crias', 'arrancam mais depressa', 'têm asas mais pequenas', 'aprendem menos com o que comem'];
