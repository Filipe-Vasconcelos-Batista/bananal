/** O que se diz de uma árvore que guarda fruta para uma festa. `gene` vai de 0 a 1. */
export const hoards = (gene: number): string => gene < 0.05 ? '' : `Guarda ${gene < 0.3 ? 'alguma' : gene < 0.7 ? 'boa parte' : 'quase toda'} da fruta, e larga-a de uma vez depois de uma seca ou de um frio a sério.`;
